import { expect, test } from "@playwright/test";
import { serviceClient } from "./support/db";
import { gotoHydrated } from "./support/page";

// Secțiunea „Prețul” de pe pagina principală: un vizitator vede prețurile din setările administratorului,
// înainte să creeze evenimentul. Citește pachetul global, deci rulează în lanțul secvențial al
// fișierelor cu stare globală (playwright.config.ts), nu în paralel cu cele care îl modifică.

const TITLE = "Un singur preț pe eveniment. Fără abonament.";

function lei(minor: number): string {
  const decimals = minor % 100 === 0 ? 0 : 2;
  return `${new Intl.NumberFormat("ro-RO", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(minor / 100)} lei`;
}

function monthsLabel(months: number): string {
  return months === 1 ? "1 lună" : `${String(months)} luni`;
}

async function pricing() {
  const { data, error } = await serviceClient().rpc("public_pricing");
  if (error || data.length === 0) throw new Error(`public_pricing: ${error?.message ?? "nicio opțiune activă"}`);
  return data;
}

test("un vizitator vede prețul fiecărei opțiuni și ajunge de acolo la formular", async ({ page }) => {
  const options = await pricing();
  await gotoHydrated(page, "/");

  const section = page.getByRole("region", { name: TITLE });
  const items = section.getByRole("list", { name: "Opțiunile de păstrare" }).getByRole("listitem");
  await expect(items).toHaveCount(options.length);
  for (const [i, o] of options.entries()) {
    await expect(items.nth(i)).toContainText(monthsLabel(o.months));
    await expect(items.nth(i)).toContainText(lei(o.amount_minor));
  }
  await expect(section.getByRole("heading", { name: "La orice opțiune" })).toBeVisible();
  await expect(section).toContainText("Creezi evenimentul gratuit și descarci codul QR. Plătești doar când îl activezi.");

  await section.getByRole("link", { name: "Creează evenimentul" }).click();
  await expect(page).toHaveURL(/#creeaza$/);
  await expect(page.getByRole("region", { name: "Eveniment nou" })).toBeInViewport();
});

test("sub formular apare cel mai mic preț, cu link la secțiune", async ({ page }) => {
  const from = Math.min(...(await pricing()).map((o) => o.amount_minor));
  await gotoHydrated(page, "/");

  const form = page.getByRole("region", { name: "Eveniment nou" });
  await expect(form).toContainText(`Plătești doar când activezi evenimentul, de la ${lei(from)}.`);
  await form.getByRole("link", { name: "Vezi prețurile" }).click();
  await expect(page).toHaveURL(/#pret$/);
  await expect(page.getByRole("heading", { name: TITLE })).toBeInViewport();
});

test("linkul „Prețuri” din antet duce la secțiune și de pe celelalte pagini publice", async ({ page }) => {
  await gotoHydrated(page, "/privacy");
  await page.getByRole("banner").getByRole("link", { name: "Prețuri", exact: true }).click();
  await expect(page).toHaveURL(/\/#pret$/);
  await expect(page.getByRole("heading", { name: TITLE })).toBeInViewport();
});
