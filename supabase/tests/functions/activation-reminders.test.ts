import { afterAll, describe, expect, it } from "vitest";
import { activateForTest, adminClient, anonClient, closePool, organizerClient, randomEmail, serviceClient, sql } from "../support/clients.ts";

// Mementourile de activare (002: FR-019a–FR-019d): cel mult două, înainte de eveniment, doar ziua.
afterAll(closePool);

/** Ziua locală (Europe/Bucharest) de azi plus `offset` zile, ca `YYYY-MM-DD`. */
async function day(offset: number): Promise<string> {
  const [row] = await sql<{ d: string }>("select ((now() at time zone 'Europe/Bucharest')::date + $1::int)::text as d", [offset]);
  return row?.d ?? "";
}

/** Un moment local (ora României) dintr-o zi dată, ca `timestamptz`. */
async function at(date: string, time = "12:00"): Promise<string> {
  const [row] = await sql<{ ts: Date }>("select (($1::date + $2::time) at time zone 'Europe/Bucharest') as ts", [date, time]);
  return row?.ts.toISOString() ?? "";
}

/** Eveniment `awaiting_activation`, cu momentul confirmării adresei la 09:00 în ziua `sinceDay`. */
async function awaitingEvent(eventDate: string, sinceDay: string): Promise<string> {
  const [row] = await sql<{ id: string }>(
    `insert into public.events (name, event_date, organizer_email, origin, status, pending_purge_at)
     values ('Cu mementouri', $1::date, $2, 'self_service', 'awaiting_activation', now() + interval '60 days')
     returning id`,
    [eventDate, randomEmail("reminder")],
  );
  const eventId = row?.id ?? "";
  await sql(
    `insert into public.event_status_changes (event_id, from_status, to_status, source, created_at)
     values ($1, null, 'awaiting_activation', 'organizer', $2)`,
    [eventId, await at(sinceDay, "09:00")],
  );
  return eventId;
}

async function enqueue(now: string): Promise<number> {
  const [row] = await sql<{ n: number }>("select public.enqueue_activation_reminders($1) as n", [now]);
  return row?.n ?? 0;
}

async function kinds(eventId: string): Promise<string[]> {
  const rows = await sql<{ kind: string }>(
    "select message->>'kind' as kind from pgmq.q_media_jobs where message->>'type' = 'activation_reminder' and message->>'event_id' = $1 order by msg_id",
    [eventId],
  );
  return rows.map((r) => r.kind);
}

describe("enqueue_activation_reminders", () => {
  it("trimite mementoul de după creare la 24 de ore, apoi pe cel cu 7 zile înainte, fiecare o dată", async () => {
    const eventDay = await day(30);
    const eventId = await awaitingEvent(eventDay, await day(0));

    await enqueue(await at(await day(0), "19:00"));
    expect(await kinds(eventId)).toEqual([]);

    await enqueue(await at(await day(1)));
    await enqueue(await at(await day(1), "15:00"));
    expect(await kinds(eventId)).toEqual(["after_creation"]);

    await enqueue(await at(await day(22)));
    expect(await kinds(eventId)).toEqual(["after_creation"]);
    await enqueue(await at(await day(23)));
    await enqueue(await at(await day(24)));
    expect(await kinds(eventId)).toEqual(["after_creation", "before_event"]);

    const [link] = await sql<{ token: string }>("select token from public.activation_reminder_links where event_id = $1", [eventId]);
    expect(link?.token).toMatch(/^[A-Za-z0-9_-]{22}$/);
  });

  it("pentru un eveniment creat cu mai puțin de 7 zile înainte, al doilea memento pleacă cu 3 zile înainte, nu a doua zi după primul", async () => {
    const eventId = await awaitingEvent(await day(5), await day(0));

    await enqueue(await at(await day(1)));
    expect(await kinds(eventId)).toEqual(["after_creation"]);
    await enqueue(await at(await day(2)));
    expect(await kinds(eventId)).toEqual(["after_creation"]);
    await enqueue(await at(await day(3)));
    expect(await kinds(eventId)).toEqual(["after_creation", "before_event"]);
  });

  it("dacă fereastra de dinainte de eveniment a început, trimite doar mementoul de dinainte", async () => {
    const eventId = await awaitingEvent(await day(8), await day(0));
    await enqueue(await at(await day(1)));
    await enqueue(await at(await day(2)));
    expect(await kinds(eventId)).toEqual(["before_event"]);
  });

  it("nu trimite nimic pentru un eveniment creat cu cel mult 3 zile înainte sau după ce a trecut", async () => {
    const soon = await awaitingEvent(await day(3), await day(0));
    for (const offset of [1, 2, 3, 4]) await enqueue(await at(await day(offset)));
    expect(await kinds(soon)).toEqual([]);
  });

  it("trimite doar ziua, între 10:00 și 19:59, ora României", async () => {
    const eventId = await awaitingEvent(await day(30), await day(0));
    expect(await enqueue(await at(await day(2), "09:59"))).toBe(0);
    await enqueue(await at(await day(2), "20:00"));
    expect(await kinds(eventId)).toEqual([]);
    await enqueue(await at(await day(2), "10:00"));
    expect(await kinds(eventId)).toEqual(["after_creation"]);
  });

  it("nu trimite după ce organizatorul a oprit mementourile sau după activare", async () => {
    const stopped = await awaitingEvent(await day(30), await day(0));
    await sql("insert into public.activation_reminder_links (event_id, stopped_at) values ($1, now())", [stopped]);
    const activated = await awaitingEvent(await day(30), await day(0));
    await activateForTest(activated);

    await enqueue(await at(await day(2)));
    await enqueue(await at(await day(23)));
    expect(await kinds(stopped)).toEqual([]);
    expect(await kinds(activated)).toEqual([]);
  });
});

