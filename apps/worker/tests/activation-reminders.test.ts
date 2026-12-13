import { afterEach, describe, expect, it } from "vitest";
import { query } from "../src/db.ts";
import { resetTransport } from "../src/email/transport.ts";
import { activationReminder } from "../src/jobs/activation-reminder.ts";
import { ctx, randomEmail } from "./support.ts";

// Mementourile de activare (002: FR-019a–FR-019d; contracts/worker-jobs.md › activation_reminder).
const MAILPIT = process.env.MAILPIT_URL ?? `http://${process.env.SMTP_HOST ?? "127.0.0.1"}:54324`;

async function mailsTo(address: string): Promise<{ ID: string; Subject: string }[]> {
  const res = await fetch(`${MAILPIT}/api/v1/search?query=${encodeURIComponent(`to:"${address}"`)}`);
  return ((await res.json()) as { messages: { ID: string; Subject: string }[] }).messages;
}

async function mailText(id: string): Promise<string> {
  const res = await fetch(`${MAILPIT}/api/v1/message/${id}`);
  return ((await res.json()) as { Text: string }).Text;
}

async function mailHeaders(id: string): Promise<Record<string, string[]>> {
  const res = await fetch(`${MAILPIT}/api/v1/message/${id}/headers`);
  return (await res.json()) as Record<string, string[]>;
}

type Kind = "after_creation" | "before_event";

/** Eveniment `awaiting_activation` cu mementoul pus în coadă și linkul de oprire. */
async function queuedReminder(email: string, name: string, kind: Kind, daysUntilEvent = 20): Promise<{ eventId: string; token: string }> {
  const [event] = await query<{ id: string }>(
    `insert into public.events (name, event_date, organizer_email, origin, status, pending_purge_at)
     values ($1, (now() at time zone 'Europe/Bucharest')::date + $3::int, $2, 'self_service', 'awaiting_activation', now() + interval '50 days')
     returning id`,
    [name, email, daysUntilEvent],
  );
  const eventId = event?.id ?? "";
  await query("insert into public.activation_reminders (event_id, kind) values ($1, $2)", [eventId, kind]);
  const [link] = await query<{ token: string }>("insert into public.activation_reminder_links (event_id) values ($1) returning token", [eventId]);
  return { eventId, token: link?.token ?? "" };
}

afterEach(() => {
  resetTransport();
});

describe("activation_reminder", () => {
  it("după creare: prețul, linkul spre eveniment și linkul de oprire, o singură dată", async () => {
    const organizer = randomEmail("reminder-after");
    const { eventId, token } = await queuedReminder(organizer, "Nunta Ana & Mihai", "after_creation");
    const message = { type: "activation_reminder", event_id: eventId, kind: "after_creation" } as const;

    await activationReminder.run(message, ctx);
    await activationReminder.run(message, ctx);

    const mails = await mailsTo(organizer);
    expect(mails).toHaveLength(1);
    expect(mails[0]?.Subject).toBe("Evenimentul „Nunta Ana & Mihai” așteaptă activarea");
    const text = await mailText(mails[0]?.ID ?? "");
    expect(text).toContain("299,00");
    expect(text).toContain(`/events/${eventId}`);
    expect(text).toContain(`/reminders?token=${token}`);
    const headers = await mailHeaders(mails[0]?.ID ?? "");
    expect(headers["List-Unsubscribe"]?.[0]).toContain(`/reminders?token=${token}`);
    const [row] = await query<{ sent_at: Date | null }>(
      "select sent_at from public.activation_reminders where event_id = $1 and kind = 'after_creation'",
      [eventId],
    );
    expect(row?.sent_at).not.toBeNull();
  });

  it("înainte de eveniment: data în subiect și cartonașele tipărite", async () => {
    const organizer = randomEmail("reminder-before");
    const { eventId } = await queuedReminder(organizer, "Botez Luca", "before_event", 7);

    await activationReminder.run({ type: "activation_reminder", event_id: eventId, kind: "before_event" }, ctx);

    const [mail] = await mailsTo(organizer);
    expect(mail?.Subject).toMatch(/^„Botez Luca” e pe \d+ \S+ \d{4}: activează-l la timp$/);
    const text = await mailText(mail?.ID ?? "");
    expect(text).toContain("cartonașe tipărite");
    expect(text).toContain("5 zile lucrătoare");
  });

  it("nu trimite dacă mementourile au fost oprite, dacă evenimentul a fost activat sau dacă a ajuns ziua lui", async () => {
    const stoppedTo = randomEmail("reminder-stopped");
    const stopped = await queuedReminder(stoppedTo, "Oprit", "after_creation");
    await query("update public.activation_reminder_links set stopped_at = now() where event_id = $1", [stopped.eventId]);

    const activatedTo = randomEmail("reminder-active");
    const activated = await queuedReminder(activatedTo, "Activat", "after_creation");
    await query(
      `update public.events
          set upload_starts_at = now(), upload_ends_at = now() + interval '2 days', base_price_minor = 29900,
              retention_option_id = (select id from public.retention_options where months = 3),
              pending_purge_at = null, activated_at = now()
        where id = $1`,
      [activated.eventId],
    );
    await query("select public.transition_event($1, 'active', 'admin')", [activated.eventId]);

    const todayTo = randomEmail("reminder-today");
    const today = await queuedReminder(todayTo, "Azi", "before_event", 0);

    await activationReminder.run({ type: "activation_reminder", event_id: stopped.eventId, kind: "after_creation" }, ctx);
    await activationReminder.run({ type: "activation_reminder", event_id: activated.eventId, kind: "after_creation" }, ctx);
    await activationReminder.run({ type: "activation_reminder", event_id: today.eventId, kind: "before_event" }, ctx);

    expect(await mailsTo(stoppedTo)).toHaveLength(0);
    expect(await mailsTo(activatedTo)).toHaveLength(0);
    expect(await mailsTo(todayTo)).toHaveLength(0);
  });

  it("după prea multe eșecuri marchează mementoul", async () => {
    const { eventId } = await queuedReminder(randomEmail("reminder-fail"), "Eșuat", "after_creation");
    await activationReminder.onFinalFailure?.({ type: "activation_reminder", event_id: eventId, kind: "after_creation" }, new Error("smtp"));
    const [row] = await query<{ failed_at: Date | null }>("select failed_at from public.activation_reminders where event_id = $1", [eventId]);
    expect(row?.failed_at).not.toBeNull();
  });
});
