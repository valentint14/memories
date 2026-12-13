import { afterEach, describe, expect, it } from "vitest";
import { query } from "../src/db.ts";
import { resetTransport } from "../src/email/transport.ts";
import { clientEventNotice } from "../src/jobs/client-event-notice.ts";
import { createEvent, ctx, randomEmail } from "./support.ts";

// Emailul către client după ce administratorul i-a creat un eveniment.
const MAILPIT = process.env.MAILPIT_URL ?? `http://${process.env.SMTP_HOST ?? "127.0.0.1"}:54324`;

async function mailsTo(address: string): Promise<{ ID: string; Subject: string }[]> {
  const res = await fetch(`${MAILPIT}/api/v1/search?query=${encodeURIComponent(`to:"${address}"`)}`);
  return ((await res.json()) as { messages: { ID: string; Subject: string }[] }).messages;
}

async function message(id: string): Promise<{ Text: string; HTML: string }> {
  const res = await fetch(`${MAILPIT}/api/v1/message/${id}`);
  return (await res.json()) as { Text: string; HTML: string };
}

afterEach(() => {
  resetTransport();
});

describe("client_event_notice", () => {
  it("trimite clientului evenimentul, perioada, data ștergerii și linkurile către termeni", async () => {
    const email = randomEmail("client-notice");
    const event = await createEvent({ organizerEmail: email });
    await query("update public.events set name = $2 where id = $1", [event.id, "Nunta <Ana> & Mihai"]);

    await clientEventNotice.run({ type: "client_event_notice", event_id: event.id }, ctx);

    const [mail] = await mailsTo(email);
    expect(mail?.Subject).toBe("Evenimentul „Nunta <Ana> & Mihai” a fost creat pentru tine");
    const { Text: text, HTML: html } = await message(mail?.ID ?? "");
    expect(text).toContain("Nunta <Ana> & Mihai");
    expect(text).toContain("accepți termenii și condițiile");
    expect(text).toContain("/terms");
    expect(text).toContain("/privacy");
    expect(text).toContain(`/login?next=${encodeURIComponent(`/events/${event.id}`)}`);
    // Numele din HTML e escapat.
    expect(html).not.toContain("<Ana>");
    expect(html).toContain("&#60;Ana&#62;");
  });

  it("nu mai amintește de termeni unui client care i-a acceptat deja", async () => {
    const email = randomEmail("client-accepted");
    const event = await createEvent({ organizerEmail: email });
    await query(
      `insert into public.terms_acceptances (email, document_kind, version)
       select $1, d.kind, d.version from public.current_legal_versions() d where d.kind = 'terms'`,
      [email],
    );

    await clientEventNotice.run({ type: "client_event_notice", event_id: event.id }, ctx);

    const [mail] = await mailsTo(email);
    const { Text: text } = await message(mail?.ID ?? "");
    expect(text).not.toContain("accepți termenii");
    expect(text).not.toContain("/terms");
  });

  it("nu trimite nimic pentru un eveniment șters între timp", async () => {
    const email = randomEmail("client-gone");
    const event = await createEvent({ organizerEmail: email });
    await query("delete from public.events where id = $1", [event.id]);

    await clientEventNotice.run({ type: "client_event_notice", event_id: event.id }, ctx);

    expect(await mailsTo(email)).toHaveLength(0);
  });
});
