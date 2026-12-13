-- Mementourile de activare (002: FR-019a–FR-019d): pentru un eveniment creat, dar neactivat,
-- organizatorul primește cel mult două emailuri înainte de eveniment, pe lângă avertizarea de
-- ștergere (FR-019), care rămâne neschimbată:
--
-- 1. `after_creation`: la 24 de ore după ce evenimentul a ajuns „în așteptarea activării”, dacă
--    fereastra mementoului al doilea nu a început încă;
-- 2. `before_event`: cu 7 zile înainte de eveniment sau, pentru un eveniment creat mai târziu, cu
--    3 zile înainte; nu în aceeași zi și nici a doua zi după primul memento.
--
-- Un eveniment creat cu mai puțin de 3 zile înainte de data lui nu primește mementouri. Toate pleacă
-- doar ziua (10:00–19:59, ora României), iar organizatorul le poate opri din linkul din email.

create type public.activation_reminder_kind as enum ('after_creation', 'before_event');

-- Câte un rând per memento pus în coadă: cheia primară garantează că fiecare pleacă o singură dată.
create table public.activation_reminders (
  event_id uuid not null references public.events (id) on delete cascade,
  kind public.activation_reminder_kind not null,
  enqueued_at timestamptz not null default now(),
  sent_at timestamptz,
  failed_at timestamptz,
  primary key (event_id, kind)
);

-- Linkul de oprire din email: un token aleator de 128 de biți per eveniment, fără autentificare.
create table public.activation_reminder_links (
  event_id uuid primary key references public.events (id) on delete cascade,
  token text not null unique
    default translate(encode(extensions.gen_random_bytes(16), 'base64'), '+/=', '-_'),
  stopped_at timestamptz
);

alter table public.activation_reminders enable row level security;
alter table public.activation_reminder_links enable row level security;
create policy activation_reminders_admin_select on public.activation_reminders
  for select to authenticated using (public.is_admin());
create policy activation_reminder_links_admin_select on public.activation_reminder_links
  for select to authenticated using (public.is_admin());

revoke all on table public.activation_reminders from anon, authenticated;
revoke all on table public.activation_reminder_links from anon, authenticated;
grant select on table public.activation_reminders to authenticated;
-- Administratorul vede doar dacă mementourile au fost oprite, nu și tokenul.
grant select (event_id, stopped_at) on table public.activation_reminder_links to authenticated;

create function public.enqueue_activation_reminders(p_now timestamptz default now())
returns int
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_local timestamp := p_now at time zone 'Europe/Bucharest';
  v_today date := v_local::date;
  r record;
  v_count int := 0;
begin
  if extract(hour from v_local) not between 10 and 19 then
    return 0;
  end if;

  for r in
    with candidates as (
      select e.id,
             e.event_date,
             -- Momentul de la care evenimentul așteaptă activarea (confirmarea adresei).
             coalesce(
               (select max(c.created_at) from public.event_status_changes c
                 where c.event_id = e.id and c.to_status = 'awaiting_activation'),
               e.created_at
             ) as since
        from public.events e
       where e.status = 'awaiting_activation'
         and e.event_date > v_today
         and not exists (
           select 1 from public.activation_reminder_links l
            where l.event_id = e.id and l.stopped_at is not null
         )
    ),
    windows as (
      select c.id,
             c.since,
             case when (c.since at time zone 'Europe/Bucharest')::date <= c.event_date - 7
                  then c.event_date - 7
                  else c.event_date - 3
             end as before_from
        from candidates c
       where (c.since at time zone 'Europe/Bucharest')::date < c.event_date - 3
    ),
    due as (
      select w.id, 'after_creation'::public.activation_reminder_kind as kind
        from windows w
       where w.since <= p_now - interval '24 hours'
         and v_today < w.before_from
      union all
      select w.id, 'before_event'::public.activation_reminder_kind
        from windows w
       where v_today >= w.before_from
         and not exists (
           select 1 from public.activation_reminders a
            where a.event_id = w.id and a.enqueued_at > p_now - interval '48 hours'
         )
    )
    insert into public.activation_reminders (event_id, kind, enqueued_at)
    select d.id, d.kind, p_now from due d
    on conflict (event_id, kind) do nothing
    returning event_id, kind
  loop
    insert into public.activation_reminder_links (event_id) values (r.event_id)
    on conflict (event_id) do nothing;
    perform pgmq.send('media_jobs', jsonb_build_object(
      'type', 'activation_reminder', 'event_id', r.event_id, 'kind', r.kind
    ));
    v_count := v_count + 1;
  end loop;
  return v_count;
end;
$$;

-- Pagina deschisă din linkul de oprire: numele evenimentului și dacă mementourile sunt deja oprite.
create function public.activation_reminders_preview(p_token text)
returns table (event_name text, stopped boolean)
language sql
stable
security definer
set search_path = ''
as $$
  select e.name, l.stopped_at is not null
    from public.activation_reminder_links l
    join public.events e on e.id = l.event_id
   where l.token = p_token;
$$;

-- Oprirea mementourilor unui eveniment; idempotentă. Fals dacă tokenul nu există.
create function public.stop_activation_reminders(p_token text)
returns boolean
language sql
security definer
set search_path = ''
as $$
  with stopped as (
    update public.activation_reminder_links
       set stopped_at = coalesce(stopped_at, now())
     where token = p_token
    returning 1
  )
  select exists (select 1 from stopped);
$$;

revoke execute on function public.enqueue_activation_reminders(timestamptz) from public, anon, authenticated;
grant execute on function public.enqueue_activation_reminders(timestamptz) to service_role;
revoke execute on function public.activation_reminders_preview(text) from public, anon, authenticated;
grant execute on function public.activation_reminders_preview(text) to service_role;
revoke execute on function public.stop_activation_reminders(text) from public, anon, authenticated;
grant execute on function public.stop_activation_reminders(text) to service_role;

select cron.schedule('activation-reminders', '25 * * * *', $$select public.enqueue_activation_reminders()$$);
