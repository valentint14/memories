#!/usr/bin/env node
/**
 * Randează video-ul și coperta postării P08 (Revelion: „Câte poze o să faci în seara asta?”).
 *
 * Postarea nu are cod QR și nici final diferit pe platforme (doar domeniul), deci același fișier se publică
 * pe TikTok, Instagram și Facebook.
 * Dependențe: aceleași ca la P01 (fonturile @fontsource în <DEPS>, Playwright cu Chromium, ffmpeg cu libx264).
 *
 * Folosire:
 *   node marketing/tools/media/p08/render.mjs --site https://memories.avify.ro --deps <DEPS> --out marketing/assets/2026-12-31_P08 [--control <dir>]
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
if (!SITE) throw new Error("Lipsește --site (ex. https://memories.avify.ro)");
const DEPS = resolve(arg("deps", join(AICI, "node_modules", "..")));
const OUT = resolve(arg("out", join(REPO, "marketing/assets/2026-12-31_P08")));
const CONTROL = resolve(arg("control", join(tmpdir(), "p08-control")));
const FPS = 30;

const require = createRequire(join(DEPS, "node_modules", "_"));
let chromium;
try { ({ chromium } = require("playwright")); } catch { ({ chromium } = createRequire(import.meta.url)("playwright")); }

const logo = readFileSync(join(REPO, "brand/memories-logo.svg"), "utf8").replace(/<\?xml[^>]*>/, "");
mkdirSync(OUT, { recursive: true });
mkdirSync(CONTROL, { recursive: true });
const html = readFileSync(join(AICI, "scena.html"), "utf8")
  .replaceAll("{{FONTURI}}", pathToFileURL(join(DEPS, "node_modules")).href)
  .replace("{{LOGO}}", logo)
  .replaceAll("{{DOMENIU}}", new URL(SITE).host);
const fisierHtml = join(CONTROL, "scena.html");
writeFileSync(fisierHtml, html);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
await page.goto(pathToFileURL(fisierHtml).href);
await page.evaluate(async () => {
  await Promise.all([
    document.fonts.load('400 96px "Newsreader"', "ăâîșțĂÂÎȘȚ"),
    document.fonts.load('400 32px "IBM Plex Sans"', "ăâîșț"),
    document.fonts.load('400 32px "IBM Plex Mono"', "ĂÂÎȘȚ"),
    document.fonts.load('500 32px "IBM Plex Mono"', "ĂÂÎȘȚ0123456789."),
  ]);
  await document.fonts.ready;
});
const lipsa = await page.evaluate(() =>
  ["Newsreader", "IBM Plex Sans", "IBM Plex Mono"].filter((f) => !document.fonts.check(`16px "${f}"`, "ș")),
);
if (lipsa.length) throw new Error("Fonturi neîncărcate: " + lipsa.join(", "));

const durata = await page.evaluate(() => window.DURATA);
const iesire = join(OUT, "P08.mp4");
const ff = spawn("ffmpeg", [
  "-y", "-loglevel", "error",
  "-f", "image2pipe", "-framerate", String(FPS), "-i", "-",
  "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo",
  "-shortest", "-map", "0:v", "-map", "1:a",
  "-c:v", "libx264", "-preset", "slow", "-crf", "17", "-profile:v", "high", "-pix_fmt", "yuv420p",
  "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", iesire,
], { stdio: ["pipe", "inherit", "inherit"] });
const gata = new Promise((ok, nu) => ff.on("close", (c) => (c === 0 ? ok() : nu(new Error("ffmpeg " + c)))));
for (let f = 0; f < durata * FPS; f++) {
  await page.evaluate((t) => window.render(t), f / FPS);
  const buf = await page.screenshot({ type: "png" });
  if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
}
ff.stdin.end();
await gata;

await page.evaluate(() => window.render(0, { coperta: true }));
await page.screenshot({ path: join(OUT, "P08_coperta.jpg"), type: "jpeg", quality: 92 });
for (let t = 0; t < durata; t += 0.5) {
  await page.evaluate((x) => window.render(x), t);
  await page.screenshot({ path: join(CONTROL, `control-${t.toFixed(1).padStart(4, "0")}.png`) });
}
await browser.close();
console.log("→", iesire, "· cadre de control:", CONTROL);
