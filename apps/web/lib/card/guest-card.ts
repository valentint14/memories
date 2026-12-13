/**
 * Cartonașul din capul paginii invitaților (006: FR-020–FR-023): aceeași variantă, același nume, dată,
 * text și ilustrație ca pe cartonașul tipărit, desenate ca SVG de server. Ilustrația și colțurile
 * primesc aici marcajele animației (`guest-card.css`): liniile se trasează (`pathLength="1"`), punctele
 * pline apar, liniile punctate se arată treptat. Funcții pure, fără DOM.
 */
import { chooseMotif, cornerDrawing, motifSvg, type CardBackground, type CardDesign, type Motif } from "./layout";

export interface GuestCardDesign {
  design: CardDesign;
  background: CardBackground;
}

/** Pentru un eveniment fără design salvat: varianta Clasic, cu numele și data evenimentului. */
export function defaultGuestDesign(name: string, date: string): GuestCardDesign {
  return { design: { variant: "clasic", name, date, text: "" }, background: "alb" };
}

/** Ilustrația paginii: cea a cartonașului; fără text, aparatul foto. */
export function guestMotif(design: CardDesign): Motif {
  if (design.variant !== "varstnici" && design.text.trim() === "") return "aparat";
  return chooseMotif(design);
}

/**
 * Marchează elementele unui SVG pentru animație: fiecare formă primește ordinea ei (`--i`) și unul
 * dintre rolurile `gc-draw` (linie trasată), `gc-pop` (formă plină) sau `gc-fade` (linie punctată).
 */
export function animateSvg(svg: string): string {
  let k = 0;
  return svg.replace(/<(path|line|circle|ellipse|rect)\b([^>]*?)(\/?)>/g, (_match, tag: string, attrs: string, close: string) => {
    const filled = /fill="#1b1a17"/.test(attrs) || /fill="white"/.test(attrs);
    const role = /stroke-dasharray=/.test(attrs) ? "gc-fade" : filled ? "gc-pop" : "gc-draw";
    const extra = role === "gc-draw" ? ` pathLength="1"` : "";
    const order = k++ % 16;
    return `<${tag}${attrs} class="${role}"${extra} style="--i:${String(order)}"${close}>`;
  });
}

/** Ilustrația animată a paginii, fără poziționarea absolută din cartonașul tipărit. */
export function guestMotifSvg(design: CardDesign): string {
  return animateSvg(motifSvg(guestMotif(design), design.variant).replace('class="cq-motiv"', 'class="gc-motiv" aria-hidden="true" focusable="false"'));
}

const CORNER_SIGNS = [
  [1, 1],
  [-1, 1],
  [1, -1],
  [-1, -1],
] as const;

/** Cele patru colțuri ale cartonașului (Clasic, Amuzant); varianta pentru vârstnici nu are. */
export function guestCorners(design: CardDesign): string[] {
  const variant = design.variant;
  if (variant === "varstnici") return [];
  return CORNER_SIGNS.map(
    ([sx, sy], k) =>
      `<svg viewBox="0 0 10 10" aria-hidden="true" focusable="false">${animateSvg(cornerDrawing(variant, k, sx, sy))}</svg>`,
  );
}

/** Confetti-ul variantei Amuzant: aceleași bucăți la fiecare afișare (fără aleator pe server). */
export function confettiPieces(count = 18): { left: number; delay: number; fall: number; turn: number; accent: boolean }[] {
  return Array.from({ length: count }, (_, k) => ({
    left: 4 + ((k * 53) % 92),
    delay: 0.8 + ((k * 37) % 50) / 100,
    fall: 260 + ((k * 71) % 180),
    turn: ((k * 97) % 900) - 450,
    accent: k % 3 === 0,
  }));
}
