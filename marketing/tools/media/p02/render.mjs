#!/usr/bin/env node
/**
 * Randează video-ul și coperta postării P02 („Cum funcționează, în 3 pași”), pentru fiecare platformă.
 *
 * Sursa imaginilor din aplicație: video-ul de prezentare de pe site, refăcut pe noul design
 * (apps/web/public/demo/memories-demo-1080.mp4 din commit-ul 0522eee, citit din git, ca decupajele
 * să rămână valabile și după o nouă versiune a video-ului), decupat pe zone: fereastra aplicației,
 * telefonul invitatului, masa cu cartonașul. Decupajele ocolesc intenționat toate zonele cu prețuri
 * (alegerea păstrării 14,9–20,3 s, plata 20,4–23,6 s, derularea peste prelungire până la 24,45 s, nota despre fundalul crem de la 32,0–34,0 s,
 * secțiunea „Păstrarea fișierelor” de sub arhivă și finalul 64–68,5 s): prețurile se comunică doar
 * în postarea dedicată, după verificarea pe site. Codurile QR din video duc la pagina principală
 * (https://memories.avify.ro), deci nu mai sunt pixelate.
 *
 * Dependențe: aceleași ca la P01 (fonturile @fontsource și Playwright cu Chromium, ffmpeg cu libx264).
 *
 *   node marketing/tools/media/p02/render.mjs --site https://memories.avify.ro --deps <DEPS> \
 *     --out marketing/assets/2026-12-17_P02 [--platforme tiktok,instagram,facebook] [--control <dir>]
 */
