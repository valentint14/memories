/**
 * PDF-ul cartonașului, făcut în browser (006): pagina din previzualizare se desenează pe o pânză la
 * 300 dpi — fiecare cutie și fiecare literă unde le pune browserul — iar imaginea (JPEG) intră într-un
 * PDF de o pagină cu mărimea exactă a foii, în milimetri. Nimic nu pleacă din browser.
 * Doar în client: folosește DOM-ul, pânza și fonturile încărcate de pagină.
 */

const DPI = 300;

/** Ilustrația ocupă spațiul liber dintre text și subsol: maximum 20 mm, ascunsă dacă locul e prea mic. */
export function fitMotif(root: HTMLElement): void {
  const space = root.querySelector<HTMLElement>(".cq-spatiu");
  const motif = space?.querySelector<SVGElement>(".cq-motiv");
  if (!space || !motif) return;
  const mm = 96 / 25.4;
  const r = space.getBoundingClientRect();
  // Previzualizarea poate fi scalată (transform): măsurăm în unitățile foii, nu ale ecranului.
  const scale = root.getBoundingClientRect().width / root.offsetWidth || 1;
  const hAvail = r.height / scale / mm - 3;
  const wAvail = r.width / scale / mm;
  if (hAvail < 8) {
    motif.style.display = "none";
    return;
  }
  const h = Math.min(root.classList.contains("cq-mic") ? 12 : 20, hAvail);
  const w = Math.min(wAvail, (h * 120) / 36);
  const hr = (w * 36) / 120;
  motif.style.display = "block";
  motif.style.width = `${String(w)}mm`;
  motif.style.height = `${String(hr)}mm`;
  motif.style.left = `${String((wAvail - w) / 2)}mm`;
  motif.style.top = `${String((r.height / scale / mm - hr) / 2)}mm`;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      resolve(img);
    };
    img.onerror = () => {
      reject(new Error("imagine"));
    };
    img.src = src;
  });
}

async function svgImage(svg: SVGSVGElement, w: number, h: number): Promise<HTMLImageElement> {
  const copy = svg.cloneNode(true) as SVGSVGElement;
  copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  copy.removeAttribute("style"); // mărimea de pe ecran (în mm) ar înlocui width/height de mai jos
  copy.setAttribute("width", String(Math.max(1, Math.round(w))));
  copy.setAttribute("height", String(Math.max(1, Math.round(h))));
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)], { type: "image/svg+xml" }));
  try {
    return await loadImage(url);
  } finally {
    URL.revokeObjectURL(url);
  }
}

const transparent = (c: string) => !c || c === "transparent" || /rgba\(.*,\s*0\)$/.test(c);

/** Familia, mărimea și grosimea textului unui element, pentru pânză. */
function canvasFont(cs: CSSStyleDeclaration): string {
  return `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.getPropertyValue("font-family")}`;
}

/**
 * Desenează foaia (elementul `.cq-foaie`, nescalat) pe o pânză. Elementul trebuie să fie în pagină,
 * cu mărimea reală (mm la 96 px/inch).
 */
async function drawSheet(sheet: HTMLElement): Promise<HTMLCanvasElement> {
  // Fonturile folosite în foaie (Plex Mono nu se preîncarcă în aplicație).
  const fonts = new Set<string>();
  const walkerFonts = document.createTreeWalker(sheet, NodeFilter.SHOW_TEXT);
  for (let n = walkerFonts.nextNode(); n; n = walkerFonts.nextNode()) {
    if (n.parentElement && n.textContent?.trim()) fonts.add(canvasFont(getComputedStyle(n.parentElement)));
  }
  // Un font de rezervă local (de ex. „Times New Roman” în fallback-ul next/font) poate lipsi: nu e o eroare.
  await Promise.all([...fonts].map((f) => document.fonts.load(f, "ăâîșțĂÂÎȘȚ").catch(() => [])));
  await document.fonts.ready;

  sheet.classList.add("cq-masurare");
  try {
    const o = sheet.getBoundingClientRect();
    const k = DPI / 96;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(o.width * k);
    canvas.height = Math.round(o.height * k);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("pânza");
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.scale(k, k);
    const rel = (r: DOMRect) => ({ x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height });

    // ștampila (varianta „Amuzant”) e rotită: se desenează în jurul centrului ei
    const stamp = sheet.querySelector(".cq-stampila");
    const rotate = (el: Element): (() => void) => {
      if (!stamp?.contains(el)) return () => undefined;
      const r = rel(stamp.getBoundingClientRect());
      const a = (-3 * Math.PI) / 180; // la fel ca rotate(-3deg) din .cq-stampila
      ctx.save();
      ctx.translate(r.x + r.w / 2, r.y + r.h / 2);
      ctx.rotate(a);
      ctx.translate(-(r.x + r.w / 2), -(r.y + r.h / 2));
      return () => {
        ctx.restore();
      };
    };

    // 1. cutiile: fundaluri, chenare, semnele de tăiere, desenele SVG (codul QR, simbolul, ilustrația)
    for (const el of sheet.querySelectorAll("*")) {
      const tag = el.tagName.toLowerCase();
      if (el.closest("svg") && tag !== "svg") continue;
      const r = rel(el.getBoundingClientRect());
      if (!r.w || !r.h) continue;
      const cs = getComputedStyle(el);
      if (cs.display === "none") continue;
      const done = rotate(el);
      if (tag === "svg") {
        ctx.drawImage(await svgImage(el as SVGSVGElement, r.w * k, r.h * k), r.x, r.y, r.w, r.h);
      } else {
        if (!transparent(cs.backgroundColor)) {
          ctx.fillStyle = cs.backgroundColor;
          ctx.fillRect(r.x, r.y, r.w, r.h);
        }
        const b = parseFloat(cs.borderTopWidth);
        if (b > 0 && cs.borderTopStyle !== "none") {
          ctx.strokeStyle = cs.borderTopColor;
          ctx.lineWidth = b;
          ctx.strokeRect(r.x + b / 2, r.y + b / 2, r.w - b, r.h - b);
        }
      }
      done();
    }

    // 2. textul: fiecare literă la poziția ei din previzualizare
    const walker = document.createTreeWalker(sheet, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const parent = n.parentElement;
      const text = n.textContent ?? "";
      if (!parent || parent.closest("svg") || !text.trim()) continue;
      const cs = getComputedStyle(parent);
      ctx.font = canvasFont(cs);
      ctx.fillStyle = cs.color;
      ctx.textBaseline = "alphabetic";
      const ascent = ctx.measureText("Hg").fontBoundingBoxAscent;
      const done = rotate(parent);
      for (let i = 0; i < text.length; i++) {
        const c = text.charAt(i);
        if (/\s/.test(c)) continue;
        range.setStart(n, i);
        range.setEnd(n, i + 1);
        const rr = range.getClientRects()[0];
        if (!rr) continue;
        const r = rel(rr);
        ctx.fillText(c, r.x, r.y + (Number.isFinite(ascent) ? ascent : r.h * 0.8));
      }
      done();
    }
    return canvas;
  } finally {
    sheet.classList.remove("cq-masurare");
  }
}

