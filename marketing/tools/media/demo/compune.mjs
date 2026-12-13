#!/usr/bin/env node
/**
 * Compune video-ul de prezentare din clipurile înregistrate de inregistrare.mjs: scenele din
 * scena.html, randate cadru cu cadru (1920×1080, 30 fps), plus muzica din muzica.py. Scrie
 * memories-demo-1080.mp4, memories-demo-720.mp4 și memories-demo-poster.jpg.
 *
 *   node marketing/tools/media/demo/compune.mjs --clipuri <dir> --poze <dir> --deps <DEPS> \
 *     --out apps/web/public/demo
 *
 * DEPS: npm i --prefix <DEPS> @fontsource/newsreader @fontsource/ibm-plex-sans @fontsource/ibm-plex-mono
 */
import { execFileSync, spawn } from "node:child_process";
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const AICI = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(AICI, "../../../..");
const { chromium } = createRequire(join(REPO, "apps/web/package.json"))("@playwright/test");

const arg = (nume, implicit) => {
  const i = process.argv.indexOf("--" + nume);
  return i === -1 ? implicit : process.argv[i + 1];
};
const CLIPURI = resolve(arg("clipuri", "clipuri"));
const POZE = resolve(arg("poze", "poze"));
const DEPS = resolve(arg("deps", "deps"));
const OUT = resolve(arg("out", join(REPO, "apps/web/public/demo")));
const LUCRU = resolve(arg("lucru", join(tmpdir(), "demo-compozitie")));
const DOAR = arg("doar"); // ex. „20.5,33” — randează doar aceste secunde, ca imagini de control
const FPS = 30;

const meta = JSON.parse(readFileSync(join(CLIPURI, "clipuri.json"), "utf8"));
const clip = (nume) => {
  const c = meta.clipuri.find((x) => x.nume === nume);
  if (!c) throw new Error(`Lipsește clipul ${nume}`);
  return c;
};

// ─── Scenele ──────────────────────────────────────────────────────────────────────────────────────
// segmente: [clip, de la (s), până la (s) sau null = sfârșit, viteză]; zoom: [[secundă în scenă, zoom]];
// camera urmărește cursorul, cu excepția scenelor cu `centru` fix (px CSS ai paginii de 1280×800).
const SCENE = [
  { id: "intro", tip: "intro", durata: 4.3 },
  {
    id: "formular", tip: "app", layout: "dreapta", pas: 1, url: "",
    titlu: "Îți creezi <em>evenimentul</em>", sub: "Emailul, numele evenimentului și data. Atât.",
    segmente: [["01-formular", 0.25, null, 1.3]], zoom: [[0, 1], [0.5, 1], [1.4, 1.2]], fixX: 625,
  },
  {
    id: "cod", tip: "app", layout: "dreapta", pas: 2, url: "/auth/code",
    titlu: "Intri cu <em>codul</em> din email", sub: "Fără parolă de ținut minte.",
    segmente: [["02-cod", 0.35, null, 1.2]], zoom: [[0, 1.5]], fixX: 640,
  },
  {
    id: "pastrare", tip: "app", layout: "dreapta", pas: 3, url: "/events",
    titlu: "Alegi cât <em>păstrăm</em> pozele", sub: "1, 3 sau 6 luni de la eveniment: atât timp invitații pot încărca, iar tu le poți descărca.",
    segmente: [["03-pastrare", 0, null, 1.15]], zoom: [[0, 1.25], [1.3, 1.55]], fixX: 640,
  },
  { id: "plata", tip: "plata", durata: 3.3 },
  {
    id: "cartonas", tip: "app", layout: "dreapta", pas: 5, url: "/events",
    titlu: "Îți faci <em>cartonașul</em> pentru mese", sub: "Codul QR e deja pus. Alegi varianta, textul și hârtia, apoi îl descarci sau ți-l trimitem tipărit.",
    segmente: [["04-activ", 0.9, null, 1.25], ["05-cartonas", 0, 7.4, 1.25]], zoom: [[0, 1.3]], fixX: 640,
  },
  {
    id: "pagina-invitatilor", tip: "app", layout: "dreapta", pas: 5, url: "/events",
    titlu: "Pagina invitaților arată <em>la fel</em>", sub: "Același cartonaș, animat, pe telefonul fiecărui invitat.",
    segmente: [["05-cartonas", 7.4, null, 1.1]], zoom: [[0, 1.2]], centru: [640, 400],
  },
  {
    id: "masa", tip: "masa", eticheta: "LA EVENIMENT", durata: 3.9, toast: 1.0,
    titlu: "Invitații <em>scanează</em> codul", sub: "Cu camera telefonului. Fără aplicație, fără cont.",
    telefon: ["06-invitat", 0.3, 2.45, 1],
  },
  {
    id: "incarca", tip: "app", layout: "tel+fer", url: "/events",
    titlu: "…și încarcă <em>pozele</em>. Tu le vezi pe loc.",
    segmente: [["07-galerie-live", 2.45, 11.1, 1.15]], telefon: ["06-invitat", 2.45, 11.1, 1.15], zoom: [[0, 1.2]], centru: [640, 360],
  },
  {
    id: "galerie", tip: "app", layout: "sus", eticheta: "DUPĂ", url: "/events",
    titlu: "Răsfoiești și <em>descarci</em> tot", sub: "Vezi cine a trimis fiecare poză. Toate originalele, într-o arhivă ZIP.",
    segmente: [["08-galerie", 0.2, null, 1.25]], zoom: [[0, 1]],
  },
  {
    id: "pastrare-final", tip: "app", layout: "dreapta", url: "/events",
    titlu: "Pozele stau <em>cât ai ales</em>", sub: "Apoi se șterg automat. Până atunci le descarci sau prelungești perioada.",
    segmente: [["09-pastrare-final", 0, null, 1.1]], zoom: [[0, 1.5]], fixX: 640,
  },
  { id: "final", tip: "final", durata: 4.6 },
];

