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
  expect(errors).toEqual([]);
});