import { spawn, execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const AICI = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(AICI, "../../../..");
// Decupajele de mai jos sunt pe momentele versiunii din commit-ul 0522eee (1:13, noul design).
const SURSA = join(tmpdir(), "p02-sursa-memories-demo-1080.mp4");
writeFileSync(SURSA, execFileSync("git", ["show", "0522eee:apps/web/public/demo/memories-demo-1080.mp4"], {
  cwd: REPO, maxBuffer: 64 * 1024 * 1024,
}));

const arg = (nume, implicit) => {
  const i = process.argv.indexOf("--" + nume);
  return i === -1 ? implicit : process.argv[i + 1];
};
const SITE = arg("site");
const DEPS = resolve(arg("deps", AICI));
const OUT = resolve(arg("out", join(REPO, "marketing/assets/2026-12-17_P02")));
const CONTROL = resolve(arg("control", join(tmpdir(), "p02-control")));
const PLATFORME = arg("platforme", "tiktok,instagram,facebook").split(",");
const FPS = 30;
const LATIME = 960; // dimensiunile maxime ale ferestrei în care rulează înregistrarea
const INALTIME_MAX = 860;
const FINAL_DURATA = 3.5;
if (!SITE) throw new Error("Lipsește --site (ex. https://memories.avify.ro)");

const require = createRequire(join(DEPS, "node_modules", "_"));
let chromium;
try { ({ chromium } = require("playwright")); } catch { ({ chromium } = createRequire(import.meta.url)("playwright")); }

const HOOK = "Cum strângi toate pozele invitaților în 3 pași.";
const P1 = "Creezi evenimentul și îți faci cartonașul pentru mese.";
const P2 = "Invitații scanează și încarcă din browser. Fără cont, fără instalare.";
const P3 = "Tu vezi totul pe măsură ce vine și descarci originalele.";

// a, b: secunde în video-ul sursă; crop: [x, y, lățime, înălțime] în sursa 1920×1080.
// Zonele fixe ale scenei din video (marketing/tools/media/demo/scena.html):
const FEREASTRA = [722, 198, 1128, 704]; // conținutul ferestrei de browser, scenele cu titlul în stânga
const GALERIE = [386, 310, 1148, 718]; // fereastra scenei „Răsfoiești și descarci tot”
const TELEFON = [238, 258, 344, 700]; // ecranul telefonului din scena „…și încarcă pozele”, fără colțuri
const MASA = [400, 280, 1140, 780]; // cartonașul de pe masă și telefonul care îl scanează, fără titlu
const SEGMENTE = [
  { id: "s0", static: 39.6, durata: 2.0, crop: MASA, pas: 0, titlu: HOOK, eticheta: "", zoom: true },
  { id: "s1", a: 5.6, b: 10.4, viteza: 1.6, crop: [722, 560, 1128, 290], pas: 1, titlu: P1, eticheta: "EMAILUL, NUMELE, DATA. FĂRĂ PAROLĂ." },
  { id: "s2", a: 24.45, b: 25.9, viteza: 1, crop: [722, 198, 1128, 420], pas: 1, titlu: P1, eticheta: "CODUL QR E DEJA PE CARTONAȘ" },
  { id: "s3", a: 27.2, b: 31.8, viteza: 1.6, crop: FEREASTRA, pas: 1, titlu: P1, eticheta: "CU EVENIMENTUL ACTIV: ALEGI VARIANTA ȘI TEXTUL" },
  { id: "s4", a: 34.6, b: 37.6, viteza: 1.3, crop: FEREASTRA, pas: 1, titlu: P1, eticheta: "ȘI PE TELEFONUL INVITAȚILOR" },
  { id: "s5", a: 38.7, b: 41.9, viteza: 1.2, crop: MASA, pas: 2, titlu: P2, eticheta: "CU CAMERA TELEFONULUI" },
  { id: "s6", a: 42.8, b: 48.8, viteza: 1.8, crop: TELEFON, pas: 2, titlu: P2, eticheta: "TELEFONUL INVITATULUI" },
  { id: "s7", a: 45.4, b: 47.2, viteza: 1, crop: [701, 298, 1098, 520], pas: 2, titlu: P2, eticheta: "GALERIA TA, LIVE" },
  { id: "s8", a: 52.0, b: 53.4, viteza: 1, crop: [386, 330, 1148, 560], pas: 3, titlu: P3, eticheta: "CINE A TRIMIS FIECARE POZĂ" },
  { id: "s9", a: 53.8, b: 56.4, viteza: 1.3, crop: GALERIE, pas: 3, titlu: P3, eticheta: "ORIGINALUL, DINTR-UN CLIC" },
  { id: "s10", a: 60.2, b: 63.0, viteza: 1.3, crop: [630, 455, 660, 200], pas: 3, titlu: P3, eticheta: "TOT, ÎNTR-O ARHIVĂ ZIP" },
];

mkdirSync(OUT, { recursive: true });
rmSync(CONTROL, { recursive: true, force: true });
mkdirSync(CONTROL, { recursive: true });

// 1. Extrage cadrele fiecărui segment, decupate și scalate la lățimea ferestrei.
let t = 0;
const segmente = SEGMENTE.map((s) => {
  const [x, y, w, h] = s.crop;
  // fereastra se potrivește în 960×860, păstrând proporțiile decupajului
  const k = Math.min(LATIME / w, INALTIME_MAX / h);
  const latime = Math.round((w * k) / 2) * 2;
  const inaltime = Math.round((h * k) / 2) * 2;
  const dir = join(CONTROL, s.id);
  mkdirSync(dir, { recursive: true });
  const decupaj = `crop=${w}:${h}:${x}:${y},scale=${latime}:${inaltime}:flags=lanczos`;
  // pixelare: fiecare zonă e micșorată la blocuri de ~14 px și mărită înapoi fără netezire
  const masti = s.masca ?? [];
  const vf = masti.length === 0 ? decupaj : [
    `split=${masti.length + 1}[b0]${masti.map((_, i) => `[m${i}]`).join("")}`,
    ...masti.map(([mx, my, mw, mh], i) =>
      `[m${i}]crop=${mw}:${mh}:${mx}:${my},scale=${Math.round(mw / 14)}:${Math.round(mh / 14)}:flags=area,scale=${mw}:${mh}:flags=neighbor[p${i}]`),
    ...masti.map(([mx, my, , , panaLa], i) =>
      `[b${i}][p${i}]overlay=${mx}:${my}${panaLa === undefined ? "" : `:enable='lt(t,${(panaLa - (s.a ?? s.static)).toFixed(2)})'`}[b${i + 1}]`),
    `[b${masti.length}]${decupaj}`,
  ].join(";");
  if (s.static !== undefined) {
    execFileSync("ffmpeg", ["-loglevel", "error", "-ss", String(s.static), "-i", SURSA, "-frames:v", "1", "-vf", vf, "-q:v", "2", join(dir, "0001.jpg")]);
  } else {
    execFileSync("ffmpeg", [
      "-loglevel", "error", "-ss", String(s.a), "-t", String(s.b - s.a), "-i", SURSA,
      "-vf", `${vf},setpts=PTS/${s.viteza},fps=${FPS}`, "-q:v", "2", join(dir, "%04d.jpg"),
    ]);
  }
  const cadre = readdirSync(dir).length;
  const durata = s.static !== undefined ? s.durata : cadre / FPS;
  const seg = { id: s.id, start: +t.toFixed(4), durata: +durata.toFixed(4), cadre, latime, inaltime, pas: s.pas, titlu: s.titlu, eticheta: s.eticheta, zoom: !!s.zoom };
  t += durata;
  return seg;
});
const FINAL_START = +t.toFixed(4);
const DURATA = +(t + FINAL_DURATA).toFixed(4);
console.log("Segmente:", segmente.map((s) => `${s.id} ${s.start}s+${s.durata}s`).join(", "), "· total", DURATA, "s");

const FISIER = { tiktok: "P02_tiktok", instagram: "P02_reel", facebook: "P02_fb" };
const FINAL = { tiktok: "LINK ÎN BIO", instagram: "LINK ÎN BIO", facebook: "LINK ÎN DESCRIERE" };
const logo = readFileSync(join(REPO, "brand/memories-logo.svg"), "utf8").replace(/<\?xml[^>]*>/, "");
const sablon = readFileSync(join(AICI, "scena.html"), "utf8");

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

// 2. Randează fiecare platformă (diferă doar ultimul rând din cadrul final).
const browser = await chromium.launch();
for (const platforma of PLATFORME) {
  const html = sablon
    .replaceAll("{{FONTURI}}", pathToFileURL(join(DEPS, "node_modules")).href)
    .replace("{{LOGO}}", logo)
    .replace("{{DOMENIU}}", new URL(SITE).host)
    .replace("{{FINAL}}", FINAL[platforma])
    .replace("{{SEGMENTE}}", JSON.stringify(segmente))
    .replace("{{FINAL_START}}", String(FINAL_START))
    .replace("{{DURATA}}", String(DURATA));
  const fisierHtml = join(CONTROL, `scena-${platforma}.html`);
  writeFileSync(fisierHtml, html);

  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await page.goto(pathToFileURL(fisierHtml).href);
  await page.evaluate(async () => {
    await Promise.all([
      document.fonts.load('400 76px "Newsreader"', "ăâîșțĂÂÎȘȚ"),
      document.fonts.load('400 32px "IBM Plex Sans"', "ăâîșț"),
      document.fonts.load('400 32px "IBM Plex Mono"', "ĂÂÎȘȚ"),
      document.fonts.load('500 32px "IBM Plex Mono"', "ĂÂÎȘȚ"),
    ]);
    await document.fonts.ready;
  });
  const lipsa = await page.evaluate(() =>
    ["Newsreader", "IBM Plex Sans", "IBM Plex Mono"].filter((f) => !document.fonts.check(`16px "${f}"`, "ș")),
  );
  if (lipsa.length) throw new Error("Fonturi neîncărcate: " + lipsa.join(", "));

  const { stdin, gata } = ffmpeg(join(OUT, FISIER[platforma] + ".mp4"));
  const total = Math.round(DURATA * FPS);
  for (let f = 0; f < total; f++) {
    await page.evaluate((x) => window.render(x), f / FPS);
    const buf = await page.screenshot({ type: "png" });
    if (!stdin.write(buf)) await new Promise((r) => stdin.once("drain", r));
  }
  stdin.end();
  await gata;

  await page.evaluate(() => window.render(0, { coperta: true }));
  await page.screenshot({ path: join(OUT, FISIER[platforma] + "_coperta.jpg"), type: "jpeg", quality: 92 });
  for (let x = 0; x < DURATA; x += 0.5) {
    await page.evaluate((y) => window.render(y), x);
    await page.screenshot({ path: join(CONTROL, `control-${platforma}-${x.toFixed(1).padStart(4, "0")}.png`) });
  }
  await page.close();
  console.log(platforma, "→", FISIER[platforma] + ".mp4");
}
await browser.close();
console.log("Cadre de control:", CONTROL);