// ─── Cadrele clipurilor ──────────────────────────────────────────────────────────────────────────
rmSync(LUCRU, { recursive: true, force: true });
mkdirSync(LUCRU, { recursive: true });

/** Extrage un segment la 30 fps (după viteză); întoarce cadrele și, pentru fiecare, secunda din clip. */
function extrage(eticheta, [nume, a, b, viteza]) {
  const c = clip(nume);
  const pana = b ?? c.durata - 0.05;
  const dir = join(LUCRU, eticheta);
  mkdirSync(dir, { recursive: true });
  execFileSync("ffmpeg", [
    "-loglevel", "error", "-ss", String(a), "-i", join(CLIPURI, `${nume}.mp4`), "-t", String(pana - a),
    "-vf", `setpts=(PTS-STARTPTS)/${viteza},fps=${FPS}`, "-q:v", "2", join(dir, "%05d.jpg"),
  ]);
  const fisiere = readdirSync(dir).sort().map((f) => pathToFileURL(join(dir, f)).href);
  return fisiere.map((src, i) => ({ src, t: a + (i / FPS) * viteza, cursor: c.cursor }));
}

/** Poziția cursorului la secunda `t` din clip (interpolare liniară în jurnal). */
function cursorLa(jurnal, t) {
  if (t <= jurnal[0][0]) return [jurnal[0][1], jurnal[0][2]];
  for (let i = 1; i < jurnal.length; i++) {
    if (jurnal[i][0] >= t) {
      const [t0, x0, y0] = jurnal[i - 1];
      const [t1, x1, y1] = jurnal[i];
      const k = t1 > t0 ? (t - t0) / (t1 - t0) : 1;
      return [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k];
    }
  }
  const u = jurnal[jurnal.length - 1];
  return [u[1], u[2]];
}

const easeIO = (x) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
function zoomLa(cadre, ts) {
  if (ts <= cadre[0][0]) return cadre[0][1];
  for (let i = 1; i < cadre.length; i++) {
    if (cadre[i][0] >= ts) {
      const [t0, z0] = cadre[i - 1];
      const [t1, z1] = cadre[i];
      return z0 + (z1 - z0) * easeIO((ts - t0) / (t1 - t0));
    }
  }
  return cadre[cadre.length - 1][1];
}

let start = 0;
for (const s of SCENE) {
  s.start = +start.toFixed(4);
  if (s.segmente) {
    s.cadre = s.segmente.flatMap((seg, k) => extrage(`${s.id}-${k}`, seg));
    s.durata = s.cadre.length / FPS;
  }
  if (s.telefon) s.cadreTel = extrage(`${s.id}-tel`, s.telefon);
  // camera: urmărește lin cursorul (constantă de timp 0,4 s)
  if (s.cadre) {
    let fx, fy;
    s.camera = s.cadre.map((c, i) => {
      const [cx, cy] = s.centru ?? cursorLa(c.cursor, c.t);
      // pe paginile cu o singură coloană (704 px, centrată), camera rămâne pe mijloc pe orizontală
      const [x, y] = [s.fixX ?? cx, cy];
      if (i === 0) [fx, fy] = [x, y];
      const k = 1 - Math.exp(-1 / FPS / 0.4);
      fx += (x - fx) * k;
      fy += (y - fy) * k;
      return [+zoomLa(s.zoom ?? [[0, 1]], i / FPS).toFixed(4), Math.round(fx), Math.round(fy)];
    });
  }
  start += s.durata;
}
const DURATA = +start.toFixed(4);
const N = Math.round(DURATA * FPS);
console.log(SCENE.map((s) => `${s.id} ${s.start.toFixed(1)}s+${s.durata.toFixed(1)}s`).join(" · "));
console.log(`Total: ${DURATA.toFixed(2)} s, ${N} cadre`);

