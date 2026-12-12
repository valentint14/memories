#!/usr/bin/env node
/**
 * Randează video-ul și coperta postării P07, pentru fiecare platformă.
 *
 * Dependențe (o singură dată, într-un director în afara repository-ului):
 *   npm i --prefix <DEPS> @fontsource/newsreader @fontsource/ibm-plex-sans @fontsource/ibm-plex-mono qrcode
 * Plus Playwright cu Chromium și ffmpeg (cu libx264) în PATH.
 *
 * Folosire:
 *   node marketing/tools/media/p07/render.mjs --site https://memories.avify.ro --deps <DEPS> \
 *     --out marketing/assets/2026-12-29_P07 [--platforme tiktok,instagram,facebook] [--control <dir>]
 *
 * Animație desenată (fără filmare și fără AI): pagina evenimentului activ și editorul de cartonaș, cu
 * textele reale ale aplicației; tipărirea acasă și tăierea; cutia Krafted by AVIFY; cartonașul pe masă.
 * Cartonașul e chiar cel din aplicație: HTML-ul vine din apps/web/lib/card/layout.ts (importat direct,
 * Node ≥ 22.18 citește TypeScript), cu stilurile din apps/web/lib/card/card.css.
 *
 * Codul QR din video duce la linkul UTM al postării pe platforma respectivă, deci fiecare
 * platformă are propriul fișier (și propria atribuire).
 */
import { spawn } from "node:child_process";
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
const OUT = resolve(arg("out", join(REPO, "marketing/assets/2026-12-29_P07")));
const CONTROL = resolve(arg("control", join(tmpdir(), "p07-control")));
const PLATFORME = arg("platforme", "tiktok,instagram,facebook").split(",");
const FPS = 30;
if (!SITE) throw new Error("Lipsește --site (ex. https://memories.avify.ro)");

const require = createRequire(join(DEPS, "node_modules", "_"));
const QRCode = require("qrcode");
let chromium;
try { ({ chromium } = require("playwright")); } catch { ({ chromium } = createRequire(import.meta.url)("playwright")); }

const FISIER = { tiktok: "P07_tiktok", instagram: "P07_reel", facebook: "P07_fb" };
const FINAL = { tiktok: "LINK ÎN BIO", instagram: "LINK ÎN BIO", facebook: "LINK ÎN DESCRIERE" };
const domeniu = new URL(SITE).host;
const logo = readFileSync(join(REPO, "brand/memories-logo.svg"), "utf8").replace(/<\?xml[^>]*>/, "");
const sablon = readFileSync(join(AICI, "scena.html"), "utf8");
const cardCss = readFileSync(join(REPO, "apps/web/lib/card/card.css"), "utf8");
const card = await import(pathToFileURL(join(REPO, "apps/web/lib/card/layout.ts")).href);
const design = { variant: "clasic", name: "Revelion 2027", date: "31.12.2026", text: card.PRESETS[0][1] };
const foaie = (qrSvg, mode) =>
  card.sheet({ design, format: "a6", mode, background: "alb", qrSvg, domain: new URL(SITE).host }).html;
mkdirSync(OUT, { recursive: true });
mkdirSync(CONTROL, { recursive: true });

function linkUtm(platforma) {
  const u = new URL(SITE.replace(/\/$/, "") + "/");
  u.searchParams.set("utm_source", platforma);
  u.searchParams.set("utm_medium", "social");
  u.searchParams.set("utm_campaign", "q1-2027-lansare");
  u.searchParams.set("utm_content", "p07");
  return u.toString();
}

function ffmpeg(iesire) {
  const p = spawn("ffmpeg", [
    "-y", "-loglevel", "error",
    "-f", "image2pipe", "-framerate", String(FPS), "-i", "-",
    "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo",
    "-shortest", "-map", "0:v", "-map", "1:a",
    "-c:v", "libx264", "-preset", "slow", "-crf", "17", "-profile:v", "high", "-pix_fmt", "yuv420p",
    "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", iesire,
  ], { stdio: ["pipe", "inherit", "inherit"] });
  const gata = new Promise((ok, nu) => p.on("close", (c) => (c === 0 ? ok() : nu(new Error("ffmpeg " + c)))));
  return { stdin: p.stdin, gata };
}

const browser = await chromium.launch();
const manifest = {};
for (const platforma of PLATFORME) {
  const link = linkUtm(platforma);
  const qr = await QRCode.toString(link, {
    // nivelul L: mai puține module (41 în loc de 45), deci mai ușor de citit din cadrele video
    type: "svg", errorCorrectionLevel: "L", margin: 0, color: { dark: "#1b1a17ff", light: "#00000000" },
  });
  // pe cartonaș, codul are marginea albă de 4 module, ca în aplicație (apps/web/lib/admin/qr.ts)
  const qrCartonas = await QRCode.toString(link, { type: "svg", errorCorrectionLevel: "L", margin: 4 });
  const html = sablon
    .replaceAll("{{FONTURI}}", pathToFileURL(join(DEPS, "node_modules")).href)
    .replace("{{QR}}", qr)
    .replace("{{CARD_CSS}}", cardCss)
    .replace("{{CARD_A6}}", foaie(qrCartonas, "tipografie"))
    .replace("{{CARD_A4}}", foaie(qrCartonas, "acasa"))
    .replace("{{LOGO}}", logo)
    .replaceAll("{{DOMENIU}}", domeniu)
    .replace("{{FINAL}}", FINAL[platforma]);
  const fisierHtml = join(CONTROL, `scena-${platforma}.html`);
  writeFileSync(fisierHtml, html);

  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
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
    window.pregateste();
  });
  const lipsa = await page.evaluate(() =>
    ["Newsreader", "IBM Plex Sans", "IBM Plex Mono"].filter((f) => !document.fonts.check(`16px "${f}"`, "ș")),
  );
  if (lipsa.length) throw new Error("Fonturi neîncărcate: " + lipsa.join(", "));

  const durata = await page.evaluate(() => window.DURATA);
  const { stdin, gata } = ffmpeg(join(OUT, FISIER[platforma] + ".mp4"));
  for (let f = 0; f < durata * FPS; f++) {
    await page.evaluate((t) => window.render(t), f / FPS);
    const buf = await page.screenshot({ type: "png" });
    if (!stdin.write(buf)) await new Promise((r) => stdin.once("drain", r));
  }
  stdin.end();
  await gata;

  await page.evaluate(() => window.render(0, { coperta: true }));
  await page.screenshot({ path: join(OUT, FISIER[platforma] + "_coperta.jpg"), type: "jpeg", quality: 92 });
  // cadre de control pentru verificarea vizuală
  for (let t = 0; t < durata; t += 0.5) {
    await page.evaluate((x) => window.render(x), t);
    await page.screenshot({ path: join(CONTROL, `control-${platforma}-${t.toFixed(1).padStart(4, "0")}.png`) });
  }
  await page.close();
  manifest[platforma] = { video: FISIER[platforma] + ".mp4", coperta: FISIER[platforma] + "_coperta.jpg", qr: link };
  console.log(platforma, "→", FISIER[platforma] + ".mp4", "QR:", link);
}
await browser.close();
writeFileSync(join(CONTROL, "manifest.json"), JSON.stringify(manifest, null, 2));
console.log("Cadre de control:", CONTROL);
