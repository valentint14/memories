import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  adminClient,
  closePool,
  organizerClient,
  randomEmail,
  serviceClient,
  sql,
  type SupabaseClient,
} from "../support/clients.ts";
import { awaitingEvent as awaitingEventFor, insertPayment, optionId } from "../support/payments.ts";

// Activarea pachetului complet (002: FR-016, FR-025, FR-026, FR-028).
afterAll(closePool);

let admin: SupabaseClient;
let adminAal1: SupabaseClient;

beforeAll(async () => {
  admin = (await adminClient({ aal2: true })).client;
  adminAal1 = (await adminClient({ aal2: false })).client;
});

async function awaitingEvent(eventDate: string): Promise<string> {
  const client = await organizerClient(randomEmail("activate"));
  const { data, error } = await client.rpc("create_event_as_organizer", {
    p_name: "Nuntă de activat",
    p_event_date: eventDate,
    p_terms_version: "2026-12-09",
    p_privacy_version: "2026-12-08",
  });
  if (error) throw new Error(error.message);
  return data;
}

function inDays(days: number): string {
  return new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);
}

interface EventRow {
  status: string;
  package_id: string | null;
  base_price_minor: string | null;
  max_files_per_guest: number;
  max_photo_bytes: string;
  max_video_bytes: string;
  retention_option_id: string | null;
  activated_at: Date | null;
  pending_purge_at: Date | null;
  upload_starts_at: Date | null;
  upload_ends_at: Date | null;
  purge_at: Date | null;
}

async function eventRow(id: string): Promise<EventRow | undefined> {
  const [row] = await sql<EventRow>(
    `select status::text, package_id, base_price_minor, max_files_per_guest, max_photo_bytes, max_video_bytes,
            retention_option_id, activated_at, pending_purge_at, upload_starts_at, upload_ends_at, purge_at
       from public.events where id = $1`,
    [id],
  );
  return row;
}

async function history(id: string) {
  return sql<{ from_status: string | null; to_status: string; source: string; reason: string | null; note: string | null; external_ref: string | null }>(
    "select from_status::text, to_status::text, source::text, reason, note, external_ref from public.event_status_changes where event_id = $1 order by id",
    [id],
  );
}

