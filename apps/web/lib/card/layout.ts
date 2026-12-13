/**
 * Cartonașul cu codul QR al evenimentului (006; memories-media: 07-sabloane.md §3): așezarea în pagină,
 * ilustrațiile și colțurile, ca HTML. Funcții pure (fără DOM), folosite de editorul din pagina
 * evenimentului și de administrare (PDF-ul de tipar al unei comenzi Krafted, din designul salvat).
 *
 * Desenul cartonașului e o lucrare de tipar, nu interfața aplicației: are hârtia albă și propriile
 * mărimi în milimetri (stilurile în `card.css`). Toate textele introduse se escapează aici; codul QR
 * e SVG-ul generat de server (`qrcode`), nu un fișier încărcat.
 */

export type CardVariant = "clasic" | "amuzant" | "varstnici";
export type CardFormat = "a6" | "7x9";
export type CardMode = "acasa" | "tipografie";
export type CardBackground = "alb" | "crem";

export interface CardDesign {
  variant: CardVariant;
  name: string;
  date: string;
  text: string;
}

export interface SheetOptions {
  design: CardDesign;
  format: CardFormat;
  mode: CardMode;
  background: CardBackground;
  /** SVG-ul codului QR (de încredere: generat de server). */
  qrSvg: string;
  /** Domeniul afișat în subsol, lângă simbol (de ex. memories.avify.ro). */
  domain: string;
}

/** Mărimile cartonașelor, în mm (lățime × înălțime). */
export const FORMATS: Record<CardFormat, readonly [number, number]> = { a6: [105, 148], "7x9": [70, 90] };
export const BLEED = 3;
const A4 = [210, 297] as const;

export const NAME_MAX = 40;
export const DATE_MAX = 24;
export const TEXT_MAX = 110;

export const PRESETS: readonly (readonly [string, string])[] = [
  ["Revelion", "Scanează și adaugă pozele de la miezul nopții."],
  ["Clasic", "Ai prins un moment frumos? Scanează și trimite-ni-l."],
  ["Clasic", "Ajută-ne să păstrăm ziua de azi: scanează și încarcă pozele tale."],
  ["Amuzant", "Fotograful nu le poate prinde pe toate. Tu da."],
  ["Amuzant", "Dacă ai filmat hora, te iubim. Scanează."],
  ["Scurt", "Scanează. Alege. Gata."],
  ["Scurt", "Pozele tale, albumul nostru."],
  ["Romantic", "Ziua noastră, prin ochii voștri."],
  ["Romantic", "Fiecare poză a voastră e o amintire în plus pentru noi."],
  ["Romantic", "Mulțumim că sunteți aici. Lăsați-ne și amintirile."],
];

const STAMPS: Partial<Record<CardVariant, string>> = { amuzant: "POZE, VĂ ROG" };

/** Simbolul Memories (brand/memories-simbol.svg), în cerneală și teracotă. */
const SYMBOL = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect x="3" y="3" width="32" height="32" fill="none" stroke="#1b1a17" stroke-width="3"/><path d="M35 13H45V45H13V35" fill="none" stroke="#1b1a17" stroke-width="3" stroke-linejoin="miter"/><circle cx="19" cy="19" r="6" fill="#b4441f"/></svg>`;

export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => `&#${String(c.charCodeAt(0))};`);
}

/** Textele curățate ca la salvarea unei comenzi (lungimile din editor). */
export function normalizeDesign(d: CardDesign): CardDesign {
  return {
    variant: d.variant,
    name: d.name.trim().slice(0, NAME_MAX),
    date: d.date.trim().slice(0, DATE_MAX),
    text: d.text.trim().slice(0, TEXT_MAX),
  };
}

