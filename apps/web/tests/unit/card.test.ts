import { describe, expect, it } from "vitest";
import { chooseMotif, escapeHtml, pdfFileName, sheet, type CardDesign } from "../../lib/card/layout";
import { includedCards, printQuote } from "../../lib/card/pricing";

// Cartonașul cu cod QR și prețul comenzii Krafted (006).
const QR = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><path d="M0 0h1v1H0z"/></svg>';
const DESIGN: CardDesign = { variant: "clasic", name: "Nunta Anei", date: "12.06.2027", text: "Scanează. Alege. Gata." };

describe("prețul comenzii (aceleași reguli ca print_order_amount)", () => {
  it("cartonașe incluse: 50 / 75 / 100 după pachetul de 1 / 3 / 6 luni", () => {
    expect([1, 3, 6, 12].map(includedCards)).toEqual([50, 75, 100, 100]);
  });

  it("30 lei + 1 leu pe cartonaș în plus + 0,50 lei pe fiecare cartonaș crem", () => {
    expect(printQuote(75, 3, false).amountMinor).toBe(3000);
    expect(printQuote(40, 1, false).amountMinor).toBe(3000);
    expect(printQuote(120, 6, false)).toMatchObject({ extraQuantity: 20, extraMinor: 2000, amountMinor: 5000 });
    expect(printQuote(50, 1, true)).toMatchObject({ creamMinor: 2500, amountMinor: 5500 });
    expect(printQuote(80, 3, true)).toMatchObject({ extraMinor: 500, creamMinor: 4000, amountMinor: 7500 });
  });
});

describe("așezarea cartonașului", () => {
  it("A6 și 7×9 cm, acasă pe A4 sau la tipografie cu 3 mm bleed", () => {
    const base = { design: DESIGN, background: "alb", qrSvg: QR, domain: "memories.avify.ro" } as const;
    expect(sheet({ ...base, format: "a6", mode: "acasa" }).page).toEqual([210, 297]);
    expect(sheet({ ...base, format: "a6", mode: "tipografie" }).page).toEqual([111, 154]);
    expect(sheet({ ...base, format: "7x9", mode: "tipografie" }).page).toEqual([76, 96]);
  });

  it("codul QR are cel puțin 40 mm, iar pe 7×9 subsolul e compact", () => {
    const small = sheet({ design: DESIGN, format: "7x9", mode: "tipografie", background: "crem", qrSvg: QR, domain: "memories.avify.ro" }).html;
    expect(small).toContain("width:40mm;height:40mm");
    expect(small).toContain("cq-crem");
    expect(small).not.toContain("FĂRĂ APLICAȚIE");
    expect(small).toContain("memories.avify.ro");
  });

  it("escapează textele introduse", () => {
    const html = sheet({
      design: { ...DESIGN, name: '<img src=x onerror="alert(1)">', text: "<script>x</script>" },
      format: "a6",
      mode: "acasa",
      background: "alb",
      qrSvg: QR,
      domain: "memories.avify.ro",
    }).html;
    expect(html).not.toContain("<img");
    expect(html).not.toContain("<script>");
    expect(escapeHtml(`"'&`)).toBe("&#34;&#39;&#38;");
  });

  it("ilustrația după text și variantă", () => {
    expect(chooseMotif({ ...DESIGN, text: "Scanează și adaugă pozele de la miezul nopții." })).toBe("artificii");
    expect(chooseMotif({ ...DESIGN, text: "Dansăm toată noaptea" })).toBe("note");
    expect(chooseMotif({ ...DESIGN, text: "Ceva" })).toBe("lauri");
    expect(chooseMotif({ ...DESIGN, variant: "amuzant", text: "Ceva" })).toBe("confetti");
    expect(chooseMotif({ ...DESIGN, variant: "varstnici" })).toBe("telefon");
  });

  it("numele fișierului", () => {
    expect(pdfFileName("Nunta Anei & Mihai", "7x9", "tipografie")).toBe("cartonas-qr_nunta-anei-mihai_7x9_tipografie.pdf");
    expect(pdfFileName("", "a6", "acasa")).toBe("cartonas-qr_eveniment_a6_a4.pdf");
  });
});
