/** Mementourile de activare pentru un eveniment neactivat (002: FR-019a–FR-019d). */
import { APP_TIME_ZONE } from "@memories/shared";
import { emailDocument, emailStyle, escapeHtml } from "../html.ts";
import { ro } from "../messages/ro.ts";

const dateFormat = new Intl.DateTimeFormat("ro-RO", { timeZone: APP_TIME_ZONE, day: "numeric", month: "long", year: "numeric" });
const moneyFormat = new Intl.NumberFormat("ro-RO", { style: "currency", currency: "RON" });

export type ActivationReminderKind = "after_creation" | "before_event";

export function activationReminderEmail(input: {
  kind: ActivationReminderKind;
  eventName: string;
  eventDate: Date;
  priceMinor: number;
  eventUrl: string;
  stopUrl: string;
}): { subject: string; text: string; html: string } {
  const m = ro.activationReminder;
  const date = dateFormat.format(input.eventDate);
  const price = moneyFormat.format(input.priceMinor / 100);
  const subject =
    input.kind === "after_creation" ? m.afterCreation.subject(input.eventName) : m.beforeEvent.subject(input.eventName, date);
  const intro =
    input.kind === "after_creation" ? m.afterCreation.intro(input.eventName, date) : m.beforeEvent.intro(input.eventName, date);
  const why = input.kind === "after_creation" ? m.afterCreation.why : m.beforeEvent.why;

  const lines = [ro.greeting, "", intro, "", why, "", m.howTo(price), "", `${m.open}: ${input.eventUrl}`, "", `${m.stop}: ${input.stopUrl}`];
  const html = emailDocument(`<p style="${emailStyle.p}">${escapeHtml(ro.greeting)}</p>
<p style="${emailStyle.p}">${escapeHtml(intro)}</p>
<p style="${emailStyle.p}">${escapeHtml(why)}</p>
<p style="${emailStyle.p}">${escapeHtml(m.howTo(price))}</p>
<p style="${emailStyle.p}"><a href="${escapeHtml(input.eventUrl)}" style="${emailStyle.button}">${escapeHtml(m.open)}</a></p>
<p style="${emailStyle.muted}">${escapeHtml(m.stop)}: <a href="${escapeHtml(input.stopUrl)}" style="${emailStyle.link}">${escapeHtml(input.stopUrl)}</a></p>`);
  return { subject, text: lines.join("\n"), html };
}