// ---------- ilustrațiile: după variantă și după textul de sub cod ----------
// Desen cu linie, în cerneala brandului. Fiecare text din listă are ilustrația lui; un text scris de
// mână primește una după cuvintele din el. Varianta schimbă stilul: Clasic — ornament cu linii fine;
// Amuzant — înclinată, cu confetti; Pentru invitații în vârstă — telefonul care scanează, cu linie groasă.
const INK = "#1b1a17";
const MOTIF_PRESET = ["artificii", "aparat", "rame", "blit", "note", "pasi", "album", "verighete", "inimi", "lauri"] as const;
const WIDE = new Set(["artificii", "note", "pasi", "lauri", "confetti"]);
export type Motif = (typeof MOTIF_PRESET)[number] | "confetti" | "telefon";

export function chooseMotif(design: CardDesign): Motif {
  if (design.variant === "varstnici") return "telefon";
  const t = design.text.trim();
  const i = PRESETS.findIndex(([, x]) => x === t);
  const preset = MOTIF_PRESET[i];
  if (preset !== undefined) return preset;
  const m = t.toLowerCase();
  if (/revelion|miezul nop|an(ul)? nou|artific/.test(m)) return "artificii";
  if (/hor[aă]|dans|muzic|cânt|cant/.test(m)) return "note";
  if (/nunt|miri|mire|verighet|cununi/.test(m)) return "verighete";
  if (/iub|dragost|inim|romantic/.test(m)) return "inimi";
  if (/album|amintir/.test(m)) return "album";
  if (/foto|poz|moment|cadr/.test(m)) return "aparat";
  return design.variant === "amuzant" ? "confetti" : "lauri";
}

const r2 = (n: number) => String(Math.round(n * 100) / 100);
const line = (x1: number, y1: number, x2: number, y2: number) => `<line x1="${r2(x1)}" y1="${r2(y1)}" x2="${r2(x2)}" y2="${r2(y2)}"/>`;
const heart = (cx: number, cy: number, s: number, filled = false) =>
  `<path d="M${r2(cx)} ${r2(cy + s * 0.9)} C${r2(cx - s * 1.5)} ${r2(cy + s * 0.05)} ${r2(cx - s * 0.85)} ${r2(cy - s * 1.05)} ${r2(cx)} ${r2(cy - s * 0.35)} C${r2(cx + s * 0.85)} ${r2(cy - s * 1.05)} ${r2(cx + s * 1.5)} ${r2(cy + s * 0.05)} ${r2(cx)} ${r2(cy + s * 0.9)} Z"${filled ? ` fill="${INK}"` : ""}/>`;
const spark = (cx: number, cy: number, s: number) =>
  `<path fill="${INK}" stroke="none" d="M${r2(cx)} ${r2(cy - s)} Q${r2(cx + s * 0.14)} ${r2(cy - s * 0.14)} ${r2(cx + s)} ${r2(cy)} Q${r2(cx + s * 0.14)} ${r2(cy + s * 0.14)} ${r2(cx)} ${r2(cy + s)} Q${r2(cx - s * 0.14)} ${r2(cy + s * 0.14)} ${r2(cx - s)} ${r2(cy)} Q${r2(cx - s * 0.14)} ${r2(cy - s * 0.14)} ${r2(cx)} ${r2(cy - s)} Z"/>`;
function burst(cx: number, cy: number, r: number, n: number): string {
  let h = "";
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2 + 0.2;
    h += line(cx + Math.cos(a) * r * 0.38, cy + Math.sin(a) * r * 0.38, cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    h += `<circle cx="${r2(cx + Math.cos(a) * (r + 2.2))}" cy="${r2(cy + Math.sin(a) * (r + 2.2))}" r="0.7" fill="${INK}" stroke="none"/>`;
  }
  return h;
}
const camera = (x: number, y: number) =>
  `<rect x="${r2(x)}" y="${r2(y + 4)}" width="28" height="19" rx="2"/><path d="M${r2(x + 6)} ${r2(y + 4)} L${r2(x + 8)} ${r2(y)} H${r2(x + 16)} L${r2(x + 18)} ${r2(y + 4)}"/><circle cx="${r2(x + 14)}" cy="${r2(y + 13.5)}" r="6"/><circle cx="${r2(x + 14)}" cy="${r2(y + 13.5)}" r="2.4"/><rect x="${r2(x + 22)}" y="${r2(y + 6.5)}" width="3" height="2"/>`;
