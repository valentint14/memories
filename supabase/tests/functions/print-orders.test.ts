import { afterAll, describe, expect, it } from "vitest";
import { adminClient, anonClient, closePool, createTestEvent, organizerClient, randomEmail, serviceClient, sql, type SupabaseClient } from "../support/clients.ts";
import { awaitingEvent } from "../support/payments.ts";

// Comenzile de cartonașe tipărite de Krafted by AVIFY (006).
afterAll(closePool);

const DESIGN = { variant: "clasic", name: "Nunta Anei", date: "12.06.2027", text: "Scanează și trimite-ne pozele." };
const SHIPPING = {
  name: "Ana Pop",
  phone: "0722 123 456",
  address: "Str. Florilor 1, ap. 3",
  city: "Cluj-Napoca",
  county: "Cluj",
  postalCode: "400000",
  notes: "",
};

async function activeEvent(prefix: string, months = 3): Promise<{ client: SupabaseClient; eventId: string }> {
  const email = randomEmail(prefix);
  const client = await organizerClient(email);
  const event = await createTestEvent({ organizerEmail: email, months });
  return { client, eventId: event.id };
}

function prepare(
  client: SupabaseClient,
  eventId: string,
  opts: { quantity?: number; background?: string; format?: string; expected?: number; design?: unknown; shipping?: unknown; ack?: boolean } = {},
) {
  return client.rpc("prepare_print_order", {
    p_event_id: eventId,
    p_format: opts.format ?? "a6",
    p_background: opts.background ?? "alb",
    p_quantity: opts.quantity ?? 75,
    p_design: (opts.design ?? DESIGN) as never,
    p_shipping: (opts.shipping ?? SHIPPING) as never,
    p_expected_amount_minor: opts.expected ?? 3000,
    p_personalized_ack: opts.ack ?? true,
  });
}

/** Pregătește și atașează o sesiune, ca Server Action-ul comenzii. */
async function started(client: SupabaseClient, eventId: string, opts: Parameters<typeof prepare>[2] = {}) {
  const { data, error } = await prepare(client, eventId, opts);
  if (error) throw new Error(error.message);
  const orderId = data[0]?.order_id ?? "";
  const sessionId = `cs_test_${orderId.replaceAll("-", "")}`;
  const attached = await serviceClient().rpc("attach_print_checkout", {
    p_order_id: orderId,
    p_session_id: sessionId,
    p_checkout_url: `https://checkout.stripe.com/c/pay/${sessionId}`,
  });
  if (attached.error) throw new Error(attached.error.message);
  return { orderId, sessionId, intent: `pi_test_${orderId.replaceAll("-", "")}` };
}

function complete(sessionId: string, intent: string) {
  return serviceClient().rpc("complete_print_order", { p_session_id: sessionId, p_payment_intent_id: intent, p_billing: { name: "Ana Pop" } });
}

describe("prețul comenzii", () => {
  it("cartonașe incluse după pachet: 50 (1 lună), 75 (3 luni), 100 (6 luni și peste)", async () => {
    const rows = await sql<{ m1: number; m3: number; m6: number; m12: number }>(
      "select public.print_included_cards(1) m1, public.print_included_cards(3) m3, public.print_included_cards(6) m6, public.print_included_cards(12) m12",
    );
    expect(rows[0]).toEqual({ m1: 50, m3: 75, m6: 100, m12: 100 });
  });

  it("30 lei + 1 leu pe cartonaș peste cele incluse + 0,50 lei pe fiecare cartonaș crem", async () => {
    const rows = await sql<{ a: string; b: string; c: string; d: string }>(
      `select public.print_order_amount(75, 75, false) a, public.print_order_amount(100, 75, false) b,
              public.print_order_amount(50, 75, true) c, public.print_order_amount(80, 75, true) d`,
    );
    expect(rows[0]).toEqual({ a: "3000", b: "5500", c: "5500", d: "7500" });
  });
});

