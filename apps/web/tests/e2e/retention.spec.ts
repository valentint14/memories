import { expect, test, type BrowserContext, type Locator, type Page } from "@playwright/test";
import { loginAsNewAdmin, loginWithMagicLink } from "./support/auth";
import { createAdmin, createEvent, createOrganizer, serviceClient } from "./support/db";
import { gotoHydrated, uniqueName, WITHDRAWAL_WAIVER } from "./support/page";
import { payFakeSession, sendWebhook, sessionIdFromCheckoutUrl, stubCheckoutPage } from "./support/stripe";

// US8 — organizatorul alege cât timp se păstrează fișierele (quickstart 16, 18–21).
test.describe.configure({ mode: "serial" });

let context: BrowserContext | undefined;
let page: Page;
let email: string;

async function optionId(months: number): Promise<string> {
  const { data, error } = await serviceClient().from("retention_options").select("id").eq("months", months).single();
  if (error) throw error;
  return data.id;
}

async function setSurcharge(months: number, minor: number): Promise<void> {
  const { error } = await serviceClient().from("retention_options").update({ surcharge_minor: minor }).eq("months", months);
  if (error) throw error;
}

test.beforeAll(async ({ browser }) => {
  email = await createOrganizer();
  context = await browser.newContext(test.info().project.use);
  page = await context.newPage();
  await loginWithMagicLink(page, email);
});

test.afterAll(async () => {
  await setSurcharge(6, 4900);
  await setSurcharge(12, 9900);
  await context?.close();
});

test("organizatorul plătește prelungirea și vede noul preț final după plată (FR-041–FR-043; 003: FR-020)", async () => {
  const event = await createEvent({ organizerEmail: email, name: uniqueName("Nunta retenție"), months: 3 });
  await gotoHydrated(page, `/events/${event.id}`);

  const panel = page.getByRole("region", { name: "Păstrarea fișierelor" });
  // Rezumatul curent (etichetele opțiunilor conțin și ele durate și prețuri).
  const summary = panel.getByText(/^Păstrare /);
  await expect(summary).toContainText("3 luni, preț final 299,00");

  // Opțiunea curentă și cele mai scurte nu se pot alege (FR-042).
  await expect(panel.getByRole("radio", { name: /^3 luni/ })).toBeDisabled();
  await panel.getByRole("radio", { name: /^12 luni/ }).check({ force: true });
  await panel.getByRole("button", { name: "Prelungește păstrarea" }).click();

  const dialog = page.getByRole("alertdialog");
  await expect(dialog).toContainText("398,00");
  await expect(dialog).toContainText("99,00");
  await stubCheckoutPage(page);
  await dialog.getByLabel(WITHDRAWAL_WAIVER).check();
  await dialog.getByRole("button", { name: "Plătește 99,00 RON" }).click();
  const sessionId = await sessionIdFromCheckoutUrl(page);

  // Până la plată, nimic nu se schimbă (FR-020).
  const { data: before } = await serviceClient().from("events").select("retention_months").eq("id", event.id).single();
  expect(before?.retention_months).toBe(3);

  expect(await sendWebhook(page, "checkout.session.completed", await payFakeSession(sessionId))).toBe(200);
  await gotoHydrated(page, `/events/${event.id}`);
  await expect(page.getByRole("region", { name: "Păstrarea fișierelor" }).getByText(/^Păstrare /)).toContainText(
    "12 luni, preț final 398,00",
  );

  const { data: row } = await serviceClient().from("events").select("final_price_minor, retention_months").eq("id", event.id).single();
  expect(row).toEqual({ final_price_minor: 39_800, retention_months: 12 });
  const { data: history } = await serviceClient()
    .from("event_retention_changes")
    .select("actor_kind, to_months")
    .eq("event_id", event.id)
    .order("id", { ascending: false })
    .limit(1);
  expect(history?.[0]).toEqual({ actor_kind: "payment", to_months: 12 });
});

test("dacă prețul se schimbă între timp, dialogul arată prețul nou înainte de plată", async () => {
  const event = await createEvent({ organizerEmail: email, name: uniqueName("Nunta preț"), months: 3 });
  await gotoHydrated(page, `/events/${event.id}`);
  const panel = page.getByRole("region", { name: "Păstrarea fișierelor" });
  await panel.getByRole("radio", { name: /^6 luni/ }).check({ force: true });
  await panel.getByRole("button", { name: "Prelungește păstrarea" }).click();
  const dialog = page.getByRole("alertdialog");
  await expect(dialog).toContainText("348,00");

  await setSurcharge(6, 5900);
  await stubCheckoutPage(page);
  await dialog.getByLabel(WITHDRAWAL_WAIVER).check();
  await dialog.getByRole("button", { name: "Plătește 49,00 RON" }).click();
  await expect(dialog.getByText("Prețul s-a schimbat")).toBeVisible();
  await expect(dialog).toContainText("358,00");
  await dialog.getByLabel(WITHDRAWAL_WAIVER).check();
  await dialog.getByRole("button", { name: "Plătește 59,00 RON" }).click();
  await sessionIdFromCheckoutUrl(page);
});

