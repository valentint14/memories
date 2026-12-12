/** Emailurile comenzilor de cartonașe Krafted by AVIFY (006): organizatorului și administratorilor. */
import { emailDocument, emailStyle, escapeHtml } from "../html.ts";
import { ro } from "../messages/ro.ts";

const moneyFormat = new Intl.NumberFormat("ro-RO", { style: "currency", currency: "RON" });
const FORMAT = { a6: "A6 (105×148 mm)", "7x9": "7×9 cm" } as const;
const BACKGROUND = { alb: "alb", crem: "crem" } as const;

export interface PrintOrderMail {
  eventName: string;
  quantity: number;
  format: "a6" | "7x9";
  background: "alb" | "crem";
  amountMinor: number;
  shipping: string[];
}

function list(rows: [string, string][]): { text: string[]; html: string } {
  return {
    text: rows.map(([k, v]) => `${k}: ${v}`),
    html: `<ul style="${emailStyle.list}">${rows.map(([k, v]) => `<li><strong>${escapeHtml(k)}:</strong> ${escapeHtml(v)}</li>`).join("")}</ul>`,
  };
}

/** Organizatorului: comanda plătită sau expediată (cu AWB, dacă există). */
export function printOrderCustomerEmail(
  kind: "paid" | "shipped",
  input: PrintOrderMail & { tracking: string | null; pageUrl: string },
): { subject: string; text: string; html: string } {
  const m = ro.printOrder;
  const intro = kind === "paid" ? m.paid(input.quantity, moneyFormat.format(input.amountMinor / 100)) : m.shipped;
  const rows = list([
    [m.quantity, String(input.quantity)],
    [m.format, FORMAT[input.format]],
    [m.background, BACKGROUND[input.background]],
    [m.shipTo, input.shipping.join(", ")],
  ]);
  const extra = [...(kind === "shipped" && input.tracking !== null ? [m.tracking(input.tracking)] : []), ...(kind === "paid" ? [m.receipt] : [])];
  const text = [ro.greeting, "", intro, "", ...rows.text, "", ...extra.flatMap((p) => [p, ""]), `${m.open}: ${input.pageUrl}`].join("\n");
  const html = emailDocument(`<p style="${emailStyle.p}">${escapeHtml(ro.greeting)}</p>
<p style="${emailStyle.p}">${escapeHtml(intro)}</p>
${rows.html}
${extra.map((p) => `<p style="${emailStyle.p}">${escapeHtml(p)}</p>`).join("\n")}
<p style="${emailStyle.p}"><a href="${escapeHtml(input.pageUrl)}" style="${emailStyle.button}">${escapeHtml(m.open)}</a></p>`);
  return { subject: kind === "paid" ? m.subjectPaid(input.eventName) : m.subjectShipped(input.eventName), text, html };
}

/** Administratorilor (echipa Krafted): comandă de tipărit, de rambursat sau contestată. */
export function printOrderAdminEmail(
  kind: "paid" | "refund_due" | "dispute",
  input: PrintOrderMail & { organizerEmail: string; phone: string; reference: string; adminUrl: string },
): { subject: string; text: string; html: string } {
  const m = ro.printOrder;
  const rows = list([
    [m.organizer, input.organizerEmail],
    [m.amount, moneyFormat.format(input.amountMinor / 100)],
    [m.quantity, String(input.quantity)],
    [m.format, FORMAT[input.format]],
    [m.background, BACKGROUND[input.background]],
    [m.shipTo, input.shipping.join(", ")],
    [m.phone, input.phone],
    [m.reference, input.reference],
  ]);
  const intro = m.adminIntro[kind];
  const text = [intro, "", ...rows.text, "", `${m.adminOpen}: ${input.adminUrl}`].join("\n");
  const html = emailDocument(`<p style="${emailStyle.p}">${escapeHtml(intro)}</p>
${rows.html}
<p style="${emailStyle.p}"><a href="${escapeHtml(input.adminUrl)}" style="${emailStyle.button}">${escapeHtml(m.adminOpen)}</a></p>`);
  return { subject: m.adminSubject(kind, input.eventName), text, html };
}