const photo = (x: number, y: number, w: number, h: number) =>
  `<rect x="${r2(x)}" y="${r2(y)}" width="${r2(w)}" height="${r2(h)}"/><circle cx="${r2(x + w * 0.3)}" cy="${r2(y + h * 0.32)}" r="${r2(h * 0.12)}"/><path d="M${r2(x)} ${r2(y + h * 0.85)} L${r2(x + w * 0.4)} ${r2(y + h * 0.5)} L${r2(x + w * 0.62)} ${r2(y + h * 0.7)} L${r2(x + w * 0.78)} ${r2(y + h * 0.58)} L${r2(x + w)} ${r2(y + h * 0.82)}"/>`;
function branch(sx: number, sy: number, qx: number, qy: number, ex: number, ey: number, dir: number): string {
  // o ramură: tulpina curbă și frunze alternante, rare, ca să rămână ușoară la tipar
  let h = `<path d="M${r2(sx)} ${r2(sy)} Q${r2(qx)} ${r2(qy)} ${r2(ex)} ${r2(ey)}"/>`;
  for (let k = 1; k <= 5; k++) {
    const t = k / 5.6;
    const u = 1 - t;
    const px = u * u * sx + 2 * u * t * qx + t * t * ex;
    const py = u * u * sy + 2 * u * t * qy + t * t * ey;
    const tx = 2 * u * (qx - sx) + 2 * t * (ex - qx);
    const ty = 2 * u * (qy - sy) + 2 * t * (ey - qy);
    const side = k % 2 ? 1 : -1;
    const ang = (Math.atan2(ty, tx) * 180) / Math.PI + side * 38 * dir;
    const ox = px + Math.cos((ang * Math.PI) / 180) * 2.6;
    const oy = py + Math.sin((ang * Math.PI) / 180) * 2.6;
    h += `<ellipse cx="${r2(ox)}" cy="${r2(oy)}" rx="3.2" ry="1.3" transform="rotate(${r2(ang)} ${r2(ox)} ${r2(oy)})"/>`;
  }
  return h;
}
const note = (x: number, y: number) =>
  `<ellipse cx="${r2(x)}" cy="${r2(y)}" rx="3.2" ry="2.3" transform="rotate(-20 ${r2(x)} ${r2(y)})" fill="${INK}"/>${line(x + 2.9, y - 0.8, x + 2.9, y - 15)}`;