/** PDF minim: o pagină de mărimea foii, cu imaginea JPEG pe toată suprafața. */
export function pdfFromJpeg(jpeg: Uint8Array, wPx: number, hPx: number, wMm: number, hMm: number): Blob {
  const pt = (mm: number) => ((mm * 72) / 25.4).toFixed(3);
  const W = pt(wMm);
  const H = pt(hMm);
  const enc = new TextEncoder();
  const content = `q ${W} 0 0 ${H} 0 0 cm /Im0 Do Q`;
  const objects: (string | null)[] = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`,
    null, // imaginea
    `<< /Length ${String(content.length)} >>\nstream\n${content}\nendstream`,
    "<< /Title (Cartonas cu cod QR - Memories) /Producer (Memories) >>",
  ];
  const parts: Uint8Array[] = [enc.encode("%PDF-1.4\n%âãÏÓ\n")];
  let length = parts[0]?.length ?? 0;
  const offsets: number[] = [];
  objects.forEach((obj, i) => {
    offsets.push(length);
    const chunks =
      obj === null
        ? [
            enc.encode(
              `${String(i + 1)} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${String(wPx)} /Height ${String(hPx)} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${String(jpeg.length)} >>\nstream\n`,
            ),
            jpeg,
            enc.encode("\nendstream\nendobj\n"),
          ]
        : [enc.encode(`${String(i + 1)} 0 obj\n${obj}\nendobj\n`)];
    for (const c of chunks) {
      parts.push(c);
      length += c.length;
    }
  });
  const xref = `xref\n0 ${String(objects.length + 1)}\n0000000000 65535 f \n` + offsets.map((p) => `${String(p).padStart(10, "0")} 00000 n \n`).join("");
  parts.push(enc.encode(`${xref}trailer\n<< /Size ${String(objects.length + 1)} /Root 1 0 R /Info 6 0 R >>\nstartxref\n${String(length)}\n%%EOF\n`));
  return new Blob(parts as BlobPart[], { type: "application/pdf" });
}

/**
 * Face PDF-ul unei foi: o așază în pagină, nescalată și în afara ecranului (previzualizarea poate fi
 * micșorată), o desenează și o scoate. Mărimea paginii vine din formatul ales, nu din ecran.
 */
export async function sheetPdf(html: string, className: string, page: readonly [number, number]): Promise<Blob> {
  const sheet = document.createElement("div");
  sheet.className = className;
  sheet.setAttribute("aria-hidden", "true");
  Object.assign(sheet.style, { position: "fixed", left: "-20000px", top: "0", width: `${String(page[0])}mm`, height: `${String(page[1])}mm` });
  sheet.innerHTML = html;
  document.body.appendChild(sheet);
  let canvas: HTMLCanvasElement;
  try {
    await document.fonts.ready;
    fitMotif(sheet);
    canvas = await drawSheet(sheet);
  } finally {
    sheet.remove();
  }
  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, "image/jpeg", 0.95);
  });
  if (!blob) throw new Error("jpeg");
  return pdfFromJpeg(new Uint8Array(await blob.arrayBuffer()), canvas.width, canvas.height, page[0], page[1]);
}

/** Pornește descărcarea unui fișier făcut în browser. */
export function downloadBlob(blob: Blob, name: string): void {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => {
    URL.revokeObjectURL(a.href);
  }, 60_000);
}
