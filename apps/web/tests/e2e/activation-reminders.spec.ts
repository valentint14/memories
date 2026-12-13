import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { loginAsNewAdmin } from "./support/auth";
import { createAdmin, serviceClient } from "./support/db";
import { gotoHydrated, uniqueName } from "./support/page";
import { createAwaitingEvent } from "./support/self-service";

// Mementourile de activare (002: FR-019a–FR-019d): linkul de oprire și ce vede administratorul.
const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

test("linkul din memento oprește mementourile doar la apăsarea butonului, iar administratorul vede oprirea", async ({ page, browser }) => {
  const name = uniqueName("Nunta cu memento");
  const eventId = await createAwaitingEvent(browser, name);
  const service = serviceClient();
  const { error } = await service.from("activation_reminders").insert({ event_id: eventId, kind: "after_creation", sent_at: new Date().toISOString() });
  expect(error).toBeNull();
  const { data: link } = await service.from("activation_reminder_links").insert({ event_id: eventId }).select("token").single();
  const token = link?.token ?? "";

  await gotoHydrated(page, `/reminders?token=${token}`);
  await expect(page.getByRole("heading", { level: 1, name: "Mementourile de activare" })).toBeVisible();
  await expect(page.getByText(name)).toBeVisible();
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  expect(results.violations.map((v) => v.id)).toEqual([]);

  // Deschiderea paginii nu oprește nimic.
  const before = await service.from("activation_reminder_links").select("stopped_at").eq("event_id", eventId).single();
  expect(before.data?.stopped_at).toBeNull();

  await page.getByRole("button", { name: "Oprește mementourile" }).click();
  await expect(page.getByRole("status")).toHaveText("Gata: nu mai primești mementouri de activare pentru acest eveniment.");
  const after = await service.from("activation_reminder_links").select("stopped_at").eq("event_id", eventId).single();
  expect(after.data?.stopped_at).not.toBeNull();

  // Redeschis, linkul spune că mementourile sunt deja oprite.
  await gotoHydrated(page, `/reminders?token=${token}`);
  await expect(page.getByRole("status")).toHaveText("Gata: nu mai primești mementouri de activare pentru acest eveniment.");
  await expect(page.getByRole("button", { name: "Oprește mementourile" })).toHaveCount(0);

  const adminContext = await browser.newContext(test.info().project.use);
  const admin = await adminContext.newPage();
  try {
    await loginAsNewAdmin(admin, await createAdmin());
    await gotoHydrated(admin, `/admin/events/${eventId}`);
    const sheet = admin.getByRole("region", { name: "Mementouri de activare" });
    await expect(sheet).toContainText("După creare");
    await expect(sheet).toContainText("trimis pe");
    await expect(sheet).toContainText("Organizatorul a oprit mementourile pe");
  } finally {
    await adminContext.close();
  }
});

test("un link greșit spune că nu mai e valabil", async ({ page }) => {
  await gotoHydrated(page, "/reminders?token=necunoscut-necunoscut-");
  await expect(page.getByRole("alert").filter({ hasText: "Linkul nu mai e valabil" })).toHaveText(
    "Linkul nu mai e valabil: evenimentul a fost șters sau linkul e incomplet.",
  );
  await expect(page.getByRole("button", { name: "Oprește mementourile" })).toHaveCount(0);
});
