import { defineConfig, devices, type PlaywrightTestConfig } from "@playwright/test";

// Local: variabilele scrise de `node scripts/ci-env.mjs --write`; în CI vin din mediu.
try {
  process.loadEnvFile(".env.local");
} catch {
  // fără .env.local
}

const port = Number(process.env.PORT ?? 3000);
const baseURL = process.env.E2E_BASE_URL ?? `http://localhost:${port}`;

// În CI, fiecare browser rulează într-un job separat (E2E_BROWSERS=nume,…), cu baza lui de date.
const selected = process.env.E2E_BROWSERS?.split(",").filter(Boolean);
const browsers = [
  { name: "desktop-chromium", device: devices["Desktop Chrome"] },
  { name: "mobile-chrome", device: devices["Pixel 7"] },
  { name: "mobile-safari", device: devices["iPhone 15"] },
].filter((b) => selected === undefined || selected.includes(b.name));

// Fișierele care modifică stare globală (catalogul de retenție, pachetul complet) rulează pe rând în
// cele trei browsere (fiecare proiect depinde de precedentul), niciodată în paralel cu ele însele.
// Tot aici, secțiunea „Prețul” (home-pricing), care afișează exact pachetul și catalogul acesta.
const RETENTION = /(retention|admin-package|home-pricing)\.spec\.ts/;

// Servere suplimentare pe același build (002, T006): limitele reale de frecvență, secretul
// Turnstile care respinge mereu și widgetul Turnstile real (are nevoie de internet).
// `E2E_EXTRA_SERVERS=0`: fără serverele suplimentare (joburile CI ale browserelor mobile).
const extraServers: { name: string; port: number; match: RegExp; env: Record<string, string> }[] = process.env.E2E_EXTRA_SERVERS === "0" ? [] : [
  // Limita de producție, explicit: `.env.local` o ridică pentru testarea de mână.
  { name: "limits", port: 3001, match: /abuse-limits\.spec\.ts/, env: { RATE_LIMIT_IP_PER_HOUR: "20" } },
  { name: "captcha-reject", port: 3002, match: /captcha-reject\.spec\.ts/, env: { TURNSTILE_SECRET_KEY: "2x0000000000000000000000000000000AA" } },
  // Statisticile de vizitare (Umami): un Umami fals (tests/e2e/support/umami-fake.mjs), pe un server cu statisticile pornite.
  { name: "stats", port: 3004, match: /stats\.spec\.ts/, env: { UMAMI_WEBSITE_ID: "e2e-website-id", UMAMI_INTERNAL_URL: "http://127.0.0.1:12112" } },
  ...(process.env.CI || process.env.E2E_TURNSTILE_SMOKE === "1"
    ? [{ name: "turnstile-smoke", port: 3003, match: /turnstile-widget\.spec\.ts/, env: { TURNSTILE_OFFLINE: "", RATE_LIMIT_IP_PER_HOUR: "100000" } }]
    : []),
];
const EXTRA = /(abuse-limits|captcha-reject|turnstile-widget|stats)\.spec\.ts/;

const webServer: PlaywrightTestConfig["webServer"] = process.env.E2E_BASE_URL
  ? undefined
  : [
      {
        // Stripe fals cu stare (003, research R9): sesiuni Checkout cu id-uri unice, „plătibile” din teste.
        command: "node tests/e2e/support/stripe-fake.mjs",
        url: "http://127.0.0.1:12111/health",
        reuseExistingServer: !process.env.CI,
        timeout: 30_000,
      },
      {
        // Umami fals (statistici de vizitare): colectorul și trackerul, cu cererile primite la îndemâna testelor.
        command: "node tests/e2e/support/umami-fake.mjs",
        url: "http://127.0.0.1:12112/health",
        reuseExistingServer: !process.env.CI,
        timeout: 30_000,
      },
      {
        // Build de producție: testul de LCP (research.md R16) măsoară bundle-ul real.
        command: `npx next build && npx next start --port ${port}`,
        url: `${baseURL}/login`,
        reuseExistingServer: !process.env.CI,
        timeout: 300_000,
        // Toată suita rulează de pe 127.0.0.1; limitele per adresă rămân cele reale.
        env: { RATE_LIMIT_IP_PER_HOUR: "100000", RATE_LIMIT_DISCOUNT_IP_PER_HOUR: "100000" },
      },
      ...extraServers.map((server) => ({
        // Pornește după serverul principal și refolosește build-ul lui.
        command: `npx next start --port ${server.port}`,
        url: `http://localhost:${server.port}/login`,
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
        env: { APP_URL: `http://localhost:${server.port}`, ...server.env },
      })),
    ];

export default defineConfig({
  testDir: "./tests/e2e",
  // Fișierele rulează în paralel; testele dintr-un fișier, în ordine (multe folosesc date comune).
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: Number(process.env.E2E_WORKERS ?? (process.env.CI ? 2 : 3)),
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  timeout: 120_000,
  expect: { timeout: 15_000 },
  use: {
    baseURL,
    locale: "ro-RO",
    timezoneId: "Europe/Bucharest",
    trace: "retain-on-failure",
  },
  projects: [
    ...browsers.map(({ name, device }) => ({ name, testIgnore: [RETENTION, EXTRA], use: { ...device } })),
    ...browsers.map(({ name, device }, index) => ({
      name: `retention-${name}`,
      testMatch: RETENTION,
      dependencies: index === 0 ? [] : [`retention-${browsers[index - 1]?.name ?? ""}`],
      use: { ...device },
    })),
    ...extraServers.map((server) => ({
      name: server.name,
      testMatch: server.match,
      use: { ...devices["Desktop Chrome"], baseURL: `http://localhost:${server.port}` },
    })),
  ],
  webServer,
});