const DRAWINGS: Record<Motif, () => string> = {
  aparat: () => camera(46, 6),
  blit: () => camera(42, 8) + line(70, 12, 76, 6) + line(72, 15, 80, 13) + line(69, 9, 71, 2) + spark(82, 5, 3),
  rame: () =>
    `<g transform="rotate(-10 44 19)">${photo(34, 10, 20, 16)}</g><g transform="rotate(9 76 19)">${photo(66, 10, 20, 16)}</g><g fill="white">${photo(49, 7, 22, 18)}</g>`,
  album: () => `<path d="M60 9 Q48 5 36 8 V30 Q48 27 60 31 Q72 27 84 30 V8 Q72 5 60 9 Z"/>${line(60, 9, 60, 31)}${photo(40, 12, 15, 11)}${photo(65, 12, 15, 11)}`,
  inimi: () => heart(55, 19, 8.5) + heart(67, 16, 6) + heart(46, 6.5, 2, true) + heart(77, 29, 2, true),
  verighete: () => `<circle cx="54" cy="21" r="9"/><circle cx="66" cy="21" r="9"/><path d="M66 7 L69 10 L66 12.5 L63 10 Z"/>` + spark(77, 9, 2.6),
  lauri: () => branch(56, 30, 38, 30, 31, 8, 1) + branch(64, 30, 82, 30, 89, 8, -1) + heart(60, 29.5, 2, true),
  artificii: () => burst(30, 16, 12, 12) + burst(88, 13, 9.5, 10) + burst(60, 26, 5.5, 8) + spark(58, 6, 2.4) + spark(108, 27, 2) + spark(12, 29, 1.8),
  note: () =>
    note(30, 27) +
    `<path d="M32.9 12 Q37 14 36 19"/>` +
    note(54, 25) +
    note(66, 23) +
    line(56.9, 10, 68.9, 8) +
    line(56.9, 12.6, 68.9, 10.6) +
    note(90, 28) +
    `<path d="M92.9 13 Q97 15 96 20"/>` +
    `<path d="M10 32 Q22 28 34 32 T58 32 T82 32 T110 32" stroke-dasharray="1.5 2.5"/>`,
  pasi: () =>
    `<path d="M14 14 V9 H19 M27 9 H32 V14 M32 23 V28 H27 M19 28 H14 V23"/>${line(19, 18.5, 27, 18.5)}<path d="M38 18.5 H48 M45 15.5 L48 18.5 L45 21.5"/>${photo(52, 10, 18, 16)}<path d="M74 18.5 H84 M81 15.5 L84 18.5 L81 21.5"/><circle cx="97" cy="18.5" r="8.5"/><path d="M92.5 18.8 L95.8 22 L101.8 15.2"/>`,
  confetti: () => {
    let h = "";
    for (let k = 0; k < 16; k++) {
      const x = 8 + k * 6.8 + ((k * 37) % 5);
      const y = 6 + ((k * 53) % 24);
      const a = (k * 47) % 180;
      h +=
        k % 3 === 0
          ? `<rect x="${r2(x - 1.6)}" y="${r2(y - 0.8)}" width="3.2" height="1.6" transform="rotate(${String(a)} ${r2(x)} ${r2(y)})" fill="${INK}" stroke="none"/>`
          : k % 3 === 1
            ? `<circle cx="${r2(x)}" cy="${r2(y)}" r="1.1"/>`
            : `<path d="M${r2(x - 2)} ${r2(y)} q1 -1.6 2 0 t2 0"/>`;
    }
    return h + spark(60, 18, 5);
  },
  telefon: () =>
    `<rect x="30" y="3" width="17" height="30" rx="2.5"/>${line(36, 6, 41, 6)}<path d="M33.5 13 V10.5 H36 M41 10.5 H43.5 V13 M43.5 24 V26.5 H41 M36 26.5 H33.5 V24"/><path d="M52 18 H66" stroke-dasharray="2 2"/><path d="M63 15 L66 18 L63 21"/><rect x="71" y="6" width="22" height="22"/><rect x="74" y="9" width="5" height="5"/><rect x="85" y="9" width="5" height="5"/><rect x="74" y="20" width="5" height="5"/><path d="M85 21 H90 V25 M87 23 H86"/>`,
};

