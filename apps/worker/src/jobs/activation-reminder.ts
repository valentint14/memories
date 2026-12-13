import { APP_TIME_ZONE } from "@memories/shared";
import { config } from "../config.ts";
import { query } from "../db.ts";
import { activationReminderEmail, type ActivationReminderKind } from "../email/templates/memento-activare.ts";
import { sendMail } from "../email/transport.ts";
import { log } from "../log.ts";
import type { JobHandler } from "./types.ts";

type Message = { type: "activation_reminder"; event_id: string; kind: ActivationReminderKind };

const localDay = new Intl.DateTimeFormat("en-CA", { timeZone: APP_TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" });

/**
 * Mementoul de activare (002: FR-019a–FR-019d; contracts/worker-jobs.md › activation_reminder).
 * Nu pleacă dacă evenimentul s-a activat, s-a șters sau a trecut, dacă organizatorul a oprit
 * mementourile ori dacă a plecat deja. `sent_at` se setează imediat după accept-ul SMTP.
 */
export const activationReminder: JobHandler<Message> = {
  async run({ event_id: eventId, kind }) {
    const [row] = await query<{
      name: string | null;
      organizer_email: string | null;
      status: string;
      event_date: string;
      price_minor: string;
      sent_at: Date | null;
      token: string;
      stopped_at: Date | null;
    }>(
      `select e.name, e.organizer_email::text, e.status, e.event_date::text, p.price_minor,
              a.sent_at, l.token, l.stopped_at
         from public.events e
         join public.activation_reminders a on a.event_id = e.id and a.kind = $2
         join public.activation_reminder_links l on l.event_id = e.id
         join public.packages p on p.code = 'complete'
        where e.id = $1`,
      [eventId, kind],
    );
    if (!row || row.status !== "awaiting_activation" || row.sent_at !== null || row.stopped_at !== null) return;
    if (row.name === null || row.organizer_email === null) return;
    // Evenimentul a trecut cât mesajul a stat în coadă: mementoul nu mai are rost.
    if (row.event_date <= localDay.format(new Date())) return;

    const stopUrl = new URL(`/reminders?token=${encodeURIComponent(row.token)}`, config.appUrl).toString();
    const email = activationReminderEmail({
      kind,
      eventName: row.name,
      eventDate: new Date(`${row.event_date}T12:00:00Z`),
      priceMinor: Number(row.price_minor),
      eventUrl: new URL(`/events/${eventId}`, config.appUrl).toString(),
      stopUrl,
    });
    await sendMail({ to: row.organizer_email, ...email, headers: { "List-Unsubscribe": `<${stopUrl}>` } });
    await query("update public.activation_reminders set sent_at = now() where event_id = $1 and kind = $2", [eventId, kind]);
    log.info({ job: "activation_reminder", event_id: eventId, kind, result: "ok" }, "memento trimis");
  },

  async onFinalFailure({ event_id: eventId, kind }) {
    await query("update public.activation_reminders set failed_at = now() where event_id = $1 and kind = $2", [eventId, kind]);
  },
};
