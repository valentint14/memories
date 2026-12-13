import { afterAll, describe, expect, it } from "vitest";
import { adminClient, anonClient, closePool, createTestEvent, organizerClient, randomEmail, sql, type SupabaseClient } from "../support/clients.ts";
import { awaitingEvent } from "../support/payments.ts";

// Designul cartonașului folosit pe pagina invitaților (006/FR-020–FR-023).
afterAll(closePool);

const DESIGN = { variant: "amuzant", name: "Nunta Anei", date: "12.06.2027", text: "Scanează și trimite-ne pozele." };

async function activeEvent(prefix: string): Promise<{ client: SupabaseClient; eventId: string }> {
  const email = randomEmail(prefix);
  const client = await organizerClient(email);
  const event = await createTestEvent({ organizerEmail: email });
  return { client, eventId: event.id };
}

function save(client: SupabaseClient, eventId: string, design: unknown = DESIGN, background = "crem") {
  return client.rpc("save_event_card_design", { p_event_id: eventId, p_design: design as never, p_background: background });
}

describe("save_event_card_design", () => {
  it("salvează și înlocuiește designul; organizatorul îl citește înapoi", async () => {
    const { client, eventId } = await activeEvent("card-save");
    expect((await save(client, eventId)).error).toBeNull();
    expect((await save(client, eventId, { ...DESIGN, name: "  Nunta Ioanei  " }, "alb")).error).toBeNull();
    const { data, error } = await client.rpc("organizer_card_design", { p_event_id: eventId });
    expect(error).toBeNull();
    expect(data).toHaveLength(1);
    expect(data?.[0]?.design).toEqual({ ...DESIGN, name: "Nunta Ioanei" });
    expect(data?.[0]?.background).toBe("alb");
  });

  it("varianta pentru vârstnici se salvează fără text", async () => {
    const { client, eventId } = await activeEvent("card-seniors");
    expect((await save(client, eventId, { ...DESIGN, variant: "varstnici" })).error).toBeNull();
    const [row] = await sql<{ design: { text: string } }>("select design from public.event_card_designs where event_id = $1", [eventId]);
    expect(row?.design.text).toBe("");
  });

  it("e permisă doar proprietarului unui eveniment activ", async () => {
    const { eventId } = await activeEvent("card-owner");
    const other = await organizerClient(randomEmail("card-other"));
    expect((await save(other, eventId)).error?.message).toBe("FORBIDDEN");
    const awaiting = await awaitingEvent("card-awaiting");
    expect((await save(awaiting.client, awaiting.eventId)).error?.message).toBe("FORBIDDEN");
    expect((await save(anonClient(), eventId)).error).not.toBeNull();
    expect((await other.rpc("organizer_card_design", { p_event_id: eventId })).data ?? []).toEqual([]);
  });

  it("refuză designurile nevalide", async () => {
    const { client, eventId } = await activeEvent("card-invalid");
    for (const [design, background] of [
      [{ ...DESIGN, variant: "altceva" }, "alb"],
      [{ ...DESIGN, name: "   " }, "alb"],
      [{ ...DESIGN, text: "x".repeat(200) }, "alb"],
      [{ ...DESIGN, extra: "<script>" }, "alb"],
      [DESIGN, "negru"],
    ] as const) {
      expect((await save(client, eventId, design, background)).error?.message).toBe("VALIDATION");
    }
    const [row] = await sql<{ n: string }>("select count(*) n from public.event_card_designs where event_id = $1", [eventId]);
    expect(row?.n).toBe("0");
  });
});

describe("event_card_designs", () => {
  it("nu se citește direct decât de administrator", async () => {
    const { client, eventId } = await activeEvent("card-rls");
    await save(client, eventId);
    expect((await client.from("event_card_designs").select("event_id").eq("event_id", eventId)).data ?? []).toEqual([]);
    expect((await anonClient().from("event_card_designs").select("event_id").eq("event_id", eventId)).data ?? []).toEqual([]);
    const { client: admin } = await adminClient({ aal2: true });
    expect((await admin.from("event_card_designs").select("event_id").eq("event_id", eventId)).data).toEqual([{ event_id: eventId }]);
  });

  it("anonimizarea evenimentului șterge designul (are numele evenimentului)", async () => {
    const { client, eventId } = await activeEvent("card-anon");
    await save(client, eventId);
    await sql("update public.events set status = 'expired', expired_at = now() where id = $1", [eventId]);
    await sql("update public.events set anonymized_at = now(), name = null, organizer_email = null where id = $1", [eventId]);
    const [row] = await sql<{ n: string }>("select count(*) n from public.event_card_designs where event_id = $1", [eventId]);
    expect(row?.n).toBe("0");
  });
});