/** Starea unui cadru: imaginea ferestrei, a telefonului și camera. */
function stare(f) {
  const t = f / FPS;
  const s = SCENE.findLast((x) => x.start <= t + 1e-6) ?? SCENE[0];
  const i = Math.min(Math.round((t - s.start) * FPS), (s.cadre?.length ?? 1) - 1);
  const st = {};
  if (s.cadre) {
    st.ecran = s.cadre[i].src;
    st.camera = s.camera[i];
  }
  if (s.cadreTel) {
    // la masă, telefonul arată pagina abia după ce „scanează” codul
    const deLa = s.tip === "masa" ? Math.round((s.toast + 0.75) * FPS) : 0;
    const j = Math.max(0, Math.min(Math.round((t - s.start) * FPS) - deLa, s.cadreTel.length - 1));
    st.telefon = s.cadreTel[j].src;
  }
  return st;
}

// ─── Muzica ───────────────────────────────────────────────────────────────────────────────────────
const MUZICA = join(LUCRU, "muzica.wav");
execFileSync("python3", [join(AICI, "muzica.py"), "--durata", String(DURATA), "--out", MUZICA], { stdio: "inherit" });

// ─── Randarea ─────────────────────────────────────────────────────────────────────────────────────
const poze = readdirSync(POZE).filter((f) => f.endsWith(".jpg")).sort().map((f) => pathToFileURL(join(POZE, f)).href);
const cartonas = JSON.parse(readFileSync(join(CLIPURI, "cartonas.json"), "utf8"));
const html = readFileSync(join(AICI, "scena.html"), "utf8")
  .replaceAll("{{FONTURI}}", pathToFileURL(join(DEPS, "node_modules")).href)
  .replace("{{SCENE}}", JSON.stringify(SCENE.map(({ cadre, cadreTel, camera, segmente, ...s }) => s)))
  .replace("{{POZE}}", JSON.stringify([5, 1, 3, 0, 8, 2, 10, 4].map((k) => poze[k])))
  .replace("{{CARTONAS}}", JSON.stringify({ ...cartonas, src: pathToFileURL(join(CLIPURI, "cartonas.png")).href }));
const pagina = join(LUCRU, "scena.html");
writeFileSync(pagina, html);

const browser = await chromium.launch({ args: ["--allow-file-access-from-files"] });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
await page.goto(pathToFileURL(pagina).href);
await page.evaluate(() => document.fonts.ready);

if (DOAR) {
  const dir = join(LUCRU, "control");
  mkdirSync(dir, { recursive: true });
  for (const sec of DOAR.split(",").map(Number)) {
    const f = Math.round(sec * FPS);
    await page.evaluate(([t, st]) => window.cadru(t, st), [f / FPS, stare(f)]);
    await page.screenshot({ path: join(dir, `t${sec.toFixed(1)}.png`) });
  }
  console.log(`Imagini de control: ${dir}`);
  await browser.close();
  process.exit(0);
}

mkdirSync(OUT, { recursive: true });
const V1080 = join(OUT, "memories-demo-1080.mp4");
const ff = spawn("ffmpeg", [
  "-loglevel", "error", "-y",
  "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-",
  "-i", MUZICA,
  "-c:v", "libx264", "-preset", "slow", "-crf", "21", "-profile:v", "high", "-pix_fmt", "yuv420p",
  "-c:a", "aac", "-b:a", "128k", "-ar", "48000", "-movflags", "+faststart", "-shortest", V1080,
], { stdio: ["pipe", "inherit", "inherit"] });
const scrie = (buf) => new Promise((ok) => (ff.stdin.write(buf) ? ok() : ff.stdin.once("drain", ok)));
const t0 = Date.now();
for (let f = 0; f < N; f++) {
  await page.evaluate(([t, st]) => window.cadru(t, st), [f / FPS, stare(f)]);
  await scrie(await page.screenshot({ type: "jpeg", quality: 94 }));
  if (f % 150 === 0) console.log(`  cadrul ${f}/${N} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
}
ff.stdin.end();
await new Promise((ok, err) => ff.on("close", (c) => (c === 0 ? ok() : err(new Error(`ffmpeg ${c}`)))));
await browser.close();

// 720p pentru telefoane și imaginea de previzualizare (cadrul final al introducerii)
execFileSync("ffmpeg", [
  "-loglevel", "error", "-y", "-i", V1080, "-vf", "scale=1280:720:flags=lanczos",
  "-c:v", "libx264", "-preset", "slow", "-crf", "23", "-profile:v", "high", "-pix_fmt", "yuv420p",
  "-c:a", "copy", "-movflags", "+faststart", join(OUT, "memories-demo-720.mp4"),
]);
execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-ss", "3.6", "-i", V1080, "-frames:v", "1", "-vf", "scale=1280:720:flags=lanczos", "-q:v", "3", join(OUT, "memories-demo-poster.jpg")]);
console.log(`Gata: ${OUT} (${DURATA.toFixed(2)} s)`);
