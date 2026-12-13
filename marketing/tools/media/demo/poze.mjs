#!/usr/bin/env node
/**
 * Pozele evenimentului demonstrativ „Nunta Ana și Mihai” din video-ul de prezentare: ilustrații
 * (nu fotografii cu oameni reali), desenate ca SVG și salvate ca JPEG, ca și cum ar veni din
 * telefoanele invitaților.
 *
 *   node marketing/tools/media/demo/poze.mjs --out <dir>
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// Playwright din dependențele aplicației web (aceeași versiune ca la testele e2e).
const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "../../../..");
const { chromium } = createRequire(join(REPO, "apps/web/package.json"))("@playwright/test");

const arg = (nume, implicit) => {
  const i = process.argv.indexOf("--" + nume);
  return i === -1 ? implicit : process.argv[i + 1];
};
const OUT = resolve(arg("out", "poze"));

// Generator determinist (aceleași poze la fiecare rulare).
function aleator(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

const bokeh = (r, n, w, h, culori, max = 90) =>
  Array.from({ length: n }, () => {
    const c = culori[Math.floor(r() * culori.length)];
    return `<circle cx="${(r() * w).toFixed(0)}" cy="${(r() * h).toFixed(0)}" r="${(20 + r() * max).toFixed(0)}" fill="${c}" opacity="${(0.12 + r() * 0.3).toFixed(2)}"/>`;
  }).join("");

const stele = (r, n, w, h) =>
  Array.from({ length: n }, () => `<circle cx="${(r() * w).toFixed(0)}" cy="${(r() * h).toFixed(0)}" r="${(1 + r() * 2.5).toFixed(1)}" fill="#fff" opacity="${(0.4 + r() * 0.6).toFixed(2)}"/>`).join("");

/** Silueta unei mirese cu voal (centrată în x, tălpile la y). */
const mireasa = (x, y, s = 1, culoare = "#1d1420") => `
  <g transform="translate(${x} ${y}) scale(${s})" fill="${culoare}">
    <circle cx="0" cy="-380" r="34"/>
    <path d="M-10 -350 h20 l6 30 h-32z"/>
    <path d="M-38 -322 Q0 -336 38 -322 L46 -210 Q0 -196 -46 -210z"/>
    <path d="M-46 -214 Q0 -200 46 -214 L150 0 H-150z"/>
    <path d="M24 -400 Q90 -330 120 -140 Q96 -150 70 -170 Q60 -300 18 -372z" opacity="0.55"/>
  </g>`;

/** Silueta unui bărbat în costum. */
const mire = (x, y, s = 1, culoare = "#1d1420") => `
  <g transform="translate(${x} ${y}) scale(${s})" fill="${culoare}">
    <circle cx="0" cy="-392" r="32"/>
    <path d="M-12 -364 h24 l4 22 h-32z"/>
    <path d="M-56 -344 Q0 -360 56 -344 L66 -190 L46 -186 L40 0 H8 L0 -170 L-8 0 H-40 L-46 -186 L-66 -190z"/>
  </g>`;