describe("activate_event (FR-025)", () => {
  it("copiază pachetul, deschide uploadul și calculează data ștergerii", async () => {
    const eventDate = inDays(10);
    const eventId = await awaitingEvent(eventDate);
    const { data, error } = await admin.rpc("activate_event", { p_event_id: eventId, p_source: "admin", p_reason: "plată primită în cont" });
    expect(error).toBeNull();
    expect(data).toEqual([{ already_active: false }]);

    const [pkg] = await sql<{ id: string; price_minor: string; max_files_per_guest: number; retention_option_id: string }>(
      "select id, price_minor, max_files_per_guest, retention_option_id from public.packages where code = 'complete'",
    );
    const event = await eventRow(eventId);
    expect(event).toMatchObject({
      status: "active",
      package_id: pkg?.id,
      base_price_minor: pkg?.price_minor,
      max_files_per_guest: pkg?.max_files_per_guest,
      retention_option_id: pkg?.retention_option_id,
      pending_purge_at: null,
    });
    expect(event?.activated_at).toBeInstanceOf(Date);
    expect(Math.abs((event?.upload_starts_at?.getTime() ?? 0) - Date.now())).toBeLessThan(60_000);
    // Sfârșitul zilei de după data evenimentului, ora României.
    const [expected] = await sql<{ ends: Date; purge: Date }>(
      `select (($1::date + 2)::timestamp at time zone 'Europe/Bucharest') as ends,
              ((($1::date + 2)::timestamp + interval '3 months') at time zone 'Europe/Bucharest') as purge`,
      [eventDate],
    );
    expect(event?.upload_ends_at?.getTime()).toBe(expected?.ends.getTime());
    expect(event?.purge_at?.getTime()).toBe(expected?.purge.getTime());

    expect(await history(eventId)).toContainEqual({
      from_status: "awaiting_activation",
      to_status: "active",
      source: "admin",
      reason: "plată primită în cont",
      note: null,
      external_ref: null,
    });
  });

  it("pentru un eveniment cu data trecută, uploadul se închide la sfârșitul zilei de după activare", async () => {
    const eventId = await awaitingEvent(inDays(1));
    await sql("update public.events set event_date = current_date - 5 where id = $1", [eventId]);
    await admin.rpc("activate_event", { p_event_id: eventId, p_source: "admin", p_reason: "activare întârziată" });
    const [expected] = await sql<{ ends: Date }>(
      "select ((((now() at time zone 'Europe/Bucharest')::date + 2)::timestamp) at time zone 'Europe/Bucharest') as ends",
    );
    expect((await eventRow(eventId))?.upload_ends_at?.getTime()).toBe(expected?.ends.getTime());
  });

  it("e idempotentă: a doua activare scrie doar istoricul; aceeași referință de plată nu scrie nimic", async () => {
    const eventId = await awaitingEvent(inDays(15));
    const paymentId = await insertPayment({ eventId });
    const service = serviceClient();
    const args = { p_event_id: eventId, p_source: "payment" as const, p_reason: "plată online", p_external_ref: "pay_123", p_payment_id: paymentId };
    const first = await service.rpc("activate_event", args);
    expect(first.data).toEqual([{ already_active: false }]);
    const before = await eventRow(eventId);

    const repeated = await service.rpc("activate_event", args);
    expect(repeated.data).toEqual([{ already_active: true }]);
    const byAdmin = await admin.rpc("activate_event", { p_event_id: eventId, p_source: "admin", p_reason: "reconfirmare" });
    expect(byAdmin.data).toEqual([{ already_active: true }]);

    expect(await eventRow(eventId)).toEqual(before);
    const rows = await history(eventId);
    expect(rows.filter((r) => r.external_ref === "pay_123")).toHaveLength(1);
    expect(rows.at(-1)).toMatchObject({ from_status: "active", to_status: "active", note: "activare repetată" });
  });

  it("activează fără motiv; istoricul păstrează sursa și autorul, fără motiv (FR-028)", async () => {
    const eventId = await awaitingEvent(inDays(11));
    const { error } = await admin.rpc("activate_event", { p_event_id: eventId, p_source: "admin" });
    expect(error).toBeNull();
    const [change] = await sql<{ to_status: string; source: string; reason: string | null; actor_user_id: string | null }>(
      "select to_status, source, reason, actor_user_id from public.event_status_changes where event_id = $1 order by id desc limit 1",
      [eventId],
    );
    expect(change).toMatchObject({ to_status: "active", source: "admin", reason: null });
    expect(change?.actor_user_id).not.toBeNull();
  });

  it("cere admin aal2 pentru sursa admin și service role pentru plăți", async () => {
    const eventId = await awaitingEvent(inDays(12));
    expect((await adminAal1.rpc("activate_event", { p_event_id: eventId, p_source: "admin", p_reason: "x" })).error?.message).toBe(
      "FORBIDDEN",
    );
    expect((await admin.rpc("activate_event", { p_event_id: eventId, p_source: "payment", p_reason: "x" })).error?.message).toBe(
      "FORBIDDEN",
    );
    // 003: sursa „payment” cere plata; sursa „admin” nu o poate primi.
    const paymentId = await insertPayment({ eventId });
    expect((await serviceClient().rpc("activate_event", { p_event_id: eventId, p_source: "payment" })).error?.message).toBe("FORBIDDEN");
    expect(
      (await admin.rpc("activate_event", { p_event_id: eventId, p_source: "admin", p_payment_id: paymentId })).error?.message,
    ).toBe("FORBIDDEN");
    const owner = await organizerClient(randomEmail("activate-self"));
    expect((await owner.rpc("activate_event", { p_event_id: eventId, p_source: "admin", p_reason: "x" })).error?.message).toBe("FORBIDDEN");
  });

  it("refuză stările din care nu se poate activa", async () => {
    const eventId = await awaitingEvent(inDays(9));
    await admin.rpc("activate_event", { p_event_id: eventId, p_source: "admin", p_reason: "activare" });
    await admin.rpc("suspend_event", { p_event_id: eventId, p_reason: "abuz" });
    expect((await admin.rpc("activate_event", { p_event_id: eventId, p_source: "admin", p_reason: "x" })).error?.message).toBe(
      "INVALID_TRANSITION",
    );
  });

  it("modificările ulterioare ale pachetului nu ating evenimentul activat (FR-016)", async () => {
    const eventId = await awaitingEvent(inDays(8));
    await admin.rpc("activate_event", { p_event_id: eventId, p_source: "admin", p_reason: "activare" });
    const before = await eventRow(eventId);
    const [pkg] = await sql<{ price_minor: string }>("select price_minor from public.packages where code = 'complete'");
    await sql("update public.packages set price_minor = price_minor + 100 where code = 'complete'");
    try {
      expect((await eventRow(eventId))?.base_price_minor).toBe(before?.base_price_minor);
    } finally {
      await sql("update public.packages set price_minor = $1 where code = 'complete'", [pkg?.price_minor]);
    }
  });
});