describe("prepare_print_order", () => {
  it("îngheață suma și defalcarea în comandă", async () => {
    const { client, eventId } = await activeEvent("print-amount");
    const { data, error } = await prepare(client, eventId, { quantity: 90, background: "crem", expected: 3000 + 1500 + 4500 });
    expect(error).toBeNull();
    const [row] = await sql<Record<string, string | number>>(
      `select status::text, included_quantity, shipping_minor, extra_minor, cream_minor, amount_minor, ship_phone
         from public.print_orders where id = $1`,
      [data?.[0]?.order_id],
    );
    expect(row).toEqual({
      status: "open",
      included_quantity: 75,
      shipping_minor: "3000",
      extra_minor: "1500",
      cream_minor: "4500",
      amount_minor: "9000",
      ship_phone: "0722123456",
    });
  });

  it("refuză o sumă diferită cu PRICE_CHANGED și suma corectă", async () => {
    const { client, eventId } = await activeEvent("print-price");
    const { error } = await prepare(client, eventId, { quantity: 76, expected: 3000 });
    expect(error?.message).toBe("PRICE_CHANGED");
    expect(error?.details).toContain("3100");
  });

  it("e permisă doar proprietarului unui eveniment activ (nu în așteptarea plății)", async () => {
    const { eventId } = await activeEvent("print-owner");
    const other = await organizerClient(randomEmail("print-other"));
    expect((await prepare(other, eventId)).error?.message).toBe("PRINT_NOT_ALLOWED");
    const awaiting = await awaitingEvent("print-awaiting");
    expect((await prepare(awaiting.client, awaiting.eventId)).error?.message).toBe("PRINT_NOT_ALLOWED");
    expect((await prepare(anonClient(), eventId)).error).not.toBeNull();
  });

  it("validează cartonașul, livrarea și bifa produsului personalizat", async () => {
    const { client, eventId } = await activeEvent("print-valid");
    for (const opts of [
      { ack: false },
      { format: "10x15" },
      { quantity: 0, expected: 3000 },
      { design: { ...DESIGN, variant: "altceva" } },
      { design: { ...DESIGN, name: "" } },
      { design: { ...DESIGN, extra: "<script>" } },
      { shipping: { ...SHIPPING, phone: "12345" } },
      { shipping: { ...SHIPPING, postalCode: "4000" } },
      { shipping: { ...SHIPPING, address: "" } },
    ]) {
      expect((await prepare(client, eventId, opts)).error?.message, JSON.stringify(opts)).toBe("VALIDATION");
    }
  });

  it("înlocuiește comanda deschisă și întoarce sesiunea de expirat", async () => {
    const { client, eventId } = await activeEvent("print-replace");
    const first = await started(client, eventId);
    const { data, error } = await prepare(client, eventId, { quantity: 50 });
    expect(error).toBeNull();
    expect(data?.[0]?.replaced_session_id).toBe(first.sessionId);
    const [row] = await sql<{ status: string }>("select status::text from public.print_orders where id = $1", [first.orderId]);
    expect(row?.status).toBe("expired");
  });
});

describe("complete_print_order", () => {
  it("marchează comanda plătită, idempotent, și anunță echipa", async () => {
    const { client, eventId } = await activeEvent("print-complete");
    const { orderId, sessionId, intent } = await started(client, eventId);
    const before = await sql<{ n: string }>("select count(*) n from pgmq.q_media_jobs where message ->> 'order_id' = $1", [orderId]);
    expect((await complete(sessionId, intent)).data?.[0]?.outcome).toBe("print_paid");
    expect((await complete(sessionId, intent)).data?.[0]?.outcome).toBe("print_paid");
    const [row] = await sql<{ status: string; billing_name: string }>("select status::text, billing_name from public.print_orders where id = $1", [orderId]);
    expect(row).toEqual({ status: "paid", billing_name: "Ana Pop" });
    const after = await sql<{ n: string }>(
      "select count(*) n from pgmq.q_media_jobs where message ->> 'order_id' = $1 and message ->> 'kind' = 'paid'",
      [orderId],
    );
    expect(Number(after[0]?.n) - Number(before[0]?.n)).toBe(1);
    // Starea pentru organizator; o comandă nouă e refuzată.
    const state = await client.rpc("organizer_print_order", { p_event_id: eventId });
    expect(state.data?.[0]?.status).toBe("paid");
    expect((await prepare(client, eventId)).error?.message).toBe("PRINT_ORDER_EXISTS");
  });

  it("a doua plată reușită pentru același eveniment devine de rambursat", async () => {
    const { client, eventId } = await activeEvent("print-dup");
    const a = await started(client, eventId);
    // Prima sesiune rămâne deschisă la Stripe cât timp a doua e pregătită (înlocuirea o expiră aici).
    const b = await started(client, eventId, { quantity: 50 });
    await sql("update public.print_orders set status = 'expired' where id = $1", [b.orderId]);
    await sql("update public.print_orders set status = 'open' where id = $1", [a.orderId]);
    expect((await complete(a.sessionId, a.intent)).data?.[0]?.outcome).toBe("print_paid");
    await sql("update public.print_orders set status = 'open' where id = $1", [b.orderId]);
    expect((await complete(b.sessionId, b.intent)).data?.[0]?.outcome).toBe("refund_due");
    const [row] = await sql<{ refund_reason: string }>("select refund_reason from public.print_orders where id = $1", [b.orderId]);
    expect(row?.refund_reason).toBe("DUPLICATE_ORDER");
  });

  it("o sesiune necunoscută e ignorată; eșecul și expirarea închid doar comenzile deschise", async () => {
    expect((await complete("cs_test_necunoscut", "pi_x")).data?.[0]?.outcome).toBe("ignored");
    const { client, eventId } = await activeEvent("print-fail");
    const { orderId, sessionId } = await started(client, eventId);
    await serviceClient().rpc("fail_print_order", { p_session_id: sessionId });
    await serviceClient().rpc("expire_print_order", { p_session_id: sessionId });
    const [row] = await sql<{ status: string }>("select status::text from public.print_orders where id = $1", [orderId]);
    expect(row?.status).toBe("failed");
  });
});