export function motifSvg(id: Motif, variant: CardVariant): string {
  let body = DRAWINGS[id]();
  if (!WIDE.has(id) && variant === "clasic") {
    body +=
      line(8, 18, 32, 18) +
      line(88, 18, 112, 18) +
      `<path d="M35 18 L37.5 15.5 L40 18 L37.5 20.5 Z M80 18 L82.5 15.5 L85 18 L82.5 20.5 Z" fill="${INK}" stroke="none"/>`;
  }
  if (variant === "amuzant" && id !== "confetti") {
    body = `<g transform="rotate(-6 60 18)">${body}</g>`;
    if (!WIDE.has(id)) {
      body += (
        [
          [12, 10],
          [22, 27],
          [30, 6],
          [92, 29],
          [100, 9],
          [110, 22],
        ] as const
      )
        .map(([x, y], k) => (k % 2 ? `<circle cx="${String(x)}" cy="${String(y)}" r="1.1" fill="${INK}" stroke="none"/>` : spark(x, y, 2.2)))
        .join("");
    }
  }
  const stroke = variant === "varstnici" ? 1.5 : 1;
  return `<svg class="cq-motiv" data-motiv="${id}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 36" fill="none" stroke="${INK}" stroke-width="${String(stroke)}" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
}

/**
 * Desenul unui colț (viewBox 0 0 10 10), al `k`-lea în ordinea stânga-sus, dreapta-sus, stânga-jos,
 * dreapta-jos; `sx`/`sy` oglindesc chenarul Clasic spre interior. Folosit și de pagina invitaților.
 */
export function cornerDrawing(variant: Exclude<CardVariant, "varstnici">, k: number, sx: 1 | -1, sy: 1 | -1): string {
  const g = `transform="translate(${sx < 0 ? "10" : "0"} ${sy < 0 ? "10" : "0"}) scale(${String(sx)} ${String(sy)})"`;
  return variant === "clasic"
    ? `<g ${g} fill="none" stroke="${INK}" stroke-width="0.45"><path d="M0.5 9.5 V0.5 H9.5"/><path d="M2.6 9.5 V2.6 H9.5"/><circle cx="2.6" cy="2.6" r="0.9" fill="${INK}" stroke="none"/></g>`
    : spark(5, 5, k % 3 === 0 ? 4.6 : 3.4) + `<circle cx="${k % 2 ? "9" : "1.4"}" cy="${k % 2 ? "1.6" : "9"}" r="0.75" fill="${INK}"/>`;
}

/** Colțurile, după variantă: chenar dublu fin (Clasic), scântei (Amuzant), nimic la „în vârstă” (lizibilitate). */
function corners(variant: CardVariant, cx: number, cy: number, w: number, h: number, small: boolean): string {
  if (variant === "varstnici") return "";
  const L = (variant === "clasic" ? 7 : 6) * (small ? 0.75 : 1);
  const o = small ? 2.4 : 3.2;
  const pos = [
    [cx + o, cy + o, 1, 1],
    [cx + w - o - L, cy + o, -1, 1],
    [cx + o, cy + h - o - L, 1, -1],
    [cx + w - o - L, cy + h - o - L, -1, -1],
  ] as const;
  return pos
    .map(([x, y, sx, sy], k) => {
      return `<svg class="cq-colt" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10" style="left:${r2(x)}mm;top:${r2(y)}mm;width:${r2(L)}mm;height:${r2(L)}mm">${cornerDrawing(variant, k, sx, sy)}</svg>`;
    })
    .join("");
}

/** Conținutul cartonașului, de sus în jos. Pe 7×9 cm totul e mai compact, dar codul rămâne de 40 mm. */
function cardHtml(o: SheetOptions, w: number): string {
  const d = o.design;
  const big = d.variant === "varstnici";
  const small = o.format === "7x9";
  const qr = small ? 40 : big ? Math.min(54, w - 40) : Math.min(50, w - 44);
  const name = escapeHtml(d.name.trim() || " ");
  const date = escapeHtml(d.date.trim());
  const long = d.name.trim().length > 22;
  const nameSize = small ? (long ? 12 : big ? 14 : 16) : long ? (big ? 20 : 24) : big ? 24 : 30;
  const gap = small ? 3 : 5;
  const stamp = STAMPS[d.variant];
  const middle = big
    ? `<div class="cq-pasiMari" style="margin-top:${String(gap)}mm">
         <div><span>1</span>Deschide camera telefonului.</div>
         <div><span>2</span>Îndreaptă-l spre pătrățel.</div>
         <div><span>3</span>Apasă pe link și alege pozele.</div>
       </div>`
    : `<p class="cq-text" style="margin-top:${String(gap)}mm">${escapeHtml(d.text.trim())}</p>
       ${small ? "" : `<p class="cq-indicatii" style="margin-top:2.5mm">Deschide camera → îndreaptă spre cod → apasă pe link</p>`}`;
  return `
    ${stamp === undefined ? "" : `<div class="cq-stampila">${stamp}</div>`}
    ${date ? `<div class="cq-data">${date.toUpperCase()}</div>` : ""}
    <div class="cq-nume" style="font-size:${String(nameSize)}pt">${name}</div>
    <div class="cq-zonaQr" style="width:${String(qr)}mm;height:${String(qr)}mm;margin-top:${String(gap)}mm">${o.qrSvg}</div>
    ${middle}
    <div class="cq-spatiu">${motifSvg(chooseMotif(d), d.variant)}</div>
    <div class="cq-subsol"><div class="cq-web">${SYMBOL}<span>${escapeHtml(o.domain)}</span></div>${small ? "" : `<div class="cq-fara">FĂRĂ APLICAȚIE · FĂRĂ CONT</div>`}</div>`;
}

