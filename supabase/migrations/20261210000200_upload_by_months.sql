-- Încărcările și păstrarea durează cât opțiunea aleasă: pachetul de N luni = fișierele se pot
-- încărca și se păstrează N luni de la data evenimentului (sau de la activare, dacă evenimentul a
-- trecut deja), apoi se șterg. Regula e pentru evenimentele self-service; cele create de admin
-- își păstrează fereastra setată manual și păstrarea numărată de la sfârșitul ei.
-- Înlocuiește `upload_days` din 20261210000100 (nu mai e nevoie de o setare separată).

alter table public.retention_options drop column upload_days;

-- Ultima zi de încărcare: max(data evenimentului, ziua de activare) + luni calendaristice.
create function public.upload_last_day(p_event_date date, p_activated_on date, p_months int)
returns date
language sql
immutable
set search_path = ''
as $$
  select (greatest(p_event_date, p_activated_on) + make_interval(months => p_months))::date;
$$;

do $$
declare
  def text;
  patched text;
begin
  -- Activarea: încărcările se închid la miezul nopții de după ultima zi.
  def := pg_get_functiondef('public.activate_event(uuid, public.status_change_source, text, text, uuid)'::regprocedure);
  patched := regexp_replace(def, 'v_end := greatest\(e\.event_date[^;]*;',
    $q$v_end := public.upload_last_day(e.event_date, (now() at time zone 'Europe/Bucharest')::date,
           case when p_payment_id is null
                then (select ro.months from public.retention_options ro where ro.id = pkg.retention_option_id)
                else pay.retention_months end) + 1;$q$);
  if patched = def then
    raise exception 'activate_event: expresia sfârșitului uploadului nu a fost găsită';
  end if;
  execute patched;

  -- Schimbarea datei de către organizator.
  def := pg_get_functiondef('public.organizer_update_event(uuid, text, date)'::regprocedure);
  patched := regexp_replace(def, 'v_end := \(greatest\(p_event_date[^;]*;',
    $q$v_end := (public.upload_last_day(p_event_date, (e.activated_at at time zone 'Europe/Bucharest')::date, e.retention_months) + 1)::timestamp
             at time zone 'Europe/Bucharest';$q$);
  if patched = def then
    raise exception 'organizer_update_event: expresia sfârșitului uploadului nu a fost găsită';
  end if;
  execute patched;

  -- Data ștergerii: la evenimentele self-service coincide cu închiderea încărcărilor, iar
  -- schimbarea opțiunii mută și închiderea încărcărilor.
  def := pg_get_functiondef('public.compute_purge_at()'::regprocedure);
  patched := regexp_replace(def, 'new\.purge_at := \(\(new\.upload_ends_at[^;]*;',
    $q$if new.origin = 'self_service' then
    if tg_op = 'UPDATE' and new.activated_at is not null
       and new.retention_option_id is distinct from old.retention_option_id then
      new.upload_ends_at := (public.upload_last_day(new.event_date, (new.activated_at at time zone 'Europe/Bucharest')::date, new.retention_months) + 1)::timestamp
                            at time zone 'Europe/Bucharest';
    end if;
    new.purge_at := new.upload_ends_at;
  else
    new.purge_at := ((new.upload_ends_at at time zone 'Europe/Bucharest')
                     + make_interval(months => new.retention_months))
                    at time zone 'Europe/Bucharest';
  end if;$q$);
  if patched = def then
    raise exception 'compute_purge_at: expresia datei de ștergere nu a fost găsită';
  end if;
  execute patched;

  -- Rambursarea prelungirii: „revenirea e sigură” se judecă după data de ștergere a opțiunii vechi.
  def := pg_get_functiondef('public.refund_extension_effect(public.payments)'::regprocedure);
  patched := regexp_replace(def,
    'or \(\(e\.upload_ends_at at time zone ''Europe/Bucharest''\) \+ make_interval\(months => pay\.previous_retention_months\)\)\s+at time zone ''Europe/Bucharest'' <= now\(\) \+ interval ''7 days''',
    $q$or (case when e.origin = 'self_service' and e.activated_at is not null
              then (public.upload_last_day(e.event_date, (e.activated_at at time zone 'Europe/Bucharest')::date, pay.previous_retention_months) + 1)::timestamp
                   at time zone 'Europe/Bucharest'
              else ((e.upload_ends_at at time zone 'Europe/Bucharest') + make_interval(months => pay.previous_retention_months))
                   at time zone 'Europe/Bucharest' end) <= now() + interval '7 days'$q$);
  if patched = def then
    raise exception 'refund_extension_effect: condiția nu a fost găsită';
  end if;
  execute patched;
end;
$$;

