"use server";

import type { ErrorCode } from "@memories/shared";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "../admin/guard";
import { DATE_MAX, NAME_MAX, TEXT_MAX } from "../card/layout";
import { PRINT_MAX_QUANTITY, PRINT_MIN_QUANTITY } from "../card/pricing";
import { serverEnv } from "../server-env";
import { createPrintCheckoutSession, expireCheckoutSession } from "../stripe/checkout";
import { stripe } from "../stripe/client";
import { adminSupabase } from "../supabase/admin";
import { cardDesignSchema } from "../validation/card";
import { serverSupabase } from "../supabase/server";
import { ActionError, runAction, throwIfDbError, type ActionResult } from "./result";
import type { FormState } from "./self-service";

const orderSchema = z.object({
  eventId: z.uuid(),
  format: z.enum(["a6", "7x9"]),
  background: z.enum(["alb", "crem"]),
  quantity: z.coerce.number().int().min(PRINT_MIN_QUANTITY).max(PRINT_MAX_QUANTITY),
  expectedAmountMinor: z.coerce.number().int().positive(),
  variant: z.enum(["clasic", "amuzant", "varstnici"]),
  cardName: z.string().trim().min(1).max(NAME_MAX),
  cardDate: z.string().trim().max(DATE_MAX),
  cardText: z.string().trim().max(TEXT_MAX),
  shipName: z.string().trim().min(3, "validation.required").max(80),
  shipPhone: z
    .string()
    .trim()
    .transform((v) => v.replace(/[\s.()-]/g, ""))
    .pipe(z.string().regex(/^(\+?40|0)7[0-9]{8}$/, "validation.phone")),
  shipAddress: z.string().trim().min(5, "validation.required").max(200),
  shipCity: z.string().trim().min(2, "validation.required").max(60),
  shipCounty: z.string().trim().min(2, "validation.required").max(40),
  shipPostalCode: z.string().trim().regex(/^[0-9]{6}$/, "validation.postalCode"),
  shipNotes: z.string().trim().max(200).optional(),
  // Produs personalizat: fără drept de retragere (OUG 34/2014, art. 16 lit. c). Fără bifă, plata nu pornește.
  personalizedAck: z.literal("on"),
});

const FORMAT_LABEL = { a6: "A6", "7x9": "7×9 cm" } as const;

/**
 * Pornește comanda Krafted (006): suma o calculează baza de date (`prepare_print_order`), apoi se
 * creează sesiunea Stripe Checkout și organizatorul e trimis acolo. Formular nativ (CSP `form-action`).
 */
export async function startPrintOrderForm(_prev: FormState, formData: FormData): Promise<FormState> {
  let checkoutUrl = "";
  const result = await runAction(orderSchema, Object.fromEntries(formData), async (input) => {
    const supabase = await serverSupabase();
    const { data, error } = await supabase.rpc("prepare_print_order", {
      p_event_id: input.eventId,
      p_format: input.format,
      p_background: input.background,
      p_quantity: input.quantity,
      p_design: { variant: input.variant, name: input.cardName, date: input.cardDate, text: input.cardText },
      p_shipping: {
        name: input.shipName,
        phone: input.shipPhone,
        address: input.shipAddress,
        city: input.shipCity,
        county: input.shipCounty,
        postalCode: input.shipPostalCode,
        notes: input.shipNotes ?? "",
      },
      p_expected_amount_minor: input.expectedAmountMinor,
      p_personalized_ack: true,
    });
    if (error?.message === "PRICE_CHANGED") revalidatePath(`/events/${input.eventId}/cartonas`);
    throwIfDbError(error);
    const prepared = data?.[0];
    if (!prepared) throw new ActionError("INTERNAL");
    // Tipurile generate pentru `returns table` nu marchează coloanele nule.
    const replacedSessionId = prepared.replaced_session_id as string | null;

    const admin = adminSupabase();
    const client = stripe();
    try {
      if (replacedSessionId !== null) await expireCheckoutSession(client, replacedSessionId);
      const { data: order, error: readError } = await admin
        .from("print_orders")
        .select("event_name, organizer_email, quantity, card_format, amount_minor, expires_at")
        .eq("id", prepared.order_id)
        .single();
      throwIfDbError(readError);
      if (!order || order.organizer_email === null) throw new ActionError("INTERNAL");
      const session = await createPrintCheckoutSession(client, {
        orderId: prepared.order_id,
        eventId: input.eventId,
        eventName: order.event_name ?? "",
        organizerEmail: order.organizer_email,
        quantity: order.quantity,
        formatLabel: FORMAT_LABEL[input.format],
        amountMinor: order.amount_minor,
        expiresAt: order.expires_at,
        appUrl: serverEnv.appUrl,
      });
      throwIfDbError(
        (await admin.rpc("attach_print_checkout", { p_order_id: prepared.order_id, p_session_id: session.id, p_checkout_url: session.url })).error,
      );
      checkoutUrl = session.url;
    } catch (error) {
      // Procesatorul indisponibil: comanda se închide.
      await admin.rpc("expire_print_order_by_id", { p_order_id: prepared.order_id });
      if (error instanceof ActionError) throw error;
      const reason =
        error instanceof Error
          ? { error_type: "type" in error ? String(error.type) : error.name, error: error.message.slice(0, 300) }
          : {};
      console.error(JSON.stringify({ level: "error", scope: "stripe_checkout", msg: "print_checkout_create_failed", order_id: prepared.order_id, ...reason }));
      throw new ActionError("PAYMENT_UNAVAILABLE");
    }
  });
  if (!result.ok) return { status: "error", error: result.error, ...(result.fields && { fields: result.fields }) };
  redirect(checkoutUrl);
}

export type ShipState = { status: "idle" } | { status: "shipped" } | { status: "error"; error: ErrorCode };

/** Administratorul marchează comanda ca expediată (cu AWB-ul opțional); organizatorul primește emailul. */
export async function shipPrintOrderForm(_prev: ShipState, formData: FormData): Promise<ShipState> {
  const schema = z.object({ orderId: z.uuid(), tracking: z.string().trim().max(120).optional() });
  const result = await runAction(schema, Object.fromEntries(formData), async (input) => {
    const supabase = await requireAdmin();
    throwIfDbError((await supabase.rpc("admin_ship_print_order", { p_order_id: input.orderId, p_tracking: input.tracking ?? "" })).error);
    revalidatePath("/admin/print-orders");
  });
  return result.ok ? { status: "shipped" } : { status: "error", error: result.error };
}

const guestDesignSchema = z.object({
  eventId: z.uuid(),
  design: cardDesignSchema,
  background: z.enum(["alb", "crem"]),
});

/**
 * „Folosește și pe pagina invitaților” (006: FR-020): designul ales în editor devine capul paginii
 * de încărcare a invitaților. Doar organizatorul unui eveniment activ (`save_event_card_design`).
 */
export async function saveGuestPageDesign(input: {
  eventId: string;
  design: { variant: string; name: string; date: string; text: string };
  background: string;
}): Promise<ActionResult<string>> {
  return runAction(guestDesignSchema, input, async ({ eventId, design, background }) => {
    const supabase = await serverSupabase();
    const { error } = await supabase.rpc("save_event_card_design", {
      p_event_id: eventId,
      p_design: { ...design, text: design.variant === "varstnici" ? "" : design.text },
      p_background: background,
    });
    throwIfDbError(error);
    revalidatePath(`/events/${eventId}/cartonas`);
    return new Date().toISOString();
  });
}
