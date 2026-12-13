import { expect, test, type Page } from "@playwright/test";
import { TOTP } from "otpauth";
import { loginAsNewAdmin, loginWithMagicLink as login } from "./support/auth";
import { createAdmin, randomEmail } from "./support/db";
import { waitForEmail } from "./support/mailpit";
import { fillDate, gotoHydrated, uniqueName, waitForHydration } from "./support/page";

// US1 — administratorul creează un eveniment și obține codul QR (quickstart 1–3, 15, 17).
test.describe.configure({ mode: "serial" });

let totp: TOTP;
let adminEmail: string;

async function verifyCode(page: Page): Promise<void> {
  await waitForHydration(page);
  await page.getByLabel("Codul din aplicație").fill(totp.generate());
  await page.getByRole("button", { name: "Verifică" }).click();
  await expect(page).toHaveURL(/\/admin\/events$/);
}

function inputDateTime(offsetMs: number): string {
  const d = new Date(Date.now() + offsetMs);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

async function createEvent(page: Page, name: string, organizerEmail = randomEmail("org")): Promise<string> {
  await gotoHydrated(page, "/admin/events/new");
  await page.getByLabel("Numele evenimentului").fill(name);
  await fillDate(page, "Data evenimentului", new Date().toISOString().slice(0, 10));
  await page.getByLabel("Emailul organizatorului").fill(organizerEmail);
  await fillDate(page, "Începutul încărcărilor", inputDateTime(-3_600_000));
  await fillDate(page, "Sfârșitul încărcărilor", inputDateTime(86_400_000));
  await page.getByLabel("Preț de bază (lei)").fill("299");
  await expect(page.getByTestId("price-preview")).toContainText("299,00");
  await expect(page.getByTestId("purge-preview")).toContainText(/\d{4}/);
  await page.getByRole("button", { name: "Creează evenimentul" }).click();
  await expect(page.getByRole("heading", { name })).toBeVisible();
  const uploadUrl = await page.getByTestId("upload-url").innerText();
  // Slug din nume + sufix aleator de 6 caractere (FR-004).
  expect(uploadUrl).toMatch(/\/e\/[a-z0-9]+(?:-[a-z0-9]+)*-[23456789abcdefghjkmnpqrstuvwxyz]{6}$/);
  return uploadUrl;
}

test("autentificare cu al doilea factor obligatoriu (FR-006a)", async ({ page }) => {
  adminEmail = await createAdmin();
  await login(page, adminEmail);

  // Fără TOTP, nicio pagină de administrare.
  await expect(page).toHaveURL(/\/auth\/mfa/);
  await page.goto("/admin/events");
  await expect(page).toHaveURL(/\/auth\/mfa/);

  // Codul QR se încarcă efectiv ca imagine (nu doar elementul `img`).
  const qr = page.getByRole("img", { name: "Cod QR pentru aplicația de autentificare" });
  await expect(qr).toBeVisible();
  await expect.poll(() => qr.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);

  const secret = (await page.getByTestId("totp-secret").innerText()).replace(/\s/g, "");
  totp = new TOTP({ secret });
  await verifyCode(page);
});

test("creează evenimentul, arată prețul, data ștergerii și descarcă QR-ul", async ({ page }) => {
  await login(page, adminEmail);
  await expect(page).toHaveURL(/\/auth\/mfa/);
  await verifyCode(page);

  const firstName = uniqueName("Nunta Ioana și Radu");
  const url1 = await createEvent(page, firstName);
  const eventUrl = page.url();

  const png = await page.request.get(`${eventUrl}/qr.png`);
  expect(png.headers()["content-type"]).toBe("image/png");
  expect(png.headers()["content-disposition"]).toContain("attachment");
  const body = await png.body();
  // Lățimea și înălțimea din antetul IHDR (octeții 16–23).
  expect(body.readUInt32BE(16)).toBe(2400);
  expect(body.readUInt32BE(20)).toBe(2400);

  const svg = await page.request.get(`${eventUrl}/qr.svg`);
  expect(svg.headers()["content-type"]).toContain("image/svg+xml");
  expect(await svg.text()).toMatch(/^<svg[\s\S]*<\/svg>\s*$/);

  // Linkurile a două evenimente diferă și prin sufixul aleator (FR-004).
  const url2 = await createEvent(page, uniqueName("Botezul lui Luca"));
  const token1 = url1.split("/e/")[1] ?? "";
  const token2 = url2.split("/e/")[1] ?? "";
  expect(token1).not.toBe(token2);
  expect(token1.slice(-6)).not.toBe(token2.slice(-6));

  // Registrul arată prețul final, retenția și data ștergerii.
  await page.goto("/admin/events");
  const row = page.getByRole("listitem").filter({ hasText: firstName });
  await expect(row).toContainText("299,00");
  await expect(row).toContainText("3 luni");
  await expect(row).toContainText("0 fișiere");
});

test("clientul primește emailul și acceptă termenii la prima intrare", async ({ page, browser }) => {
  await loginAsNewAdmin(page, await createAdmin());
  const clientEmail = randomEmail("client");
  const name = uniqueName("Nunta clientului");
  const since = new Date();
  await createEvent(page, name, clientEmail);

  const mail = await waitForEmail(clientEmail, { since, subjectIncludes: name });
  expect(mail.Text).toContain("accepți termenii și condițiile");
  expect(mail.Text).toContain("/terms");

  const context = await browser.newContext(test.info().project.use);
  const client = await context.newPage();
  await login(client, clientEmail);
  await gotoHydrated(client, "/events");
  // Până la acceptare, clientul nu vede evenimentul.
  await expect(client.getByRole("heading", { name: "Înainte să începi" })).toBeVisible();
  await expect(client.getByText(name)).toHaveCount(0);

  await client.getByRole("button", { name: "Acceptă și continuă" }).click();
  await expect(client.getByText("Trebuie să accepți termenii și politica de confidențialitate.")).toBeVisible();

  await client.getByLabel(/Accept termenii/).check();
  await client.getByRole("button", { name: "Acceptă și continuă" }).click();
  await expect(client.getByText(name)).toBeVisible();
  await expect(client.getByRole("heading", { name: "Înainte să începi" })).toHaveCount(0);
  await context.close();
});

test("validarea formularului arată erorile lângă câmpuri (FR-002)", async ({ page }) => {
  await loginAsNewAdmin(page, await createAdmin());
  await gotoHydrated(page, "/admin/events/new");
  await page.getByLabel("Numele evenimentului").fill("Test");
  await page.getByLabel("Emailul organizatorului").fill("nu-e-email");
  await fillDate(page, "Începutul încărcărilor", inputDateTime(86_400_000));
  await fillDate(page, "Sfârșitul încărcărilor", inputDateTime(3_600_000));
  await page.getByRole("button", { name: "Creează evenimentul" }).click();
  await expect(page.getByText("Adresa de email nu este validă.")).toBeVisible();
  await expect(page.getByText("Sfârșitul trebuie să fie după început.")).toBeVisible();
});

test("ștergerea evenimentului cere numele și invalidează linkul (FR-006b)", async ({ page }) => {
  await loginAsNewAdmin(page, await createAdmin());
  const name = uniqueName("Aniversare 30");
  const uploadUrl = await createEvent(page, name);

  await page.getByRole("button", { name: "Șterge evenimentul" }).click();
  const dialog = page.getByRole("alertdialog");
  const confirm = dialog.getByRole("button", { name: "Șterge definitiv" });
  await expect(confirm).toBeDisabled();
  await dialog.getByLabel("Tastează numele evenimentului").fill(name.slice(0, -1));
  await expect(confirm).toBeDisabled();
  await dialog.getByLabel("Tastează numele evenimentului").fill(name);
  await confirm.click();
  await expect(page).toHaveURL(/\/admin\/events$/);

  await page.goto(uploadUrl);
  await expect(page.getByText("Evenimentul nu a fost găsit")).toBeVisible();
});

test("pe mobil, dialogul cu câmp de text rămâne deasupra tastaturii", async ({ page, isMobile }) => {
  test.skip(!isMobile, "tastatura de pe ecran există doar pe mobil");
  await loginAsNewAdmin(page, await createAdmin());
  const name = uniqueName("Tastatură");
  await createEvent(page, name);

  await page.getByRole("button", { name: "Șterge evenimentul" }).click();
  const dialog = page.getByRole("alertdialog");
  const field = dialog.getByLabel("Tastează numele evenimentului");
  // Se derulează `Modal`, părintele dialogului; dialogul în sine are înălțimea întregului conținut.
  const modal = dialog.locator("..");
  await field.focus();
  await expect.poll(async () => (await modal.boundingBox())?.y).toBeLessThanOrEqual(16);

  // Pe mobil dialogul stă în partea de sus. Cu tastatura deschisă (zona vizibilă ~300 px) rămâne sus
  // și încape în zonă (derulându-se), nu ajunge cu câmpul și butoanele sub tastatură.
  const width = page.viewportSize()?.width ?? 390;
  await page.setViewportSize({ width, height: 300 });
  await expect(async () => {
    const box = await modal.boundingBox();
    expect(box).not.toBeNull();
    // Sus, sub marginea fundalului (p-4), nu centrat.
    expect(box?.y ?? -1).toBeGreaterThanOrEqual(0);
    expect(box?.y ?? Infinity).toBeLessThanOrEqual(16);
    expect((box?.y ?? 0) + (box?.height ?? Infinity)).toBeLessThanOrEqual(300);
  }).toPass();

  await field.fill(name);
  await dialog.getByRole("button", { name: "Șterge definitiv" }).click();
  await expect(page).toHaveURL(/\/admin\/events$/);
});