-- Oferta de prelungire: data ștergerii pentru fiecare opțiune, după aceeași regulă.
create or replace function public.retention_quote(p_event_id uuid)
returns table (
  option_id uuid, months int, surcharge_minor bigint, final_price_minor bigint, purge_at timestamptz, selectable boolean
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  e public.events;
begin
  select * into e from public.events ev
   where ev.id = p_event_id
     and (public.is_admin() or ev.organizer_email = (auth.jwt() ->> 'email')::extensions.citext);
  if not found then
    perform public.raise_app_error('FORBIDDEN');
  end if;
  return query
    select ro.id, ro.months, ro.surcharge_minor, e.base_price_minor + ro.surcharge_minor,
           case when e.origin = 'self_service' and e.activated_at is not null
                then (public.upload_last_day(e.event_date, (e.activated_at at time zone 'Europe/Bucharest')::date, ro.months) + 1)::timestamp
                     at time zone 'Europe/Bucharest'
                else ((e.upload_ends_at at time zone 'Europe/Bucharest') + make_interval(months => ro.months))
                     at time zone 'Europe/Bucharest' end,
           e.status = 'active' and ro.months > e.retention_months
      from public.retention_options ro
     where ro.active
     order by ro.months;
end;
$$;

-- Ca în 20261210000100: încărcările și păstrarea durează `months` luni de la data evenimentului.
create or replace function public.activation_quote(p_event_id uuid)
returns table (
  option_id uuid, months int, surcharge_minor bigint, amount_minor bigint, purge_at timestamptz,
  included boolean, upload_last_day date
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  e public.events;
  pkg public.packages;
  v_day date;
begin
  select * into e from public.events ev
   where ev.id = p_event_id
     and ev.organizer_email = (auth.jwt() ->> 'email')::extensions.citext;
  if not found or e.status <> 'awaiting_activation' then
    return;
  end if;
  select * into pkg from public.packages p where p.code = 'complete';
  v_day := greatest(e.event_date, (now() at time zone 'Europe/Bucharest')::date);
  return query
    select ro.id, ro.months, ro.surcharge_minor, pkg.price_minor + ro.surcharge_minor,
           ((public.upload_last_day(v_day, v_day, ro.months) + 1)::timestamp at time zone 'Europe/Bucharest'),
           ro.id = pkg.retention_option_id,
           public.upload_last_day(v_day, v_day, ro.months)
      from public.retention_options ro
     where ro.active
     order by ro.months;
end;
$$;

revoke execute on function public.activation_quote(uuid) from public, anon;
grant execute on function public.activation_quote(uuid) to authenticated;

-- Ca în 20261210000100: încărcările și păstrarea durează `months` luni de la data evenimentului.
create or replace function public.discount_quote(p_event_id uuid, p_code text, p_email extensions.citext, p_ip_hash text, p_ip_limit int)
returns table (
  option_id uuid, months int, full_amount_minor bigint, discount_minor bigint, amount_minor bigint,
  purge_at timestamptz, included boolean, code text, error text, upload_last_day date
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  e public.events;
  c public.discount_codes;
  v_email extensions.citext := p_email;
  v_open uuid;
  v_ok boolean;
  pkg public.packages;
  v_day date;
begin
  select * into e from public.events ev where ev.id = p_event_id and ev.organizer_email = v_email;
  if not found or e.status <> 'awaiting_activation' then
    return;
  end if;

  v_ok := public.check_rate_limit('discount:email:' || encode(extensions.digest(lower(v_email::text), 'sha256'), 'hex'), 10, interval '1 hour');
  if p_ip_hash is not null then
    v_ok := public.check_rate_limit('discount:ip:' || p_ip_limit || ':' || p_ip_hash, p_ip_limit, interval '1 hour') and v_ok;
  end if;
  if not v_ok then
    return query select null::uuid, null::int, null::bigint, null::bigint, null::bigint, null::timestamptz, null::boolean, null::text, 'RATE_LIMITED'::text, null::date;
    return;
  end if;

  select * into c from public.discount_codes dc where dc.code = public.normalize_discount_code(p_code);
  select p.id into v_open from public.payments p
   where p.event_id = p_event_id and p.purpose = 'activation' and p.status = 'open';
  begin
    perform public.check_discount_code(c, v_email, v_open);
  exception when raise_exception then
    return query select null::uuid, null::int, null::bigint, null::bigint, null::bigint, null::timestamptz, null::boolean, null::text, sqlerrm, null::date;
    return;
  end;

  insert into public.discount_applications (event_id, discount_code_id) values (p_event_id, c.id)
  on conflict (event_id) do update set discount_code_id = excluded.discount_code_id, applied_at = now();

  select * into pkg from public.packages p where p.code = 'complete';
  v_day := greatest(e.event_date, (now() at time zone 'Europe/Bucharest')::date);
  return query
    select ro.id, ro.months, pkg.price_minor + ro.surcharge_minor,
           public.discount_amount(c, pkg.price_minor + ro.surcharge_minor),
           pkg.price_minor + ro.surcharge_minor - public.discount_amount(c, pkg.price_minor + ro.surcharge_minor),
           ((public.upload_last_day(v_day, v_day, ro.months) + 1)::timestamp at time zone 'Europe/Bucharest'),
           ro.id = pkg.retention_option_id,
           public.format_discount_code(c.code), null::text,
           public.upload_last_day(v_day, v_day, ro.months)
      from public.retention_options ro
     where ro.active
     order by ro.months;
end;
$$;

revoke execute on function public.discount_quote(uuid, text, extensions.citext, text, int) from public, anon, authenticated;
grant execute on function public.discount_quote(uuid, text, extensions.citext, text, int) to service_role;
