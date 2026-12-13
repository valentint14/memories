import { describe, expect, it } from "vitest";
import { animateSvg, confettiPieces, defaultGuestDesign, guestCorners, guestMotif, guestMotifSvg } from "@/lib/card/guest-card";
import type { CardDesign } from "@/lib/card/layout";
import { cardDesignSchema } from "@/lib/validation/card";

// Cartonașul din capul paginii invitaților (006/FR-020–FR-023).
const DESIGN: CardDesign = { variant: "clasic", name: "Nunta Anei", date: "12.06.2027", text: "Ce s-a întâmplat la nuntă rămâne… în galeria noastră." };

describe("defaultGuestDesign", () => {
  it("fără design salvat: Clasic, numele și data evenimentului, hârtie albă, fără text", () => {
    expect(defaultGuestDesign("Botezul lui Matei", "3 mai 2027")).toEqual({
      design: { variant: "clasic", name: "Botezul lui Matei", date: "3 mai 2027", text: "" },
      background: "alb",
    });
  });
});

describe("guestMotif", () => {
  it("fără text, ilustrația e aparatul foto", () => {
    expect(guestMotif({ ...DESIGN, text: "  " })).toBe("aparat");
    expect(guestMotif({ ...DESIGN, variant: "amuzant", text: "" })).toBe("aparat");
  });
});

describe("animateSvg", () => {
  it("liniile se trasează, formele pline apar, liniile punctate se arată treptat", () => {
    const svg = animateSvg(
      '<svg><path d="M0 0 L5 5" stroke="#1b1a17"/><circle cx="1" cy="1" r="1" fill="#1b1a17"/><line x1="0" y1="0" x2="1" y2="1" stroke-dasharray="1 1"/></svg>',
    );
    expect(svg).toContain('<path d="M0 0 L5 5" stroke="#1b1a17" class="gc-draw" pathLength="1" style="--i:0"/>');
    expect(svg).toContain('class="gc-pop" style="--i:1"');
    expect(svg).toContain('stroke-dasharray="1 1" class="gc-fade" style="--i:2"');
  });

  it("fiecare formă din ilustrații și colțuri are un singur atribut class", () => {
    for (const variant of ["clasic", "amuzant", "varstnici"] as const) {
      const all = [guestMotifSvg({ ...DESIGN, variant }), ...guestCorners({ ...DESIGN, variant })].join("");
      for (const tag of all.match(/<(path|line|circle|ellipse|rect)\b[^>]*>/g) ?? []) {
        expect(tag.match(/\sclass=/g), tag).toHaveLength(1);
      }
    }
  });
});

describe("guestMotifSvg", () => {
  it("e decor: ascuns cititoarelor de ecran, fără poziționarea cartonașului tipărit", () => {
    const svg = guestMotifSvg(DESIGN);
    expect(svg).toContain('class="gc-motiv" aria-hidden="true" focusable="false"');
    expect(svg).not.toContain("cq-motiv");
  });
});

describe("guestCorners", () => {
  it("patru colțuri pentru Clasic și Amuzant, niciunul pentru vârstnici", () => {
    expect(guestCorners(DESIGN)).toHaveLength(4);
    expect(guestCorners({ ...DESIGN, variant: "amuzant" })).toHaveLength(4);
    expect(guestCorners({ ...DESIGN, variant: "varstnici" })).toEqual([]);
  });
});

describe("confettiPieces", () => {
  it("aceleași bucăți la fiecare afișare, toate în lățimea cartonașului", () => {
    expect(confettiPieces()).toEqual(confettiPieces());
    for (const p of confettiPieces()) {
      expect(p.left).toBeGreaterThanOrEqual(0);
      expect(p.left).toBeLessThanOrEqual(100);
      expect(p.delay).toBeLessThan(2);
    }
  });
});

describe("cardDesignSchema", () => {
  it("acceptă designul salvat și refuză un nume gol sau o variantă necunoscută", () => {
    expect(cardDesignSchema.safeParse(DESIGN).success).toBe(true);
    expect(cardDesignSchema.safeParse({ ...DESIGN, name: "  " }).success).toBe(false);
    expect(cardDesignSchema.safeParse({ ...DESIGN, variant: "altceva" }).success).toBe(false);
  });
});
