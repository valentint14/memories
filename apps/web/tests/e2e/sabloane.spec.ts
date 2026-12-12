import { expect, test } from "@playwright/test";
import QRCode from "qrcode";

// Șablonul gratuit de cartonaș QR (public/sabloane, generat de marketing/tools/media/p07/construieste.mjs).
// E un fișier static cu scriptul inline și CSP-ul lui în <meta> (după hash): proxy.ts nu trebuie să-i pună
// CSP-ul cu nonce al aplicației, altfel scriptul e blocat și editorul nu mai funcționează.

test("/sabloane deschide editorul, cu CSP-ul lui și fără nonce-ul aplicației", async ({ request }) => {
  const res = await request.get("/sabloane");
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toContain("text/html");
  const csp = res.headers()["content-security-policy"];
  expect(csp).toContain("frame-ancestors 'none'");
  expect(csp).not.toContain("nonce-");
  expect(res.headers()["x-content-type-options"]).toBe("nosniff");
  expect(await res.text()).toMatch(/<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'sha256-/);
});

test("PDF-urile de tipar sunt lângă editor", async ({ request }) => {
  for (const varianta of ["clasic", "amuzant", "varstnici"]) {
    for (const format of ["a6", "10x15"]) {
      const res = await request.get(`/sabloane/cartonas-qr_${varianta}_${format}.pdf`);
      expect(res.status(), `${varianta} ${format}`).toBe(200);
      expect(res.headers()["content-type"]).toBe("application/pdf");
    }
  }
});

test("editorul rulează sub CSP și pune codul QR încărcat pe cartonaș", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/sabloane");

  const svg = await QRCode.toString("https://example.com/e/test", { type: "svg", errorCorrectionLevel: "Q", margin: 4 });
  await page.locator("#fisierQr").setInputFiles({ name: "qr.svg", mimeType: "image/svg+xml", buffer: Buffer.from(svg) });
  await page.getByLabel("2. Numele evenimentului").fill("Revelion la Ana");

  await expect(page.locator(".zonaQr svg")).toBeVisible();
  await expect(page.locator(".nume")).toHaveText("Revelion la Ana");
  // jos: simbolul și adresa site-ului, mereu
  await expect(page.locator(".subsol .web")).toHaveText("memories.avify.ro");
  await expect(page.locator(".subsol .web svg")).toBeVisible();
  // ilustrația urmează textul ales: Revelion → artificii; textul romantic cu inimi → inimi
  await expect(page.locator(".motiv")).toHaveAttribute("data-motiv", "artificii");
  await page.locator("#presetari").selectOption({ label: "Romantic: Fiecare poză a voastră e o amintire în plus pentru noi." });
  await expect(page.locator(".motiv")).toHaveAttribute("data-motiv", "inimi");
  await expect(page.locator(".motiv")).toBeVisible();
  expect(errors).toEqual([]);
});

test("„Descarcă PDF” descarcă cartonașul la mărimea aleasă, cu codul QR încărcat", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/sabloane");

  const svg = await QRCode.toString("https://example.com/e/test", { type: "svg", errorCorrectionLevel: "Q", margin: 4 });
  await page.locator("#fisierQr").setInputFiles({ name: "qr.svg", mimeType: "image/svg+xml", buffer: Buffer.from(svg) });
  await page.getByLabel("2. Numele evenimentului").fill("Revelion la Ana");
  // la tipografie, 10×15: pagina are cartonașul plus 3 mm margine de tăiere pe fiecare latură (106 × 156 mm)
  await page.locator('#mod input[value="tipografie"]').check({ force: true });
  await page.locator('#format input[value="10x15"]').check({ force: true });

  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Descarcă PDF" }).click()]);
  expect(download.suggestedFilename()).toBe("cartonas-qr_revelion-la-ana_10x15_tipografie.pdf");
  const stream = await download.createReadStream();
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(chunk as Buffer);
  const pdf = Buffer.concat(chunks);
  expect(pdf.subarray(0, 8).toString("latin1")).toBe("%PDF-1.4");
  expect(pdf.toString("latin1")).toContain("/MediaBox [0 0 300.472 442.205]");
  expect(pdf.length).toBeGreaterThan(50_000); // imaginea paginii, la 300 dpi
  await expect(page.locator("#stareDescarcare")).toHaveText(/^Gata: /);
  expect(errors).toEqual([]);
});
