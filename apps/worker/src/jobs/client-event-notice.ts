import { config } from "../config.ts";
import { query } from "../db.ts";
import { clientEventNoticeEmail } from "../email/templates/eveniment-creat.ts";
import { sendMail } from "../email/transport.ts";
import { log } from "../log.ts";
import type { JobHandler } from "./types.ts";

/** Emailul către client după ce administratorul i-a creat un eveniment (acceptarea termenilor la prima autentificare). */
export const clientEventNotice: JobHandler<{ type: "client_event_notice"; event_id: string }> = {
  async run({ event_id: eventId }) {
    const [event] = await query<{
      name: string | null;
      event_date: string;
      organizer_email: string | null;
      upload_starts_at: Date;
      upload_ends_at: Date;
      purge_at: Date | null;
      accepted_terms: boolean;
    }>(
      `select e.name, e.event_date::text, e.organizer_email::text, e.upload_starts_at, e.upload_ends_at, e.purge_at,
              exists (
                select 1 from public.terms_acceptances t
                 where t.email = e.organizer_email and t.document_kind = 'terms'
              ) as accepted_terms
         from public.events e
        where e.id = $1 and e.status = 'active'`,
      [eventId],
    );
    // Evenimentul șters, suspendat sau anonimizat între timp nu mai are cui să fie anunțat.
    if (!event || event.name === null || event.organizer_email === null) return;

    const mail = clientEventNoticeEmail({
      eventName: event.name,
      eventDate: new Date(`${event.event_date}T12:00:00Z`),
      uploadStartsAt: event.upload_starts_at,
      uploadEndsAt: event.upload_ends_at,
      purgeAt: event.purge_at,
      needsTerms: !event.accepted_terms,
      eventUrl: new URL(`/login?next=${encodeURIComponent(`/events/${eventId}`)}`, config.appUrl).toString(),
      termsUrl: new URL("/terms", config.appUrl).toString(),
      privacyUrl: new URL("/privacy", config.appUrl).toString(),
    });
    await sendMail({ to: event.organizer_email, ...mail });
    log.info({ job: "client_event_notice", event_id: eventId, result: "sent" }, "clientul a fost anunțat");
  },
};
