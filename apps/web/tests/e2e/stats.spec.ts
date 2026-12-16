import { expect, test, type Page } from "@playwright/test";
import { gotoHydrated } from "./support/page";

// Statisticile de vizitare (Umami). Rulează în proiectul `stats`, pe un server cu UMAMI_WEBSITE_ID
// și UMAMI_INTERNAL_URL îndreptate spre Umami-ul fals (tests/e2e/support/umami-fake.mjs), plus
// verificarea că pe serverul obișnuit, fără configurare, nu există nimic.
const FAKE = "http://127.0.0.1:12112";

interface Received {
  headers: { cookie?: string; authorization?: string; forwardedFor?: string; userAgent?: string };
  body: { type: string; payload: { url: string; referrer?: string; name?: string; data?: Record<string, unknown>; [key: string]: unknown } };
}

async function received(): Promise<Received[]> {
  return (await (await fetch(`${FAKE}/__test/received`)).json()) as Received[];
}
const reset = () => fetch(`${FAKE}/__test/reset`, { method: "POST" });
const named = async (name: string) => (await received()).filter((r) => r.body.payload.name === name);
const pageviews = async () => (await received()).filter((r) => r.body.payload.name === undefined);

async function scriptTags(page: Page): Promise<number> {
  return page.locator('script[src="/stats/script.js"]').count();
}

test.describe("cu statisticile configurate", () => {
  test.beforeEach(async () => {
    await reset();
  });

  test("vizita ajunge curățată: doar utm_*, fără cookie-uri și fără localStorage", async ({ page, context }) => {
    await gotoHydrated(page, "/?utm_source=tiktok&utm_content=p00&code=SECRET&fbclid=abc&next=%2Fevents%2F1");
    await expect.poll(async () => (await pageviews()).length).toBeGreaterThan(0);

    const [visit] = await pageviews();
    expect(visit?.body.payload.url).toBe("/?utm_source=tiktok&utm_content=p00");
    expect(JSON.stringify(await received())).not.toMatch(/SECRET|fbclid|%2Fevents/);
    // Colectorul nu transmite cookie-uri sau autorizări; IP-ul și browserul trec în antete.
    expect(visit?.headers.cookie).toBeUndefined();
    expect(visit?.headers.authorization).toBeUndefined();
    expect(visit?.headers.userAgent).toBeTruthy();
    expect(visit?.body.payload).not.toHaveProperty("ip");

    expect((await context.cookies()).filter((c) => /umami|stats/i.test(c.name))).toEqual([]);
    expect(await page.evaluate(() => Object.keys(localStorage).filter((k) => /umami|stats/i.test(k)))).toEqual([]);
  });

  test("navigarea spre /login se măsoară; pagina invitatului nu încarcă nimic", async ({ page }) => {
    await gotoHydrated(page, "/");
    await expect.poll(async () => (await pageviews()).length).toBe(1);
    await page.getByRole("link", { name: "Intră în cont" }).first().click();
    await expect(page).toHaveURL(/\/login/);
    await expect.poll(async () => (await pageviews()).map((r) => r.body.payload.url)).toContain("/login");

    await reset();
    await page.goto("/e/token-care-nu-exista-0123456789");
    await page.waitForLoadState("networkidle");
    expect(await scriptTags(page)).toBe(0);
    expect(await page.evaluate(() => typeof window.umami)).toBe("undefined");
    expect(await received()).toEqual([]);
  });

  test("pagina organizatorilor, redirecționată la login, trimite doar /login, fără next", async ({ page }) => {
    await page.goto("/events");
    await expect(page).toHaveURL(/\/login/);
    await expect.poll(async () => (await pageviews()).length).toBeGreaterThan(0);
    for (const visit of await pageviews()) expect(visit.body.payload.url).toBe("/login");
    expect(JSON.stringify(await received())).not.toContain("events");
  });

  test("timpul pe pagină, linkul Prețuri și secțiunea de prețuri ajung ca evenimente", async ({ page }) => {
    await gotoHydrated(page, "/");
    await expect.poll(async () => (await pageviews()).length).toBeGreaterThan(0);

    await page.getByRole("link", { name: "Prețuri", exact: true }).click();
    await expect.poll(async () => (await named("link-preturi")).length).toBe(1);
    await expect.poll(async () => (await named("preturi-vazute")).length).toBe(1);

    await page.waitForTimeout(1200);
    await page.evaluate(() => window.dispatchEvent(new Event("pagehide")));
    await expect.poll(async () => (await named("timp-pe-pagina")).length).toBe(1);
    const [time] = await named("timp-pe-pagina");
    expect(time?.body.payload.data).toEqual({ pagina: "/", interval: "0-10" });
    expect(time?.body.payload.url).toBe("/");
  });

  test("colectorul respinge ce nu e vizită curată", async ({ request }) => {
    const send = (payload: Record<string, unknown>, type = "event") =>
      request.post("/stats/api/send", { data: { type, payload }, headers: { "content-type": "application/json" } });
    const website = "e2e-website-id";
    const base = { website, hostname: "localhost", url: "/" };

    expect((await send({ ...base, url: "/e/AbCdEf0123456789" })).status()).toBe(204);
    expect((await send({ ...base, url: "/admin/events" })).status()).toBe(204);
    expect((await send({ ...base, website: "alt-site" })).status()).toBe(204);
    expect((await send(base, "identify")).status()).toBe(204);
    expect(await received()).toEqual([]);

    const ok = await send({ ...base, url: "/?utm_source=x&token=SECRET", ip: "6.6.6.6" });
    expect(ok.status()).toBe(200);
    const [seen] = await received();
    expect(seen?.body.payload.url).toBe("/?utm_source=x");
    expect(seen?.body.payload).not.toHaveProperty("ip");
  });
});

test.describe("fără configurare", () => {
  test("pagina principală nu încarcă niciun script de măsurare, iar /stats/* nu există", async ({ page, request }) => {
    // Serverul obișnuit (portul din baseURL al celorlalte proiecte), fără UMAMI_*.
    const base = process.env.E2E_BASE_URL ?? `http://localhost:${process.env.PORT ?? "3000"}`;
    await page.goto(`${base}/`);
    await page.waitForLoadState("networkidle");
    expect(await scriptTags(page)).toBe(0);
    expect((await request.get(`${base}/stats/script.js`)).status()).toBe(404);
    expect((await request.post(`${base}/stats/api/send`, { data: {} })).status()).toBe(404);
  });
});
