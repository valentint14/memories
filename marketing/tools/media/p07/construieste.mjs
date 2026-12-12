#!/usr/bin/env node
/**
 * Construiește șablonul gratuit de cartonaș QR (07-sabloane.md §3) pentru postarea P07:
 *   - sablon-cartonas-qr.html: un singur fișier, cu fonturile incluse, funcționează fără internet;
 *   - PDF-uri de tipar (A6 și 10×15, cu 3 mm margine de tăiere), în cele trei variante, cu locul codului gol;
 *   - previzualizări PNG ale celor trei variante, cu un cod QR real (pentru fișă și pentru mesajele private);
 *   - verificare: mărimea zonei QR în mm și un cadru la 300 dpi pentru decodare (în --control).
 *
 * Folosire:
 *   node marketing/tools/media/p07/construieste.mjs --site https://memories.avify.ro --deps <DEPS> \
 *     --out marketing/assets/2026-12-29_P07/sablon [--control <dir>]
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const AICI = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(AICI, "../../../..");
const arg = (nume, implicit) => {
  const i = process.argv.indexOf("--" + nume);
  return i === -1 ? implicit : process.argv[i + 1];
};
const SITE = arg("site");
const DEPS = resolve(arg("deps", join(AICI, "node_modules", "..")));
const OUT = resolve(arg("out", join(REPO, "marketing/assets/2026-12-29_P07/sablon")));
const CONTROL = resolve(arg("control", join(tmpdir(), "p07-sablon-control")));
if (!SITE) throw new Error("Lipsește --site");

const require = createRequire(join(DEPS, "node_modules", "_"));
const QRCode = require("qrcode");
let chromium;
try { ({ chromium } = require("playwright")); } catch { ({ chromium } = createRequire(import.meta.url)("playwright")); }
mkdirSync(OUT, { recursive: true });
mkdirSync(CONTROL, { recursive: true });

// 1. Fonturile, incluse ca base64 (doar subseturile latin și latin-ext: română completă).
function fonturi(pachet, fisierCss) {
  const dir = join(DEPS, "node_modules/@fontsource", pachet);
  const css = readFileSync(join(dir, fisierCss), "utf8");
  return css.split("@font-face").slice(1)
    .map((b) => "@font-face" + b.slice(0, b.indexOf("}") + 1))
    .filter((b) => /-latin(-ext)?-\d+-normal\.woff2/.test(b))
    .map((b) => b.replace(/src:[^;]+;/, (src) => {
      const f = src.match(/url\(\.\/files\/([^)]+\.woff2)\)/)[1];
      return `src: url(data:font/woff2;base64,${readFileSync(join(dir, "files", f)).toString("base64")}) format('woff2');`;
    }))
    .join("\n");
}
const css = [
  fonturi("newsreader", "400.css"),
  fonturi("ibm-plex-sans", "400.css"),
  fonturi("ibm-plex-sans", "600.css"),
  fonturi("ibm-plex-mono", "400.css"),
].join("\n");
const simbol = readFileSync(join(REPO, "brand/memories-simbol.svg"), "utf8").replace(/<\?xml[^>]*>/, "").replace(/<title>.*?<\/title>/, "");
const html = readFileSync(join(AICI, "sablon-sursa.html"), "utf8").replace("{{FONTURI_CSS}}", css).replace("{{SIMBOL}}", simbol);
const fisierHtml = join(OUT, "sablon-cartonas-qr.html");
writeFileSync(fisierHtml, html);
console.log("șablon:", fisierHtml, `(${Math.round(html.length / 1024)} KB)`);

// Codurile QR cu aceiași parametri ca aplicația (apps/web/lib/admin/qr.ts: corecție Q, margine 4).
const qrSvg = (url) => QRCode.toString(url, { errorCorrectionLevel: "Q", margin: 4, type: "svg" });
const linkPrevizualizare = new URL(SITE.replace(/\/$/, "") + "/");
Object.entries({ utm_source: "sablon", utm_medium: "social", utm_campaign: "q1-2027-lansare", utm_content: "p07" })
  .forEach(([k, v]) => linkPrevizualizare.searchParams.set(k, v));

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1400, height: 1000 } });
await page.goto(pathToFileURL(fisierHtml).href);
await page.evaluate(async () => {
  await Promise.all([
    document.fonts.load('400 30pt "Newsreader"', "ăâîșțĂÂÎȘȚ"),
    document.fonts.load('400 12pt "IBM Plex Sans"', "ăâîșț"),
    document.fonts.load('600 12pt "IBM Plex Sans"', "ăâîșț"),
    document.fonts.load('400 8pt "IBM Plex Mono"', "ĂÂÎȘȚ"),
  ]);
  await document.fonts.ready;
});
const lipsa = await page.evaluate(() => ["Newsreader", "IBM Plex Sans", "IBM Plex Mono"].filter((f) => !document.fonts.check(`16px "${f}"`, "ș")));
if (lipsa.length) throw new Error("Fonturi neîncărcate: " + lipsa.join(", "));

const VARIANTE = ["clasic", "amuzant", "varstnici"];
const TEXT = { clasic: "Ai prins un moment frumos? Scanează și trimite-ni-l.", amuzant: "Fotograful nu le poate prinde pe toate. Tu da.", varstnici: "" };

// Verifică faptul că nimic nu iese din cartonaș și măsoară zona QR (în mm).
async function verifica(eticheta) {
  const r = await page.evaluate(() => {
    const mm = 96 / 25.4;
    const c = document.querySelector(".continut").getBoundingClientRect();
    const q = document.querySelector(".zonaQr").getBoundingClientRect();
    const iese = [...document.querySelectorAll(".continut > *")].filter((e) => {
      const b = e.getBoundingClientRect();
      return b.bottom > c.bottom + 0.5 || b.top < c.top - 0.5 || b.left < c.left - 0.5 || b.right > c.right + 0.5;
    }).map((e) => e.className);
    const sub = document.querySelector(".subsol").getBoundingClientRect();
    const ultim = [...document.querySelectorAll(".continut > *")].filter((e) => !e.classList.contains("subsol") && e.getAttribute("style") !== "flex:1").pop().getBoundingClientRect();
    return { qr: +(q.width / mm).toFixed(1), iese, spatiu: +((sub.top - ultim.bottom) / mm).toFixed(1) };
  });
  if (r.iese.length || r.spatiu < 2) throw new Error(`${eticheta}: elemente în afara cartonașului (${r.iese}) sau înghesuite (spațiu ${r.spatiu} mm)`);
  if (r.qr < 40) throw new Error(`${eticheta}: zona QR are ${r.qr} mm (minimum 40)`);
  return r;
}

// 2. PDF-urile de tipar, cu locul codului gol.
for (const varianta of VARIANTE) {
  for (const format of ["a6", "10x15"]) {
    await page.evaluate((o) => window.seteaza(o), { varianta, format, mod: "tipografie", fundal: "alb", simbol: false, qr: null, nume: "Numele evenimentului", data: "DATA", text: TEXT[varianta] });
    const r = await verifica(`${varianta} ${format}`);
    const nume = `cartonas-qr_${varianta}_${format}.pdf`;
    await page.pdf({ path: join(OUT, nume), preferCSSPageSize: true, printBackground: true });
    console.log(nume, `· zona QR ${r.qr} mm`);
  }
}

// 3. Previzualizările, cu un cod QR real, și verificarea la 300 dpi.
const qrReal = await qrSvg(linkPrevizualizare.toString());
const mare = await browser.newPage({ viewport: { width: 1400, height: 1000 }, deviceScaleFactor: 300 / 96 });
await mare.goto(pathToFileURL(fisierHtml).href);
await mare.evaluate(() => document.fonts.ready);
for (const varianta of VARIANTE) {
  const o = {
    varianta, format: "a6", mod: "tipografie", fundal: "hartie", simbol: varianta === "clasic", qr: qrReal,
    nume: "Revelion 2027", data: "31.12.2026",
    text: varianta === "clasic" ? "Scanează și adaugă pozele de la miezul nopții." : TEXT[varianta],
  };
  await mare.evaluate((x) => window.seteaza(x), o);
  await mare.locator("#foaie").screenshot({ path: join(CONTROL, `tipar-300dpi_${varianta}.png`) });
  const prev = await browser.newPage({ viewport: { width: 1400, height: 1000 }, deviceScaleFactor: 2 });
  await prev.goto(pathToFileURL(fisierHtml).href);
  await prev.evaluate(() => document.fonts.ready);
  await prev.evaluate((x) => window.seteaza(x), o);
  await prev.locator("#foaie").screenshot({ path: join(OUT, `previzualizare_${varianta}.png`) });
  await prev.close();
}
writeFileSync(join(CONTROL, "link-previzualizare.txt"), linkPrevizualizare.toString());
await browser.close();
console.log("control:", CONTROL);
