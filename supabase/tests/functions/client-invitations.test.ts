import { afterAll, describe, expect, it } from "vitest";
import { adminClient, closePool, createTestEvent, organizerClient, randomEmail, sql } from "../support/clients.ts";

// Evenimente create de administrator pentru clienți: invitația și acceptarea termenilor.
afterAll(closePool);

const TERMS = "2026-12-12";
const PRIVACY = "2026-12-12";

async function queuedNotices(eventId: string): Promise<number> {
  const rows = await sql<{ n: string }>(
    "select count(*) as n from pgmq.q_media_jobs where message->>'type' = 'client_event_notice' and message->>'event_id' = $1",
    [eventId],
  );
  return Number(rows[0]?.n);
}

describe("admin_invite_organizer", () => {
  it("înregistrează clientul o singură dată și pune în coadă câte un email la fiecare apel", async () => {
    const email = randomEmail("inv-ok");
    const event = await createTestEvent({ organizerEmail: email });
    const { client } = await adminClient({ aal2: true });

    expect((await client.rpc("admin_invite_organizer", { p_event_id: event.id, p_notify: true })).error).toBeNull();
    expect((await client.rpc("admin_invite_organizer", { p_event_id: event.id, p_notify: true })).error).toBeNull();

    const rows = await sql<{ email: string }>("select email::text from public.client_invitations where email = $1", [email]);
    expect(rows).toHaveLength(1);
    expect(await queuedNotices(event.id)).toBe(2);
  });

  it("fără notificare, doar înregistrează invitația", async () => {
    const email = randomEmail("inv-quiet");
    const event = await createTestEvent({ organizerEmail: email });
    const { client } = await adminClient({ aal2: true });

    expect((await client.rpc("admin_invite_organizer", { p_event_id: event.id, p_notify: false })).error).toBeNull();
    expect(await queuedNotices(event.id)).toBe(0);
    const rows = await sql("select 1 from public.client_invitations where email = $1", [email]);
    expect(rows).toHaveLength(1);
  });

  it("refuză un organizator obișnuit și un eveniment inexistent", async () => {
    const email = randomEmail("inv-deny");
    const event = await createTestEvent({ organizerEmail: email });
    const organizer = await organizerClient(email);
    expect((await organizer.rpc("admin_invite_organizer", { p_event_id: event.id })).error?.message).toBe("FORBIDDEN");

    const { client } = await adminClient({ aal2: true });
    const missing = await client.rpc("admin_invite_organizer", { p_event_id: "00000000-0000-0000-0000-000000000000" });
    expect(missing.error?.message).toBe("NOT_FOUND");
  });

  it("tabelul nu se citește direct din client", async () => {
    const email = randomEmail("inv-rls");
    const event = await createTestEvent({ organizerEmail: email });
    const { client } = await adminClient({ aal2: true });
    await client.rpc("admin_invite_organizer", { p_event_id: event.id, p_notify: false });
    const organizer = await organizerClient(email);
    const read = await organizer.from("client_invitations").select("email");
    expect(read.data ?? []).toEqual([]);
  });
});

describe("organizer_must_accept_terms și accept_legal_documents", () => {
  it("cere acceptarea doar clientului invitat, până o dă; apoi nu mai cere", async () => {
    const email = randomEmail("inv-gate");
    const event = await createTestEvent({ organizerEmail: email });
    const organizer = await organizerClient(email);
    // Neinvitat (eveniment creat direct): nu e blocat.
    expect((await organizer.rpc("organizer_must_accept_terms")).data).toBe(false);

    const { client } = await adminClient({ aal2: true });
    await client.rpc("admin_invite_organizer", { p_event_id: event.id, p_notify: false });
    expect((await organizer.rpc("organizer_must_accept_terms")).data).toBe(true);

    expect((await organizer.rpc("accept_legal_documents", { p_terms_version: TERMS, p_privacy_version: PRIVACY })).error).toBeNull();
    expect((await organizer.rpc("organizer_must_accept_terms")).data).toBe(false);

    // Idempotentă: a doua acceptare nu dublează rândurile.
    expect((await organizer.rpc("accept_legal_documents", { p_terms_version: TERMS, p_privacy_version: PRIVACY })).error).toBeNull();
    const rows = await sql<{ document_kind: string; user_id: string | null }>(
      "select document_kind::text, user_id from public.terms_acceptances where email = $1 order by document_kind",
      [email],
    );
    expect(rows.map((r) => r.document_kind)).toEqual(["privacy", "terms"]);
    expect(rows.every((r) => r.user_id !== null)).toBe(true);
  });

  it("refuză versiunile care nu sunt cele în vigoare", async () => {
    const organizer = await organizerClient(randomEmail("inv-old"));
    const old = await organizer.rpc("accept_legal_documents", { p_terms_version: "2026-10-19", p_privacy_version: PRIVACY });
    expect(old.error?.message).toBe("TERMS_OUTDATED");
  });

  it("un client care a acceptat deja o versiune mai veche nu e blocat de o versiune nouă", async () => {
    const email = randomEmail("inv-prev");
    const event = await createTestEvent({ organizerEmail: email });
    const organizer = await organizerClient(email);
    const [user] = await sql<{ id: string }>("select id from auth.users where email = $1", [email]);
    await sql(
      "insert into public.terms_acceptances (email, user_id, document_kind, version) values ($1, $2, 'terms', '2026-10-19')",
      [email, user?.id],
    );
    const { client } = await adminClient({ aal2: true });
    await client.rpc("admin_invite_organizer", { p_event_id: event.id, p_notify: false });
    expect((await organizer.rpc("organizer_must_accept_terms")).data).toBe(false);
  });
});
