import { expect, test } from "@playwright/test";
import { loginAsNewAdmin, loginWithMagicLink } from "./support/auth";
import { createAdmin, createEvent, createOrganizer, serviceClient } from "./support/db";
import { fillDate, gotoHydrated, uniqueName } from "./support/page";
import { futureDate } from "./support/self-service";

// US2 — organizatorul care revine își vede toate evenimentele (002: FR-005, FR-010, FR-012, FR-021).

test("vede evenimentele create de administrator și pe cele self-service, cu starea fiecăruia", async ({ page }) => {
  const email = await createOrganizer();
  const adminEvent = uniqueName("Nunta de la admin");
  await createEvent({ organizerEmail: email, name: adminEvent });

  await loginWithMagicLink(page, email);
  // Primul eveniment self-service, creat din cont: cere acceptarea termenilor (FR-041).
  const selfService = uniqueName("Botez din cont");
  await gotoHydrated(page, "/events/new");
  await page.getByLabel("Numele evenimentului").fill(selfService);
  await fillDate(page, "Data evenimentului", futureDate(25));
  await page.getByRole("checkbox", { name: /Accept termenii/ }).check();
  await page.getByRole("button", { name: "Creează evenimentul" }).click();
  await expect(page).toHaveURL(/\/events\/[0-9a-f-]{36}$/);
  await expect(page.getByText("În așteptarea activării").first()).toBeVisible();

  await page.goto("/events");
  const adminCard = page.getByRole("listitem").filter({ hasText: adminEvent });
  const ownCard = page.getByRole("listitem").filter({ hasText: selfService });
  await expect(adminCard).toContainText("Activ");
  await expect(ownCard).toContainText("În așteptarea activării");
});

test("fără evenimente, pe ecrane sub desktop, mesajul e ultimul bloc din pagină, fără gol dedesubt", async ({ page }) => {
  const viewport = page.viewportSize();
  test.skip(viewport === null || viewport.width >= 1024, "pe desktop, sub mesaj stă foaia „Eveniment nou”");
  await loginWithMagicLink(page, await createOrganizer());
  await gotoHydrated(page, "/events");

  const notice = page.getByText("Nu ai încă evenimente asociate acestei adrese de email.");
  await expect(notice).toBeVisible();
  const noticeBox = await notice.boundingBox();
  const mainBox = await page.locator("main").boundingBox();
  if (noticeBox === null || mainBox === null) throw new Error("fără dimensiuni");
  // Sub mesaj rămâne doar marginea paginii (cel mult 40 px), nu și distanța unei liste ascunse.
  expect(mainBox.y + mainBox.height - (noticeBox.y + noticeBox.height)).toBeLessThanOrEqual(41);
});

test("creează din cont fără email; la limită primește mesajul explicativ", async ({ page }) => {
  const email = await createOrganizer();
  await loginWithMagicLink(page, email);
  const since = new Date();

  for (let i = 0; i < 3; i++) {
    await gotoHydrated(page, "/events/new");
    await page.getByLabel("Numele evenimentului").fill(uniqueName(`Eveniment ${String(i)}`));
    await fillDate(page, "Data evenimentului", futureDate(30));
    const accept = page.getByRole("checkbox", { name: /Accept termenii/ });
    if (await accept.isVisible()) await accept.check();
    await page.getByRole("button", { name: "Creează evenimentul" }).click();
    if (i < 2) await expect(page).toHaveURL(/\/events\/[0-9a-f-]{36}$/);
  }
  await expect(page.locator("form").getByRole("alert")).toContainText("numărul maxim de evenimente");

  // Crearea din cont nu trimite emailuri de confirmare.
  const mailpit = process.env.MAILPIT_URL ?? "http://localhost:54324";
  const res = await fetch(`${mailpit}/api/v1/search?query=${encodeURIComponent(`to:"${email}"`)}`);
  const messages = ((await res.json()) as { messages: { Created: string }[] }).messages;
  expect(messages.filter((m) => new Date(m.Created) >= since)).toHaveLength(0);
});

test("pe pagina principală, organizatorul autentificat creează direct în cont", async ({ page }) => {
  const email = await createOrganizer();
  await loginWithMagicLink(page, email);
  await gotoHydrated(page, "/");
  await expect(page.getByLabel("Adresa de email")).toHaveCount(0);
  const name = uniqueName("Aniversare");
  await page.getByLabel("Numele evenimentului").fill(name);
  await fillDate(page, "Data evenimentului", futureDate(15));
  await page.getByRole("checkbox", { name: /Accept termenii/ }).check();
  await page.getByRole("button", { name: "Creează evenimentul" }).click();
  await expect(page).toHaveURL(/\/events\/[0-9a-f-]{36}$/);
  const { data } = await serviceClient().from("events").select("status, origin").eq("name", name).single();
  expect(data).toEqual({ status: "awaiting_activation", origin: "self_service" });
});

test("administratorul se autentifică cu cod și trece prin al doilea factor", async ({ page }) => {
  await loginAsNewAdmin(page, await createAdmin());
  await expect(page).toHaveURL(/\/admin\/events$/);
});

test("administratorul autentificat are un link spre panou în bara paginii principale; organizatorul nu", async ({ page }) => {
  await loginAsNewAdmin(page, await createAdmin());
  await gotoHydrated(page, "/");
  await page.getByRole("link", { name: "Panou administrare" }).click();
  await expect(page).toHaveURL(/\/admin\/events$/);

  await page.context().clearCookies();
  await loginWithMagicLink(page, await createOrganizer());
  await gotoHydrated(page, "/");
  await expect(page.getByRole("link", { name: "Evenimentele mele" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Panou administrare" })).toHaveCount(0);
});
