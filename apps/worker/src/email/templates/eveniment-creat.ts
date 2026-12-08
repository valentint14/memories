/** Emailul către client când administratorul îi creează un eveniment (contracts/worker-jobs.md). */
import { APP_TIME_ZONE } from "@memories/shared";
import { emailDocument, emailStyle, escapeHtml } from "../html.ts";
import { ro } from "../messages/ro.ts";

const dateFormat = new Intl.DateTimeFormat("ro-RO", { timeZone: APP_TIME_ZONE, day: "numeric", month: "long", year: "numeric" });
const dateTimeFormat = new Intl.DateTimeFormat("ro-RO", {
  timeZone: APP_TIME_ZONE,
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export function clientEventNoticeEmail(input: {
  eventName: string;
  eventDate: Date;
  uploadStartsAt: Date;
  uploadEndsAt: Date;
  purgeAt: Date | null;
  /** Adevărat dacă destinatarul nu a acceptat încă termenii: emailul îi anunță și îi leagă. */
  needsTerms: boolean;
  eventUrl: string;
  termsUrl: string;
  privacyUrl: string;
}): { subject: string; text: string; html: string } {
  const m = ro.clientEventNotice;
  const paragraphs = [
    m.intro(input.eventName, dateFormat.format(input.eventDate)),
    m.window(dateTimeFormat.format(input.uploadStartsAt), dateTimeFormat.format(input.uploadEndsAt)),
    ...(input.purgeAt === null ? [] : [m.retention(dateFormat.format(input.purgeAt))]),
    m.access,
    ...(input.needsTerms ? [m.terms] : []),
  ];
  const links = input.needsTerms
    ? [
        [m.termsLink, input.termsUrl],
        [m.privacyLink, input.privacyUrl],
      ]
    : [];
  const text = [
    ro.greeting,
    "",
    ...paragraphs.flatMap((p) => [p, ""]),
    ...links.map(([label, url]) => `${label ?? ""}: ${url ?? ""}`),
    ...(links.length > 0 ? [""] : []),
    `${m.open}: ${input.eventUrl}`,
  ].join("\n");
  const html = emailDocument(`<p style="${emailStyle.p}">${escapeHtml(ro.greeting)}</p>
${paragraphs.map((p) => `<p style="${emailStyle.p}">${escapeHtml(p)}</p>`).join("\n")}
${links.length === 0 ? "" : `<ul style="${emailStyle.list}">${links.map(([label, url]) => `<li><a href="${escapeHtml(url ?? "")}" style="${emailStyle.link}">${escapeHtml(label ?? "")}</a></li>`).join("")}</ul>\n`}<p style="${emailStyle.p}"><a href="${escapeHtml(input.eventUrl)}" style="${emailStyle.button}">${escapeHtml(m.open)}</a></p>`);
  return { subject: m.subject(input.eventName), text, html };
}
