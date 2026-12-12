/**
 * Prețul cartonașelor tipărite de Krafted by AVIFY (006). Aceleași reguli ca în baza de date
 * (`print_included_cards`, `print_order_amount`), care rămâne autoritatea: suma afișată aici e
 * trimisă ca sumă așteptată și verificată acolo (PRICE_CHANGED).
 */

/** Transportul și împachetatul, în bani. */
export const PRINT_SHIPPING_MINOR = 3000;
/** Fiecare cartonaș peste cele incluse. */
export const PRINT_EXTRA_CARD_MINOR = 100;
/** Fundalul crem, pe fiecare cartonaș (și pe cele incluse). */
export const PRINT_CREAM_CARD_MINOR = 50;
export const PRINT_MIN_QUANTITY = 1;
export const PRINT_MAX_QUANTITY = 500;

/** Cartonașe incluse: 50 la pachetul de o lună, 75 la 3 luni, 100 la 6 luni (și peste). */
export function includedCards(retentionMonths: number): number {
  if (retentionMonths <= 1) return 50;
  if (retentionMonths <= 3) return 75;
  return 100;
}

export interface PrintQuote {
  includedQuantity: number;
  extraQuantity: number;
  shippingMinor: number;
  extraMinor: number;
  creamMinor: number;
  amountMinor: number;
}

export function printQuote(quantity: number, retentionMonths: number, cream: boolean): PrintQuote {
  const includedQuantity = includedCards(retentionMonths);
  const extraQuantity = Math.max(quantity - includedQuantity, 0);
  const extraMinor = extraQuantity * PRINT_EXTRA_CARD_MINOR;
  const creamMinor = cream ? quantity * PRINT_CREAM_CARD_MINOR : 0;
  return {
    includedQuantity,
    extraQuantity,
    shippingMinor: PRINT_SHIPPING_MINOR,
    extraMinor,
    creamMinor,
    amountMinor: PRINT_SHIPPING_MINOR + extraMinor + creamMinor,
  };
}