describe("activate_event cu plată (003: FR-002, FR-005, research R6)", () => {
  it("aplică prețul și opțiunea din plată, chiar dacă pachetul și catalogul s-au schimbat între timp", async () => {
    const eventId = await awaitingEvent(inDays(14));
    const option12 = await optionId(12);
    const paymentId = await insertPayment({ eventId, months: 12, basePriceMinor: 29_900, surchargeMinor: 9_900 });
    const [pkg] = await sql<{ price_minor: string }>("select price_minor from public.packages where code = 'complete'");
    const [opt] = await sql<{ surcharge_minor: string }>("select surcharge_minor from public.retention_options where id = $1", [option12]);
    await sql("update public.packages set price_minor = 50000 where code = 'complete'");
    await sql("update public.retention_options set surcharge_minor = 20000 where id = $1", [option12]);
    try {
      const { error } = await serviceClient().rpc("activate_event", {
        p_event_id: eventId,
        p_source: "payment",
        p_external_ref: `cs_test_${paymentId}`,
        p_payment_id: paymentId,
      });
      expect(error).toBeNull();
      const [event] = await sql<{ base_price_minor: string; retention_option_id: string; retention_months: number; retention_surcharge_minor: string; final_price_minor: string }>(
        "select base_price_minor, retention_option_id, retention_months, retention_surcharge_minor, final_price_minor from public.events where id = $1",
        [eventId],
      );
      expect(event).toEqual({
        base_price_minor: "29900",
        retention_option_id: option12,
        retention_months: 12,
        retention_surcharge_minor: "9900",
        final_price_minor: "39800",
      });
      const [change] = await sql<{ source: string; external_ref: string }>(
        "select source::text, external_ref from public.event_status_changes where event_id = $1 and to_status = 'active'",
        [eventId],
      );
      expect(change).toEqual({ source: "payment", external_ref: `cs_test_${paymentId}` });
      const [log] = await sql<{ actor_kind: string; to_months: number }>(
        "select actor_kind::text, to_months from public.event_retention_changes where event_id = $1 order by id desc limit 1",
        [eventId],
      );
      expect(log).toEqual({ actor_kind: "payment", to_months: 12 });
    } finally {
      await sql("update public.packages set price_minor = $1 where code = 'complete'", [pkg?.price_minor]);
      await sql("update public.retention_options set surcharge_minor = $1 where id = $2", [opt?.surcharge_minor, option12]);
    }
  });

  it("refuză o plată a altui eveniment sau pentru prelungire", async () => {
    const eventId = await awaitingEvent(inDays(13));
    const otherEvent = await awaitingEvent(inDays(13));
    const foreign = await insertPayment({ eventId: otherEvent });
    const extension = await insertPayment({ eventId, purpose: "retention_extension", months: 12, surchargeMinor: 9_900 });
    for (const paymentId of [foreign, extension]) {
      const { error } = await serviceClient().rpc("activate_event", { p_event_id: eventId, p_source: "payment", p_payment_id: paymentId });
      expect(error?.message).toBe("FORBIDDEN");
    }
  });
});

describe("upload_days: încărcările se închid după opțiunea aleasă", () => {
  // O opțiune inactivă, doar a testului: nu apare în ofertele celorlalte teste.
  const MONTHS = 58;

  beforeAll(async () => {
    await sql(
      `insert into public.retention_options (months, surcharge_minor, active, upload_days) values ($1, 0, false, 5)
       on conflict (months) do update set upload_days = 5, active = false`,
      [MONTHS],
    );
  });

  afterAll(async () => {
    await sql(
      `delete from public.events where id in (select event_id from public.payments where retention_months = $1 and event_id is not null)`,
      [MONTHS],
    );
    await sql("delete from public.payments where retention_months = $1", [MONTHS]);
    await sql("delete from public.retention_options where months = $1", [MONTHS]);
  });

  async function endsAt(eventDate: string, daysAfter: number): Promise<number> {
    const [r] = await sql<{ at: Date }>(`select (($1::date + $2::int + 1)::timestamp at time zone 'Europe/Bucharest') as at`, [eventDate, daysAfter]);
    return r?.at.getTime() ?? 0;
  }

  it("la activarea prin plată, uploadul rămâne deschis `upload_days` zile după eveniment", async () => {
    const { eventId } = await awaitingEventFor("upload-days", 10);
    const [ev] = await sql<{ event_date: string }>("select event_date::text from public.events where id = $1", [eventId]);
    const paymentId = await insertPayment({ eventId, months: MONTHS });
    await sql("select public.activate_event($1, 'payment', null, $2, $3)", [eventId, `cs_ref_${paymentId}`, paymentId]);

    const event = await eventRow(eventId);
    expect(event?.upload_ends_at?.getTime()).toBe(await endsAt(ev?.event_date ?? "", 5));
  });

  it("dacă organizatorul schimbă data, uploadul se recalculează cu zilele opțiunii evenimentului", async () => {
    const { client, eventId } = await awaitingEventFor("upload-days-edit", 10);
    const paymentId = await insertPayment({ eventId, months: MONTHS });
    await sql("select public.activate_event($1, 'payment', null, $2, $3)", [eventId, `cs_ref_${paymentId}`, paymentId]);

    const newDate = inDays(30);
    const { error } = await client.rpc("organizer_update_event", { p_event_id: eventId, p_name: "Nuntă mutată", p_event_date: newDate });
    expect(error).toBeNull();
    expect((await eventRow(eventId))?.upload_ends_at?.getTime()).toBe(await endsAt(newDate, 5));
  });
});