const POZE = [
  {
    nume: "IMG_2041.jpg",
    w: 1200, h: 1600,
    svg: (r) => `
      <defs><linearGradient id="cer" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#2b2a5c"/><stop offset="0.45" stop-color="#b8577a"/><stop offset="0.75" stop-color="#f2a65e"/><stop offset="1" stop-color="#ffd59a"/>
      </linearGradient></defs>
      <rect width="1200" height="1600" fill="url(#cer)"/>
      <circle cx="600" cy="1130" r="190" fill="#ffe7b8" opacity="0.9"/>
      ${bokeh(r, 14, 1200, 900, ["#ffd2e1", "#fff1c9"], 60)}
      <path d="M0 1260 Q300 1190 600 1240 T1200 1220 V1600 H0z" fill="#3b2135"/>
      ${mireasa(600, 1420, 1.55)}
    `,
  },
  {
    nume: "IMG_2047.jpg",
    w: 1600, h: 1200,
    svg: (r) => `
      <defs><radialGradient id="fond" cx="0.5" cy="0.35" r="0.8">
        <stop offset="0" stop-color="#fff6ea"/><stop offset="1" stop-color="#e9cdb4"/>
      </radialGradient></defs>
      <rect width="1600" height="1200" fill="url(#fond)"/>
      ${bokeh(r, 18, 1600, 700, ["#f6d36b", "#ffffff", "#f3b7a2"], 70)}
      <rect x="0" y="930" width="1600" height="270" fill="#d9b9a0"/>
      <ellipse cx="800" cy="935" rx="360" ry="34" fill="#c9a58b"/>
      <g fill="#fffdf8" stroke="#e8d8c8" stroke-width="4">
        <rect x="560" y="700" width="480" height="230" rx="14"/>
        <rect x="620" y="500" width="360" height="210" rx="14"/>
        <rect x="680" y="330" width="240" height="180" rx="14"/>
      </g>
      <g fill="none" stroke="#e8c9a2" stroke-width="6">
        <path d="M560 760 Q800 800 1040 760"/><path d="M620 560 Q800 600 980 560"/><path d="M680 380 Q800 410 920 380"/>
      </g>
      <g>
        <circle cx="770" cy="318" r="26" fill="#e07a8f"/><circle cx="812" cy="306" r="30" fill="#f0a3b4"/><circle cx="850" cy="322" r="22" fill="#d2566f"/>
        <circle cx="610" cy="700" r="22" fill="#e07a8f"/><circle cx="1000" cy="700" r="20" fill="#f0a3b4"/>
        <path d="M740 330 q-30 -10 -44 8" stroke="#6f9a6a" stroke-width="10" fill="none"/>
        <path d="M870 330 q30 -12 44 6" stroke="#6f9a6a" stroke-width="10" fill="none"/>
      </g>
    `,
  },
  {
    nume: "IMG_2052.jpg",
    w: 1200, h: 1600,
    svg: (r) => `
      <defs><radialGradient id="fond" cx="0.5" cy="0.4" r="0.9">
        <stop offset="0" stop-color="#3a2a1f"/><stop offset="1" stop-color="#120c0a"/>
      </radialGradient>
      <linearGradient id="vin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f9e3a1"/><stop offset="1" stop-color="#e0a94a"/></linearGradient></defs>
      <rect width="1200" height="1600" fill="url(#fond)"/>
      ${bokeh(r, 26, 1200, 1600, ["#f6c66b", "#ffe8b0", "#f08a5d"], 80)}
      <g transform="rotate(-12 470 800)">
        <path d="M380 420 L560 420 L530 760 Q470 800 410 760z" fill="url(#vin)" opacity="0.92"/>
        <path d="M380 420 L560 420 L530 760 Q470 800 410 760z" fill="none" stroke="#fff" stroke-width="6" opacity="0.7"/>
        <rect x="462" y="780" width="16" height="380" fill="#fff" opacity="0.8"/>
        <ellipse cx="470" cy="1170" rx="120" ry="22" fill="#fff" opacity="0.8"/>
      </g>
      <g transform="rotate(12 730 800)">
        <path d="M640 420 L820 420 L790 760 Q730 800 670 760z" fill="url(#vin)" opacity="0.92"/>
        <path d="M640 420 L820 420 L790 760 Q730 800 670 760z" fill="none" stroke="#fff" stroke-width="6" opacity="0.7"/>
        <rect x="722" y="780" width="16" height="380" fill="#fff" opacity="0.8"/>
        <ellipse cx="730" cy="1170" rx="120" ry="22" fill="#fff" opacity="0.8"/>
      </g>
      ${Array.from({ length: 30 }, () => `<circle cx="${(420 + r() * 380).toFixed(0)}" cy="${(250 + r() * 500).toFixed(0)}" r="${(3 + r() * 7).toFixed(0)}" fill="#fff6d8" opacity="0.8"/>`).join("")}
    `,
  },
  {
    nume: "IMG_2058.jpg",
    w: 1600, h: 1200,
    svg: (r) => `
      <defs><linearGradient id="fond" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b1238"/><stop offset="1" stop-color="#4a2766"/></linearGradient></defs>
      <rect width="1600" height="1200" fill="url(#fond)"/>
      ${Array.from({ length: 9 }, (_, k) => `<path d="M800 210 L${200 + k * 150} 1200 L${290 + k * 150} 1200z" fill="${["#f6c66b", "#d77bd9", "#7bc6f0"][k % 3]}" opacity="0.13"/>`).join("")}
      <line x1="800" y1="0" x2="800" y2="150" stroke="#bbb" stroke-width="4"/>
      <circle cx="800" cy="210" r="70" fill="#d9d9e8"/>
      ${Array.from({ length: 40 }, () => `<rect x="${(745 + r() * 100).toFixed(0)}" y="${(155 + r() * 100).toFixed(0)}" width="16" height="16" fill="#fff" opacity="${(0.3 + r() * 0.7).toFixed(2)}"/>`).join("")}
      ${bokeh(r, 30, 1600, 1100, ["#f6c66b", "#d77bd9", "#7bc6f0"], 24)}
      <g fill="#120b1f">
        ${mireasa(560, 1200, 1.05, "#120b1f")}${mire(760, 1200, 1.05, "#120b1f")}
        ${mire(300, 1230, 0.95, "#120b1f")}${mireasa(1040, 1230, 0.95, "#120b1f")}${mire(1260, 1220, 1, "#120b1f")}
      </g>
    `,
  },
  {
    nume: "IMG_2063.jpg",
    w: 1200, h: 1600,
    svg: (r) => `
      <rect width="1200" height="1600" fill="#f4e6dc"/>
      ${bokeh(r, 16, 1200, 1600, ["#ffffff", "#f6cfd8"], 120)}
      <g transform="translate(600 760)">
        ${Array.from({ length: 9 }, (_, k) => `<path d="M0 260 Q${-140 + k * 35} 60 ${-190 + k * 48} -120" stroke="#6f9a6a" stroke-width="12" fill="none"/>`).join("")}
        ${[[-150, -160, "#e9a0b4"], [-60, -230, "#f6d3dc"], [50, -220, "#e07a8f"], [140, -150, "#f2b8c6"], [-100, -70, "#d2566f"], [10, -110, "#f6d3dc"], [110, -60, "#e9a0b4"], [-20, -10, "#f2b8c6"]]
          .map(([x, y, c]) => `<g transform="translate(${x} ${y})"><circle r="72" fill="${c}"/><circle r="44" fill="#fff" opacity="0.25"/><circle r="20" fill="#fff" opacity="0.3"/></g>`).join("")}
        <path d="M-60 230 Q0 280 60 230 L90 520 Q0 560 -90 520z" fill="#fffaf2"/>
        <path d="M-80 300 Q0 330 80 300" stroke="#e8c9a2" stroke-width="16" fill="none"/>
      </g>
    `,
  },
  {
    nume: "IMG_2069.jpg",
    w: 1600, h: 1200,
    svg: (r) => `
      <defs><radialGradient id="fond" cx="0.5" cy="0.5" r="0.7"><stop offset="0" stop-color="#fbf1e2"/><stop offset="1" stop-color="#e6cdb0"/></radialGradient>
      <linearGradient id="aur" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1b8"/><stop offset="0.5" stop-color="#e2b347"/><stop offset="1" stop-color="#a8761c"/></linearGradient></defs>
      <rect width="1600" height="1200" fill="url(#fond)"/>
      ${bokeh(r, 14, 1600, 1200, ["#ffffff", "#f6d36b"], 90)}
      <ellipse cx="800" cy="800" rx="460" ry="150" fill="#d8b8c8"/>
      <ellipse cx="800" cy="770" rx="440" ry="140" fill="#f1dbe5"/>
      <g fill="none" stroke="url(#aur)" stroke-width="44">
        <ellipse cx="690" cy="620" rx="150" ry="150"/>
        <ellipse cx="900" cy="620" rx="150" ry="150"/>
      </g>
      <path d="M865 450 l35 -50 l35 50 l-35 30z" fill="#e8f6ff" stroke="#fff" stroke-width="6"/>
    `,
  },
  {
    nume: "IMG_2074.jpg",
    w: 1200, h: 1600,
    svg: (r) => `
      <rect width="1200" height="1600" fill="#0f0d24"/>
      ${stele(r, 60, 1200, 900)}
      ${[[380, 700], [820, 640]].map(([x, y]) => `
        <g transform="translate(${x} ${y})">
          ${Array.from({ length: 28 }, () => { const a = r() * Math.PI * 2; const l = 60 + r() * 200; return `<line x1="0" y1="0" x2="${(Math.cos(a) * l).toFixed(0)}" y2="${(Math.sin(a) * l).toFixed(0)}" stroke="${r() > 0.5 ? "#ffd27a" : "#fff3d6"}" stroke-width="${(2 + r() * 3).toFixed(1)}" opacity="0.85"/>`; }).join("")}
          <circle r="22" fill="#fff8e4"/>
          <line x1="0" y1="0" x2="${x < 600 ? 120 : -120}" y2="700" stroke="#6b6b7a" stroke-width="8"/>
        </g>`).join("")}
      ${bokeh(r, 18, 1200, 1600, ["#ffd27a", "#ff9e6b"], 40)}
      <path d="M0 1350 Q600 1290 1200 1350 V1600 H0z" fill="#07060f"/>
    `,
  },
  {
    nume: "IMG_2080.jpg",
    w: 1600, h: 1200,
    svg: (r) => `
      <defs><linearGradient id="cer" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd0e8"/><stop offset="1" stop-color="#eaf5ea"/></linearGradient></defs>
      <rect width="1600" height="1200" fill="url(#cer)"/>
      <path d="M0 860 Q400 800 800 850 T1600 830 V1200 H0z" fill="#8dbb6f"/>
      <path d="M0 960 Q400 920 800 960 T1600 950 V1200 H0z" fill="#6f9a56"/>
      <path d="M560 1000 V520 A240 240 0 0 1 1040 520 V1000" fill="none" stroke="#f7f2e8" stroke-width="28"/>
      ${Array.from({ length: 46 }, (_, k) => { const a = Math.PI + (k / 45) * Math.PI; const x = 800 + Math.cos(a) * 240; const y = 520 + Math.sin(a) * 240; return `<circle cx="${(x + (r() - 0.5) * 40).toFixed(0)}" cy="${(y + (r() - 0.5) * 40).toFixed(0)}" r="${(18 + r() * 20).toFixed(0)}" fill="${["#f2b8c6", "#ffffff", "#e07a8f", "#f6d36b"][k % 4]}"/>`; }).join("")}
      ${Array.from({ length: 30 }, () => `<circle cx="${(540 + r() * 40).toFixed(0)}" cy="${(520 + r() * 480).toFixed(0)}" r="${(14 + r() * 12).toFixed(0)}" fill="${r() > 0.5 ? "#f2b8c6" : "#9cc48a"}"/>`).join("")}
      ${Array.from({ length: 30 }, () => `<circle cx="${(1020 + r() * 40).toFixed(0)}" cy="${(520 + r() * 480).toFixed(0)}" r="${(14 + r() * 12).toFixed(0)}" fill="${r() > 0.5 ? "#ffffff" : "#9cc48a"}"/>`).join("")}
      <path d="M700 1200 L760 1000 H840 L900 1200z" fill="#e9dcc8"/>
    `,
  },
  {
    nume: "IMG_2086.jpg",
    w: 1200, h: 1600,
    svg: (r) => `
      <rect width="1200" height="1600" fill="#fbe9dc"/>
      ${bokeh(r, 12, 1200, 1600, ["#ffffff"], 100)}
      ${[[360, 520, "#e07a8f"], [600, 420, "#f6d36b"], [840, 540, "#7bb3d9"], [480, 700, "#f2b8c6"], [730, 720, "#b44a1f"]]
        .map(([x, y, c]) => `<path d="M${x} ${y + 160} Q${x - 40} ${y + 500} ${x + 20} ${y + 900}" stroke="#a89a8a" stroke-width="4" fill="none"/>
          <ellipse cx="${x}" cy="${y}" rx="120" ry="150" fill="${c}"/><ellipse cx="${x - 40}" cy="${y - 60}" rx="28" ry="44" fill="#fff" opacity="0.4"/>
          <path d="M${x - 14} ${y + 148} h28 l-14 22z" fill="${c}"/>`).join("")}
    `,
  },
  {
    nume: "IMG_2091.jpg",
    w: 1600, h: 1200,
    svg: (r) => `
      <rect width="1600" height="1200" fill="#2a1a14"/>
      ${bokeh(r, 30, 1600, 700, ["#f6c66b", "#ffb36b"], 70)}
      <rect x="0" y="760" width="1600" height="440" fill="#f3e6d6"/>
      <rect x="0" y="740" width="1600" height="30" fill="#e2cfb8"/>
      ${[340, 560, 800, 1040, 1260].map((x, k) => `
        <rect x="${x - 26}" y="${500 + (k % 2) * 60}" width="52" height="${260 - (k % 2) * 60}" fill="#fffaf0"/>
        <path d="M${x} ${470 + (k % 2) * 60} q-16 -30 0 -60 q16 30 0 60z" fill="#ffcf6b"/>
        <circle cx="${x}" cy="${440 + (k % 2) * 60}" r="70" fill="#ffcf6b" opacity="0.18"/>`).join("")}
      ${[[450, 880], [1150, 900]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="150" ry="40" fill="#fff" stroke="#e2cfb8" stroke-width="6"/>`).join("")}
      <g transform="translate(800 900)">${Array.from({ length: 7 }, (_, k) => `<circle cx="${(k - 3) * 40}" cy="${-Math.abs(k - 3) * 6}" r="34" fill="${["#e07a8f", "#f2b8c6", "#fff"][k % 3]}"/>`).join("")}</g>
    `,
  },
  {
    nume: "IMG_2095.jpg",
    w: 1200, h: 1600,
    svg: (r) => `
      <defs><radialGradient id="spot" cx="0.5" cy="0.62" r="0.5"><stop offset="0" stop-color="#ffe2b0"/><stop offset="0.6" stop-color="#7a3a4a"/><stop offset="1" stop-color="#1d0f18"/></radialGradient></defs>
      <rect width="1200" height="1600" fill="url(#spot)"/>
      ${bokeh(r, 20, 1200, 900, ["#ffd59a", "#f6a6b8"], 50)}
      <ellipse cx="600" cy="1420" rx="380" ry="50" fill="#1d0f18" opacity="0.6"/>
      ${mire(540, 1420, 1.35)}${mireasa(690, 1420, 1.3)}
    `,
  },
  {
    nume: "IMG_2102.jpg",
    w: 1600, h: 1200,
    svg: (r) => `
      <defs><linearGradient id="cer" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e2240"/><stop offset="1" stop-color="#4b3550"/></linearGradient></defs>
      <rect width="1600" height="1200" fill="url(#cer)"/>
      ${[0, 1, 2].map((k) => `<path d="M-50 ${160 + k * 120} Q800 ${360 + k * 120} 1650 ${150 + k * 120}" stroke="#3a3048" stroke-width="3" fill="none"/>` +
        Array.from({ length: 22 }, (_, i) => { const t = i / 21; const x = -50 + t * 1700; const y = (1 - t) * (1 - t) * (160 + k * 120) + 2 * (1 - t) * t * (360 + k * 120) + t * t * (150 + k * 120); return `<circle cx="${x.toFixed(0)}" cy="${(y + 10).toFixed(0)}" r="11" fill="#ffd98a"/><circle cx="${x.toFixed(0)}" cy="${(y + 10).toFixed(0)}" r="30" fill="#ffd98a" opacity="0.2"/>`; }).join("")).join("")}
      <path d="M0 1080 H1600 V1200 H0z" fill="#20162a"/>
      ${mire(740, 1110, 1.25, "#140d1c")}${mireasa(870, 1110, 1.2, "#140d1c")}
    `,
  },
];

mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage();
for (const [k, p] of POZE.entries()) {
  const r = aleator(1000 + k * 77);
  await page.setViewportSize({ width: p.w, height: p.h });
  await page.setContent(`<html><body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="${p.w}" height="${p.h}" viewBox="0 0 ${p.w} ${p.h}">${p.svg(r)}</svg></body></html>`);
  writeFileSync(join(OUT, p.nume), await page.screenshot({ type: "jpeg", quality: 88 }));
}
await browser.close();
console.log(`${POZE.length} poze în ${OUT}`);
