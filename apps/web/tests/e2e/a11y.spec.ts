import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { TOTP } from "otpauth";
import { loginAsNewAdmin, loginWithMagicLink } from "./support/auth";
import { createAdmin, createEvent, createOrganizer, randomEmail, serviceClient, uploadAsGuest, waitForProcessed } from "./support/db";
import { fillDate, gotoHydrated, uniqueName, waitForHydration } from "./support/page";
import { codeFromEmail, createAwaitingEvent, futureDate, submitCreateForm } from "./support/self-service";

// FR-037: WCAG 2.2 nivel AA pe toate ecranele (constituția, principiul VIII).
const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const HOUR = 3_600_000;

async function expectAccessible(page: Page, label: string): Promise<void> {
  await waitForHydration(page);
  // După o navigare din acțiune de server (redirect), documentul rămâne același, deci hidratarea e
  // deja marcată, iar titlul paginii noi apare cu o clipă după conținut: fără titlu, `document-title` pică.
  await expect(page).toHaveTitle(/\S/);
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  const summary = results.violations.map((v) => `${v.id} (${v.impact ?? "?"}): ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  expect(summary, label).toEqual([]);
}

test.describe("pagina invitatului", () => {
  test("toate stările", async ({ page }) => {
    const organizer = await createOrganizer();
    const open = await createEvent({ organizerEmail: organizer, name: "Nunta accesibilă" });
    const notStarted = await createEvent({ organizerEmail: organizer, startsInMs: 2 * HOUR, endsInMs: 4 * HOUR });
    const ended = await createEvent({ organizerEmail: organizer, startsInMs: -4 * HOUR, endsInMs: -HOUR });

    await gotoHydrated(page, `/e/${open.token}`);
    await expectAccessible(page, "upload deschis");
    await page.getByLabel("Alege poze și video").setInputFiles([
      { name: "a.txt", mimeType: "text/plain", buffer: Buffer.from("x") },
    ]);
    await expect(page.getByRole("status").filter({ hasText: "nu s-a încărcat" })).toBeVisible();
    await expectAccessible(page, "upload cu fișier respins");

    for (const [token, label] of [
      [notStarted.token, "neînceput"],
      [ended.token, "încheiat"],
      ["tokenInexistent0000000", "inexistent"],
    ] as const) {
      await gotoHydrated(page, `/e/${token}`);
      await expectAccessible(page, label);
    }
  });
});

test("autentificare", async ({ page }) => {
  await gotoHydrated(page, "/login");
  await expectAccessible(page, "/login");
});

test("pagina 404, subsolul și linkul „Sari la conținut”", async ({ page }) => {
  await gotoHydrated(page, "/nu-exista");
  await expectAccessible(page, "404");

  // Linkul de sărit apare la focus și duce la conținutul principal.
  const skip = page.getByRole("link", { name: "Sari la conținut" });
  await skip.focus();
  await expect(skip).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#continut$/);

  const footer = page.getByRole("contentinfo");
  for (const name of ["Termeni și condiții", "Politica de confidențialitate", "Retragere și rambursări"]) {
    await expect(footer.getByRole("link", { name })).toBeVisible();
  }
});

test("zona organizatorului: listă, galerie, vizualizator și dialoguri", async ({ page }) => {
  const email = await createOrganizer();
  const event = await createEvent({ organizerEmail: email, name: uniqueName("Nunta a11y") });
  await waitForProcessed([
    await uploadAsGuest(event.token, "android.jpg", "image/jpeg", "Ana"),
    await uploadAsGuest(event.token, "clip.mp4", "video/mp4"),
  ]);
  await loginWithMagicLink(page, email);
  await expectAccessible(page, "/events");

  await gotoHydrated(page, `/events/${event.id}`);
  await expectAccessible(page, "galerie");

  await page.getByRole("row").first().click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expectAccessible(page, "vizualizator");
  await page.getByRole("button", { name: "Închide" }).click();

  await page.getByRole("row").first().locator("label").click();
  await page.getByRole("button", { name: /Șterge selecția/ }).click();
  await expect(page.getByRole("alertdialog")).toBeVisible();
  await expectAccessible(page, "dialog ștergere");
  await page.getByRole("alertdialog").getByRole("button", { name: "Renunță" }).click();

  await page.getByRole("region", { name: "Păstrarea fișierelor" }).getByRole("radio", { name: /^12 luni/ }).check({ force: true });
  await page.getByRole("button", { name: "Prelungește păstrarea" }).click();
  await expect(page.getByRole("alertdialog")).toBeVisible();
  await expectAccessible(page, "dialog prelungire");
});

test("zona de administrare", async ({ page }) => {
  await loginWithMagicLink(page, await createAdmin());
  await expect(page).toHaveURL(/\/auth\/mfa/);
  await expect(page.getByTestId("totp-secret")).toBeVisible();
  await expectAccessible(page, "/auth/mfa");

  const secret = (await page.getByTestId("totp-secret").innerText()).replace(/\s/g, "");
  await page.getByLabel("Codul din aplicație").fill(new TOTP({ secret }).generate());
  await page.getByRole("button", { name: "Verifică" }).click();
  await expect(page).toHaveURL(/\/admin\/events$/);
  await expectAccessible(page, "/admin/events");

  await gotoHydrated(page, "/admin/events/new");
  await expectAccessible(page, "/admin/events/new");

  await gotoHydrated(page, "/admin/retention");
  await expectAccessible(page, "/admin/retention");
});

// 002 — ecranele noi (FR-042).
test.describe("002: creare self-service, confirmare, documente legale", () => {
  test("pagina principală, erorile, pagina de cod, confirmarea și documentele legale", async ({ page }) => {
    await gotoHydrated(page, "/");
    await expectAccessible(page, "/");
    await page.getByRole("button", { name: "Creează evenimentul" }).click();
    await expect(page.getByText("Trebuie să accepți termenii")).toBeVisible();
    await expectAccessible(page, "/ cu erori");

    const email = randomEmail("a11y-ss");
    const since = new Date();
    await submitCreateForm(page, { email, name: uniqueName("A11y") });
    await expectAccessible(page, "/auth/code");
    const { link } = await codeFromEmail(email, since);
    await gotoHydrated(page, link);
    await expectAccessible(page, "/auth/confirm");

    for (const path of ["/terms", "/privacy"]) {
      await gotoHydrated(page, path);
      await expectAccessible(page, path);
    }

    // Cuprinsul duce la secțiuni, iar ancora din subsol și din foaia de plată rămâne valabilă.
    await gotoHydrated(page, "/terms");
    // Pe telefon cuprinsul e pliat sub antet; pe ecran lat stă deschis în stânga.
    const tocSummary = page.locator("summary", { hasText: "Cuprins" });
    if (await tocSummary.isVisible()) await tocSummary.click();
    await page.getByRole("navigation", { name: "Cuprins" }).getByRole("link", { name: "9. Păstrarea și ștergerea" }).click();
    await expect(page).toHaveURL(/#pastrarea-si-stergerea$/);
    await expect(page.getByRole("heading", { name: "9. Păstrarea și ștergerea" })).toBeInViewport();
    await gotoHydrated(page, "/terms#retragere-si-rambursari");
    await expect(page.getByRole("heading", { name: "6. Retragere și rambursări" })).toBeInViewport();
  });

  test("pagina invitatului pentru evenimente neactivate și suspendate", async ({ page }) => {
    const event = await createEvent({ organizerEmail: await createOrganizer(), name: uniqueName("A11y suspendat") });
    await serviceClient().rpc("transition_event", { p_event_id: event.id, p_to: "suspended", p_source: "admin", p_reason: "a11y" });
    await gotoHydrated(page, `/e/${event.token}`);
    await expectAccessible(page, "invitat — suspendat");
  });

  test("organizatorul: eveniment nou, panoul de activare, editare și ștergere", async ({ page }) => {
    await loginWithMagicLink(page, await createOrganizer());
    await gotoHydrated(page, "/events/new");
    await expectAccessible(page, "/events/new");
    await page.getByLabel("Numele evenimentului").fill(uniqueName("A11y neactivat"));
    await fillDate(page, "Data evenimentului", futureDate(20));
    await page.getByRole("checkbox", { name: /Accept termenii/ }).check();
    await page.getByRole("button", { name: "Creează evenimentul" }).click();
    await expect(page).toHaveURL(/\/events\/[0-9a-f-]{36}$/);
    await expectAccessible(page, "eveniment neactivat");

    await gotoHydrated(page, `${new URL(page.url()).pathname}?plata=anulata`);
    await expect(page.getByRole("status").filter({ hasText: "Nu s-a încasat nimic" })).toBeVisible();
    await expectAccessible(page, "plată anulată");

    await page.getByRole("button", { name: "Șterge evenimentul" }).click();
    await expect(page.getByRole("alertdialog")).toBeVisible();
    await expectAccessible(page, "dialog ștergere organizator");
  });

  test("administrarea: pachetul, lista filtrată și acțiunile de stare", async ({ page, browser }) => {
    const eventId = await createAwaitingEvent(browser, uniqueName("A11y admin"));

    await loginAsNewAdmin(page, await createAdmin());
    await gotoHydrated(page, "/admin/package");
    await expectAccessible(page, "/admin/package");
    await gotoHydrated(page, "/admin/events?view=awaiting");
    await expectAccessible(page, "/admin/events filtrat");
    await gotoHydrated(page, `/admin/events/${eventId}`);
    await expectAccessible(page, "eveniment neactivat (admin)");
    await page.getByRole("button", { name: "Activează pachetul complet" }).click();
    await expect(page.getByRole("alertdialog")).toBeVisible();
    await expectAccessible(page, "dialog activare");
  });
});
