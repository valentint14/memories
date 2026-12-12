#!/usr/bin/env node
/**
 * Randează caruselul postării P09 (8 slide-uri) pentru fiecare platformă:
 *   Instagram și Facebook: 1080×1350 (4:5); TikTok, mod foto: 1080×1920 (9:16).
 *
 * Dependențe: aceleași ca la P01 (fonturile @fontsource și qrcode în <DEPS>, Playwright cu Chromium).
 *
 * Folosire:
 *   node marketing/tools/media/p09/render.mjs --site https://memories.avify.ro --deps <DEPS> \
 *     --out marketing/assets/2027-01-03_P09 [--platforme tiktok,instagram,facebook] [--control <dir>]
 *
 * Codul QR de pe invitația din slide-ul 7 duce la linkul UTM al postării pe platforma respectivă.
 * Randarea se oprește dacă vreun element iese din zona sigură a slide-ului.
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
const OUT = resolve(arg("out", join(REPO, "marketing/assets/2027-01-03_P09")));
const CONTROL = resolve(arg("control", join(tmpdir(), "p09-control")));
const PLATFORME = arg("platforme", "tiktok,instagram,facebook").split(",");
const SLIDEURI = 8;
if (!SITE) throw new Error("Lipsește --site (ex. https://memories.avify.ro)");

const require = createRequire(join(DEPS, "node_modules", "_"));
const QRCode = require("qrcode");
let chromium;
try { ({ chromium } = require("playwright")); } catch { ({ chromium } = createRequire(import.meta.url)("playwright")); }

const PREFIX = { tiktok: "P09_tiktok", instagram: "P09_ig", facebook: "P09_fb" };
const FORMAT = { tiktok: "f916", instagram: "f45", facebook: "f45" };
const INALTIME = { f916: 1920, f45: 1350 };
const FINAL = { tiktok: "LINK ÎN BIO", instagram: "LINK ÎN BIO", facebook: "LINK ÎN DESCRIERE" };
const domeniu = new URL(SITE).host;
const logo = readFileSync(join(REPO, "brand/memories-logo.svg"), "utf8").replace(/<\?xml[^>]*>/, "");
const sablon = readFileSync(join(AICI, "slideuri.html"), "utf8");
mkdirSync(OUT, { recursive: true });
mkdirSync(CONTROL, { recursive: true });

function linkUtm(platforma) {
  const u = new URL(SITE.replace(/\/$/, "") + "/");
  u.searchParams.set("utm_source", platforma);
  u.searchParams.set("utm_medium", "social");
  u.searchParams.set("utm_campaign", "q1-2027-lansare");
  u.searchParams.set("utm_content", "p09");
  return u.toString();
}

const browser = await chromium.launch();
const manifest = {};
for (const platforma of PLATFORME) {
  const format = FORMAT[platforma];
  const link = linkUtm(platforma);
  const qr = await QRCode.toString(link, {
    // nivelul L: mai puține module (41 în loc de 45), deci mai ușor de citit din imaginea comprimată
    type: "svg", errorCorrectionLevel: "L", margin: 0, color: { dark: "#1b1a17ff", light: "#00000000" },
  });
  const html = sablon
    .replaceAll("{{FONTURI}}", pathToFileURL(join(DEPS, "node_modules")).href)
    .replaceAll("{{QR}}", qr)
    .replace("{{LOGO}}", logo)
    .replaceAll("{{DOMENIU}}", domeniu)
    .replace("{{FINAL}}", FINAL[platforma]);
  const fisierHtml = join(CONTROL, `slideuri-${platforma}.html`);
  writeFileSync(fisierHtml, html);

  const page = await browser.newPage({ viewport: { width: 1080, height: INALTIME[format] }, deviceScaleFactor: 1 });
  await page.goto(pathToFileURL(fisierHtml).href);
  await page.evaluate(async () => {
    await Promise.all([
      document.fonts.load('400 96px "Newsreader"', "ăâîșțĂÂÎȘȚ"),
      document.fonts.load('400 32px "IBM Plex Sans"', "ăâîșț"),
      document.fonts.load('600 32px "IBM Plex Sans"', "ăâîșț"),
      document.fonts.load('400 32px "IBM Plex Mono"', "ĂÂÎȘȚ"),
      document.fonts.load('500 32px "IBM Plex Mono"', "ĂÂÎȘȚ"),
    ]);
    await document.fonts.ready;
  });
  const lipsa = await page.evaluate(() =>
    ["Newsreader", "IBM Plex Sans", "IBM Plex Mono"].filter((f) => !document.fonts.check(`16px "${f}"`, "ș")),
  );
  if (lipsa.length) throw new Error("Fonturi neîncărcate: " + lipsa.join(", "));

  manifest[platforma] = { link, format: `1080×${INALTIME[format]}`, fisiere: [] };
  for (let n = 1; n <= SLIDEURI; n++) {
    await page.evaluate(([n, f]) => window.arata(n, f), [n, format]);
    const rele = await page.evaluate(() => window.depasiri());
    if (rele.length) throw new Error(`${platforma}, slide ${n}: elemente în afara zonei sigure:\n  ${rele.join("\n  ")}`);
    const nume = `${PREFIX[platforma]}_${String(n).padStart(2, "0")}.jpg`;
    await page.screenshot({ path: join(OUT, nume), type: "jpeg", quality: 95 });
    manifest[platforma].fisiere.push(nume);
  }
  await page.close();
  console.log(`${platforma} → ${manifest[platforma].fisiere.join(", ")}`);
}
await browser.close();
writeFileSync(join(CONTROL, "manifest.json"), JSON.stringify(manifest, null, 2));
console.log("Control:", CONTROL);
