import "server-only";
import type { CardBackground, CardDesign, CardFormat } from "../card/layout";
import { serverSupabase } from "../supabase/server";
import { requireAdmin } from "./guard";
import { qrSvg, uploadUrlForAdmin } from "./qr";

export interface PrintOrderRow {
  id: string;
  eventId: string | null;
  eventName: string | null;
  organizerEmail: string | null;
  status: "paid" | "shipped" | "refund_due";
  format: CardFormat;
  background: CardBackground;
  design: CardDesign | null;
  quantity: number;
  includedQuantity: number;
  amountMinor: number;
  paidAt: string | null;
  shippedAt: string | null;
  tracking: string | null;
  shipping: string[];
  phone: string | null;
  notes: string | null;
  refundedMinor: number;
  disputed: boolean;
  /** Codul QR al evenimentului, doar pentru comenzile de tipărit (eveniment existent). */
  qrSvg: string | null;
}

function design(value: unknown): CardDesign | null {
  if (value === null || typeof value !== "object") return null;
  const d = value as Record<string, unknown>;
  const variant = d.variant;
  if (variant !== "clasic" && variant !== "amuzant" && variant !== "varstnici") return null;
  const str = (v: unknown) => (typeof v === "string" ? v : "");
  return { variant, name: str(d.name), date: str(d.date), text: str(d.text) };
}

/**
 * Comenzile Krafted plătite (006), cele mai noi întâi: de tipărit, expediate și de rambursat.
 * Citirea directă e permisă doar administratorilor (RLS). Pentru cele de tipărit, codul QR se
 * generează aici, ca PDF-ul de tipar să se facă în browser din designul salvat.
 */
export async function listPrintOrders(): Promise<PrintOrderRow[]> {
  const supabase = await requireAdmin();
  const { data, error } = await supabase
    .from("print_orders")
    .select(
      "id, event_id, event_name, organizer_email, status, card_format, background, design, quantity, included_quantity, amount_minor, paid_at, shipped_at, tracking, ship_name, ship_phone, ship_address, ship_city, ship_county, ship_postal_code, ship_notes, refunded_minor, disputed_at",
    )
    .in("status", ["paid", "shipped", "refund_due"])
    .order("paid_at", { ascending: false })
    .limit(300);
  if (error) throw new Error(error.message);
  return Promise.all(
    data.map(async (o) => {
      let svg: string | null = null;
      if (o.status === "paid" && o.event_id !== null) {
        try {
          svg = await qrSvg(await uploadUrlForAdmin(o.event_id));
        } catch {
          svg = null;
        }
      }
      return {
        id: o.id,
        eventId: o.event_id,
        eventName: o.event_name,
        organizerEmail: o.organizer_email,
        status: o.status as PrintOrderRow["status"],
        format: o.card_format === "7x9" ? "7x9" : "a6",
        background: o.background === "crem" ? "crem" : "alb",
        design: design(o.design),
        quantity: o.quantity,
        includedQuantity: o.included_quantity,
        amountMinor: o.amount_minor,
        paidAt: o.paid_at,
        shippedAt: o.shipped_at,
        tracking: o.tracking,
        shipping: [o.ship_name, o.ship_address, o.ship_city, o.ship_county, o.ship_postal_code].filter((v): v is string => v !== null && v !== ""),
        phone: o.ship_phone,
        notes: o.ship_notes,
        refundedMinor: o.refunded_minor,
        disputed: o.disputed_at !== null,
        qrSvg: svg,
      } satisfies PrintOrderRow;
    }),
  );
}

/**
 * Câte comenzi Krafted plătite așteaptă tipărirea, pentru fila din bara de administrare. Bara apare
 * pe toate paginile de administrare: o eroare (de exemplu baza fără tabelul comenzilor) nu o strică,
 * fila apare doar fără număr.
 */
export async function countPrintOrdersToPrint(): Promise<number | null> {
  const { count, error } = await (await serverSupabase()).from("print_orders").select("id", { count: "exact", head: true }).eq("status", "paid");
  return error ? null : count;
}
