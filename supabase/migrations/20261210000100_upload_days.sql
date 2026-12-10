-- Încărcările se închid în funcție de opțiunea de păstrare aleasă: fiecare opțiune are
-- `upload_days` (zile după data evenimentului în care invitații pot încărca). Până acum regula
-- era fixă: sfârșitul zilei de după eveniment, adică `upload_days = 1`, valoarea implicită.
-- Evenimentele deja active își păstrează `upload_ends_at`; regula se aplică la activare, iar la
-- schimbarea datei de către organizator (self-service) se folosește opțiunea evenimentului.

alter table public.retention_options
  add column upload_days int not null default 1 check (upload_days between 1 and 90);

-- Activarea: sfârșitul uploadului = sfârșitul zilei „max(data evenimentului, azi) + upload_days”
-- (adică miezul nopții de după acea zi), cu opțiunea din plată sau, la activarea de către admin,
-- cu cea inclusă în pachet.
do $$
declare
  def text;
  patched text;
begin
  def := pg_get_functiondef('public.activate_event(uuid, public.status_change_source, text, text, uuid)'::regprocedure);
  patched := replace(def,
    $q$v_end := greatest(e.event_date, (now() at time zone 'Europe/Bucharest')::date) + 2;$q$,
    $q$v_end := greatest(e.event_date, (now() at time zone 'Europe/Bucharest')::date) + 1
         + coalesce((select ro.upload_days from public.retention_options ro
                      where ro.id = case when p_payment_id is null then pkg.retention_option_id else pay.retention_option_id end), 1);$q$);
  if patched = def then
    raise exception 'activate_event: expresia sfârșitului uploadului nu a fost găsită';
  end if;
  execute patched;

  def := pg_get_functiondef('public.organizer_update_event(uuid, text, date)'::regprocedure);
  patched := replace(def,
    $q$::date) + 2)::timestamp$q$,
    $q$::date) + 1 + coalesce((select ro.upload_days from public.retention_options ro where ro.id = e.retention_option_id), 1))::timestamp$q$);
  if patched = def then
    raise exception 'organizer_update_event: expresia sfârșitului uploadului nu a fost găsită';
  end if;
  execute patched;
end;
$$;

-- Ca în 20261002000450, plus ultima zi de încărcare pentru fiecare opțiune.
drop function public.activation_quote(uuid);

create function public.activation_quote(p_event_id uuid)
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
           (((v_day + 1 + ro.upload_days)::timestamp + make_interval(months => ro.months)) at time zone 'Europe/Bucharest'),
           ro.id = pkg.retention_option_id,
           v_day + ro.upload_days
      from public.retention_options ro
     where ro.active
     order by ro.months;
end;
$$;

revoke execute on function public.activation_quote(uuid) from public, anon;
grant execute on function public.activation_quote(uuid) to authenticated;

-- Ca în 20261007000100, plus ultima zi de încărcare pentru fiecare opțiune.
drop function public.discount_quote(uuid, text, extensions.citext, text, int);

create function public.discount_quote(p_event_id uuid, p_code text, p_email extensions.citext, p_ip_hash text, p_ip_limit int)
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
           (((v_day + 1 + ro.upload_days)::timestamp + make_interval(months => ro.months)) at time zone 'Europe/Bucharest'),
           ro.id = pkg.retention_option_id,
           public.format_discount_code(c.code), null::text,
           v_day + ro.upload_days
      from public.retention_options ro
     where ro.active
     order by ro.months;
end;
$$;

revoke execute on function public.discount_quote(uuid, text, extensions.citext, text, int) from public, anon, authenticated;
grant execute on function public.discount_quote(uuid, text, extensions.citext, text, int) to service_role;