test("un eveniment expirat apare ca „expirat”, fără galerie, iar linkul invitaților nu mai funcționează (FR-044)", async () => {
  const event = await createEvent({ organizerEmail: email, name: uniqueName("Nunta expirată") });
  // Starea se schimbă doar prin transition_event (002, research R5).
  await serviceClient().rpc("transition_event", { p_event_id: event.id, p_to: "expiring", p_source: "system" });
  await serviceClient().rpc("complete_event_expiry", { p_event_id: event.id });

  await page.goto("/events");
  const card = page.getByRole("listitem").filter({ hasText: "Nunta expirată" });
  await expect(card).toContainText("Expirat");
  await page.goto(`/events/${event.id}`);
  await expect(page.getByText("Perioada de păstrare s-a încheiat")).toBeVisible();
  await expect(page.getByRole("grid")).toHaveCount(0);

  await page.goto(`/e/${event.token}`);
  await expect(page.getByText("Evenimentul nu a fost găsit")).toBeVisible();
});

test("administratorul editează catalogul fără efect asupra evenimentelor existente (FR-038, US8-6)", async ({ browser }) => {
  const existing = await createEvent({ organizerEmail: email, name: uniqueName("Nunta 12 luni"), months: 12 });
  const adminContext = await browser.newContext(test.info().project.use);
  const admin = await adminContext.newPage();
  try {
    await loginAsNewAdmin(admin, await createAdmin());
    await gotoHydrated(admin, "/admin/retention");
    // Pe telefon, rândul doar se citește: câmpurile și „Șterge” sunt în fereastra de editare.
    const narrow = (admin.viewportSize()?.width ?? 1280) < 640;
    const editor = async (row: Locator, period: string): Promise<Locator> => {
      if (!narrow) return row;
      await row.getByRole("button", { name: new RegExp(`^${period}`) }).click();
      return admin.getByRole("dialog", { name: `Opțiunea de ${period}` });
    };

    const row = admin.getByRole("group", { name: "12 luni" });
    const edit = await editor(row, "12 luni");
    await edit.getByLabel("Supliment (lei)").fill("149");
    await edit.getByRole("button", { name: "Salvează" }).click();
    if (narrow) await expect(edit).toHaveCount(0);
    else await expect(row.getByText("Salvat")).toBeVisible();

    const { data } = await serviceClient().from("events").select("final_price_minor").eq("id", existing.id).single();
    expect(data?.final_price_minor).toBe(39_800);

    // O opțiune folosită de evenimente nu poate fi ștearsă: nici rândul, nici fereastra nu au „Șterge”.
    const used = await editor(row, "12 luni");
    await expect(used.getByRole("button", { name: "Șterge" })).toHaveCount(0);
    if (narrow) await used.getByRole("button", { name: "Renunță" }).click();
    expect(await optionId(12)).toBeTruthy();
    // Prețul pentru organizator: pachetul + suplimentul nou.
    await expect(row).toContainText("448,00 RON");

    // O opțiune nouă se adaugă din fereastră și, nefolosită, se poate șterge.
    const months = String(37 + Math.floor(Math.random() * 20));
    await admin.getByRole("button", { name: "Adaugă opțiune" }).click();
    const dialog = admin.getByRole("dialog", { name: "Opțiune nouă" });
    await dialog.getByLabel("Durata (luni)").fill(months);
    await dialog.getByLabel("Supliment (lei)").fill("10");
    await dialog.getByRole("button", { name: "Adaugă" }).click();
    await expect(dialog).toHaveCount(0);
    const added = admin.getByRole("group", { name: `${months} de luni` });
    await (await editor(added, `${months} de luni`)).getByRole("button", { name: "Șterge" }).click();
    const confirm = admin.getByRole("alertdialog");
    await expect(confirm).toContainText(`Ștergi opțiunea de ${months} de luni?`);
    await confirm.getByRole("button", { name: "Șterge" }).click();
    await expect(added).toHaveCount(0);

    // Cursa: un eveniment alege opțiunea cât timp fereastra e deschisă; fereastra oferă dezactivarea.
    const raced = String(Number(months) + 1);
    await admin.getByRole("button", { name: "Adaugă opțiune" }).click();
    await dialog.getByLabel("Durata (luni)").fill(raced);
    await dialog.getByLabel("Supliment (lei)").fill("20");
    await dialog.getByRole("button", { name: "Adaugă" }).click();
    const racedRow = admin.getByRole("group", { name: `${raced} de luni` });
    await (await editor(racedRow, `${raced} de luni`)).getByRole("button", { name: "Șterge" }).click();
    await createEvent({ organizerEmail: email, name: uniqueName("Cursa"), months: Number(raced) });
    await confirm.getByRole("button", { name: "Șterge" }).click();
    await expect(confirm).toContainText("Opțiunea nu poate fi ștearsă");
    await confirm.getByRole("button", { name: "Dezactivează" }).click();
    await expect(confirm).toHaveCount(0);
    if (narrow) {
      await expect(racedRow).toContainText("Inactivă");
    } else {
      await expect(racedRow.getByRole("checkbox")).not.toBeChecked();
      await expect(racedRow.getByRole("button", { name: "Salvează" })).toHaveCount(0);
    }
  } finally {
    await adminContext.close();
  }
});