export interface Sheet {
  /** Mărimea paginii PDF, în mm. */
  page: readonly [number, number];
  /** Conținutul elementului `.cq-foaie` (care primește clasa de format și mărimea paginii). */
  html: string;
}

/**
 * Pagina: „acasă” — cartonașul centrat pe A4, cu semne de tăiere; „tipografie” — exact cartonașul,
 * plus 3 mm de margine de tăiere (bleed) pe fiecare latură.
 */
export function sheet(o: SheetOptions): Sheet {
  const [w, h] = FORMATS[o.format];
  const print = o.mode === "tipografie";
  const small = o.format === "7x9";
  const [pw, ph] = print ? [w + 2 * BLEED, h + 2 * BLEED] : A4;
  const x = print ? 0 : (pw - w) / 2;
  const y = print ? 0 : (ph - h) / 2;
  const [bx, by, bw, bh] = print ? [0, 0, pw, ph] : [x, y, w, h];
  const cx = x + (print ? BLEED : 0);
  const cy = y + (print ? BLEED : 0);
  const safe = small ? 5 : 7; // mm de la marginea de tăiere până la text
  let marks = "";
  if (!print) {
    // semne de tăiere în colțuri, la 3 mm de cartonaș
    const L = 6;
    const off = 3;
    const g = 0.25;
    for (const [px, sx] of [
      [x, -1],
      [x + w, 1],
    ] as const) {
      for (const [py, sy] of [
        [y, -1],
        [y + h, 1],
      ] as const) {
        marks += `<div class="cq-taiere" style="left:${r2(sx < 0 ? px - off - L : px + off)}mm;top:${r2(py - g / 2)}mm;width:${String(L)}mm;height:${String(g)}mm"></div>`;
        marks += `<div class="cq-taiere" style="left:${r2(px - g / 2)}mm;top:${r2(sy < 0 ? py - off - L : py + off)}mm;width:${String(g)}mm;height:${String(L)}mm"></div>`;
      }
    }
  }
  const html = `
    <div class="cq-cartonas cq-${o.background}" style="left:${r2(bx)}mm;top:${r2(by)}mm;width:${r2(bw)}mm;height:${r2(bh)}mm"></div>
    ${corners(o.design.variant, cx, cy, w, h, small)}
    <div class="cq-continut" style="left:${r2(cx + safe)}mm;top:${r2(cy + safe)}mm;width:${r2(w - 2 * safe)}mm;height:${r2(h - 2 * safe)}mm">${cardHtml(o, w)}</div>
    ${marks}`;
  return { page: [pw, ph], html };
}

/** Numele fișierului PDF: `cartonas-qr_<eveniment>_<format>_<a4|tipografie>.pdf`. */
export function pdfFileName(name: string, format: CardFormat, mode: CardMode): string {
  const slug =
    (name.trim() || "eveniment")
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "eveniment";
  return `cartonas-qr_${slug}_${format}_${mode === "tipografie" ? "tipografie" : "a4"}.pdf`;
}
