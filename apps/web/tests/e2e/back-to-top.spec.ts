import { expect, test } from "@playwright/test";
import { gotoHydrated } from "./support/page";

// Butonul „Înapoi sus”: apare doar după ce pagina a fost derulată, iar apăsarea o readuce la început.

test("butonul „Înapoi sus” apare la derulare și readuce pagina la început", async ({ page }) => {
  await gotoHydrated(page, "/terms");
  const button = page.getByRole("button", { name: "Înapoi sus" });
  await expect(button).toHaveCount(0);

  await page.evaluate(() => {
    window.scrollTo(0, document.documentElement.scrollHeight);
  });
  await expect(button).toBeVisible();

  await button.click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await expect(button).toHaveCount(0);
});