describe("după plată", () => {
  it("rambursarea se reține cumulat; contestarea o singură dată", async () => {
    const { client, eventId } = await activeEvent("print-refund");
    const { orderId, sessionId, intent } = await started(client, eventId);
    await complete(sessionId, intent);
    const service = serviceClient();
    expect((await service.rpc("register_print_refund", { p_payment_intent_id: intent, p_refunded_minor: 1000, p_refunded_at: new Date().toISOString() })).data).toBe("partial");
    expect((await service.rpc("register_print_refund", { p_payment_intent_id: intent, p_refunded_minor: 1000, p_refunded_at: new Date().toISOString() })).data).toBe("ignored");
    expect((await service.rpc("register_print_refund", { p_payment_intent_id: intent, p_refunded_minor: 3000, p_refunded_at: new Date().toISOString() })).data).toBe("print_refunded");
    expect((await service.rpc("register_print_dispute", { p_payment_intent_id: intent })).data).toBe("print_disputed");
    expect((await service.rpc("register_print_dispute", { p_payment_intent_id: intent })).data).toBe("ignored");
    const [row] = await sql<{ refunded_minor: string; disputed: boolean }>(
      "select refunded_minor, disputed_at is not null disputed from public.print_orders where id = $1",
      [orderId],
    );
    expect(row).toEqual({ refunded_minor: "3000", disputed: true });
  });

  it("expedierea e doar a administratorului, doar pentru o comandă plătită", async () => {
    const { client, eventId } = await activeEvent("print-ship");
    const { orderId, sessionId, intent } = await started(client, eventId);
    expect((await client.rpc("admin_ship_print_order", { p_order_id: orderId, p_tracking: "AWB1" })).error?.message).toBe("FORBIDDEN");
    await complete(sessionId, intent);
    const { client: admin } = await adminClient({ aal2: true });
    expect((await admin.rpc("admin_ship_print_order", { p_order_id: orderId, p_tracking: " AWB123 " })).error).toBeNull();
    expect((await admin.rpc("admin_ship_print_order", { p_order_id: orderId, p_tracking: "" })).error?.message).toBe("INVALID_TRANSITION");
    const [row] = await sql<{ status: string; tracking: string }>("select status::text, tracking from public.print_orders where id = $1", [orderId]);
    expect(row).toEqual({ status: "shipped", tracking: "AWB123" });
    expect((await admin.from("print_orders").select("id").eq("id", orderId)).data).toHaveLength(1);
    expect((await client.rpc("organizer_print_order", { p_event_id: eventId })).data?.[0]?.tracking).toBe("AWB123");
    const others = await client.from("print_orders").select("id").eq("id", orderId);
    expect(others.data).toEqual([]);
  });

  it("anonimizarea evenimentului șterge datele de livrare și de facturare", async () => {
    const { client, eventId } = await activeEvent("print-anon");
    const { orderId, sessionId, intent } = await started(client, eventId);
    await complete(sessionId, intent);
    await sql("update public.events set status = 'expired', expired_at = now() where id = $1", [eventId]);
    await sql("update public.events set anonymized_at = now(), name = null, organizer_email = null where id = $1", [eventId]);
    const [row] = await sql<Record<string, unknown>>(
      "select organizer_email, ship_name, ship_address, ship_phone, billing_name, amount_minor from public.print_orders where id = $1",
      [orderId],
    );
    expect(row).toEqual({ organizer_email: null, ship_name: null, ship_address: null, ship_phone: null, billing_name: null, amount_minor: "3000" });
  });
  it("datele de livrare se șterg la 90 de zile după expediere; comanda și facturarea rămân", async () => {
    const { client, eventId } = await activeEvent("print-erase");
    const { orderId, sessionId, intent } = await started(client, eventId);
    await complete(sessionId, intent);
    const { client: admin } = await adminClient({ aal2: true });
    expect((await admin.rpc("admin_ship_print_order", { p_order_id: orderId, p_tracking: "AWB9" })).error).toBeNull();
    const erase = (days: number) =>
      sql<{ n: number }>("select public.erase_print_shipping(now() + make_interval(days => $1)) as n", [days]);
    await erase(89);
    const [kept] = await sql<{ ship_address: string | null }>("select ship_address from public.print_orders where id = $1", [orderId]);
    expect(kept?.ship_address).toBe("Str. Florilor 1, ap. 3");
    await erase(91);
    const [row] = await sql<Record<string, unknown>>(
      "select ship_name, ship_phone, ship_address, ship_city, ship_notes, shipping_erased_at is not null as erased, billing_name, status::text, organizer_email is not null as has_email from public.print_orders where id = $1",
      [orderId],
    );
    expect(row).toEqual({ ship_name: null, ship_phone: null, ship_address: null, ship_city: null, ship_notes: null, erased: true, billing_name: "Ana Pop", status: "shipped", has_email: true });
    expect((await serviceClient().rpc("erase_print_shipping")).error).toBeNull();
    expect((await client.rpc("erase_print_shipping" as never)).error).not.toBeNull();
  });
});