describe("oprirea mementourilor", () => {
  it("previzualizarea și oprirea merg doar cu tokenul, iar oprirea e idempotentă", async () => {
    const eventId = await awaitingEvent(await day(30), await day(0));
    const [link] = await sql<{ token: string }>(
      "insert into public.activation_reminder_links (event_id) values ($1) returning token",
      [eventId],
    );
    const token = link?.token ?? "";
    const service = serviceClient();

    const before = await service.rpc("activation_reminders_preview", { p_token: token });
    expect(before.data).toEqual([{ event_name: "Cu mementouri", stopped: false }]);

    expect((await service.rpc("stop_activation_reminders", { p_token: token })).data).toBe(true);
    const [first] = await sql<{ stopped_at: Date }>("select stopped_at from public.activation_reminder_links where event_id = $1", [eventId]);
    expect((await service.rpc("stop_activation_reminders", { p_token: token })).data).toBe(true);
    const [second] = await sql<{ stopped_at: Date }>("select stopped_at from public.activation_reminder_links where event_id = $1", [eventId]);
    expect(second?.stopped_at.getTime()).toBe(first?.stopped_at.getTime());

    const after = await service.rpc("activation_reminders_preview", { p_token: token });
    expect(after.data).toEqual([{ event_name: "Cu mementouri", stopped: true }]);
    expect((await service.rpc("stop_activation_reminders", { p_token: "necunoscut-necunoscut-" })).data).toBe(false);
  });

  it("vizitatorii și organizatorii nu pot apela funcțiile și nu citesc tabelele", async () => {
    const organizer = await organizerClient(randomEmail("reminder-rls"));
    for (const client of [anonClient(), organizer]) {
      expect((await client.rpc("stop_activation_reminders", { p_token: "x" })).error).not.toBeNull();
      expect((await client.rpc("activation_reminders_preview", { p_token: "x" })).error).not.toBeNull();
      expect((await client.rpc("enqueue_activation_reminders", {})).error).not.toBeNull();
    }
    const { data } = await organizer.from("activation_reminders").select("event_id");
    expect(data ?? []).toEqual([]);
    expect((await organizer.from("activation_reminder_links").select("token")).error).not.toBeNull();
  });

  it("administratorul vede mementourile și oprirea, dar nu și tokenul", async () => {
    const eventId = await awaitingEvent(await day(30), await day(0));
    await enqueue(await at(await day(2)));
    await sql("update public.activation_reminder_links set stopped_at = now() where event_id = $1", [eventId]);
    const { client } = await adminClient({ aal2: true });

    const reminders = await client.from("activation_reminders").select("kind").eq("event_id", eventId);
    expect(reminders.data).toEqual([{ kind: "after_creation" }]);
    const link = await client.from("activation_reminder_links").select("stopped_at").eq("event_id", eventId).single();
    expect(link.data?.stopped_at).not.toBeNull();
    expect((await client.from("activation_reminder_links").select("token").eq("event_id", eventId)).error).not.toBeNull();
  });
});
