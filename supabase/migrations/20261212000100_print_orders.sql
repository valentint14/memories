-- Cartonașele cu cod QR tipărite de Krafted by AVIFY (006: spec.md). Organizatorul unui eveniment
-- plătit își face cartonașul în pagina evenimentului și îl poate comanda tipărit: 30 lei transportul
-- și împachetatul, cu 50 / 75 / 100 de cartonașe incluse (pachetul de 1 / 3 / 6 luni), 1 leu fiecare
-- cartonaș în plus și 0,50 lei pe cartonaș pentru fundalul crem (și pe cele incluse).
-- Suma se calculează și se îngheață aici; aplicația web doar creează sesiunea Stripe Checkout.
-- Scrierea doar prin funcții; citirea directă doar pentru administratori (constituția III).

create type public.print_order_status as enum ('open', 'paid', 'shipped', 'failed', 'expired', 'refund_due');

-- Prețurile, în bani (RON × 100). Aplicația le oglindește în apps/web/lib/card/pricing.ts; suma
-- așteptată trimisă de client e verificată (PRICE_CHANGED), deci o diferență nu poate trece neobservată.
create function public.print_included_cards(p_retention_months int)
returns int
language sql
immutable
set search_path = ''
as $$
  select case when p_retention_months <= 1 then 50 when p_retention_months <= 3 then 75 else 100 end;
$$;

create function public.print_order_amount(p_quantity int, p_included int, p_cream boolean)
returns bigint
language sql
immutable
set search_path = ''
as $$
  select 3000::bigint
       + 100::bigint * greatest(p_quantity - p_included, 0)
       + case when p_cream then 50::bigint * p_quantity else 0 end;
$$;

create table public.print_orders (
  id uuid primary key default gen_random_uuid(),
  -- Rândul rămâne după ștergerea evenimentului, pentru facturare.
  event_id uuid references public.events (id) on delete set null,
  event_name text,
  organizer_email extensions.citext,
  created_by uuid references auth.users (id) on delete set null,

  -- Cartonașul: aceleași alegeri ca în editor; codul QR e mereu cel al evenimentului.
  card_format text not null constraint print_orders_format check (card_format in ('a6', '7x9')),
  background text not null constraint print_orders_background check (background in ('alb', 'crem')),
  design jsonb not null,
  quantity int not null constraint print_orders_quantity check (quantity between 1 and 500),
  included_quantity int not null check (included_quantity >= 0),

  -- Livrarea (doar în România).
  ship_name text,
  ship_phone text,
  ship_address text,
  ship_city text,
  ship_county text,
  ship_postal_code text,
  ship_notes text,

  shipping_minor bigint not null check (shipping_minor >= 0),
  extra_minor bigint not null check (extra_minor >= 0),
  cream_minor bigint not null check (cream_minor >= 0),
  amount_minor bigint not null constraint print_orders_amount check (amount_minor > 0),
  currency text not null default 'ron' constraint print_orders_currency check (currency = 'ron'),
  constraint print_orders_amount_sum check (amount_minor = shipping_minor + extra_minor + cream_minor),

  status public.print_order_status not null default 'open',
  stripe_session_id text unique,
  stripe_payment_intent_id text unique,
  checkout_url text,
  expires_at timestamptz not null,
  -- Bifa „produs personalizat, fără drept de retragere” (OUG 34/2014, art. 16 lit. c).
  personalized_ack_at timestamptz not null,
  paid_at timestamptz,
  shipped_at timestamptz,
  tracking text check (tracking is null or char_length(tracking) between 1 and 120),
  refund_reason text check (refund_reason is null or refund_reason in ('DUPLICATE_ORDER', 'EVENT_NOT_ACTIVE', 'EVENT_DELETED')),
  refunded_minor bigint not null default 0,
  refunded_at timestamptz,
  disputed_at timestamptz,
  billing_name text,
  billing_address jsonb,
  billing_company text,
  billing_tax_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint print_orders_paid_complete check (
    status not in ('paid', 'shipped', 'refund_due') or (paid_at is not null and stripe_payment_intent_id is not null)
  ),
  constraint print_orders_shipped_complete check (status <> 'shipped' or shipped_at is not null),
  constraint print_orders_refund_reason check (status <> 'refund_due' or refund_reason is not null),
  constraint print_orders_refunded_range check (refunded_minor between 0 and amount_minor),
  -- Datele de livrare lipsesc doar după anonimizare (evenimentul anonimizat, emailul golit).
  constraint print_orders_shipping_until_anonymized check (
    organizer_email is null
    or (ship_name is not null and ship_phone is not null and ship_address is not null
        and ship_city is not null and ship_county is not null and ship_postal_code is not null)
  )
);

-- O singură comandă deschisă per eveniment și cel mult una plătită (a doua plată reușită devine `refund_due`).
create unique index print_orders_one_open on public.print_orders (event_id) where status = 'open';
create unique index print_orders_one_paid on public.print_orders (event_id) where status in ('paid', 'shipped');
create index print_orders_event_idx on public.print_orders (event_id, created_at);
create index print_orders_status_idx on public.print_orders (status, paid_at);

create trigger print_orders_updated_at
  before update on public.print_orders
  for each row execute function public.set_updated_at();

alter table public.print_orders enable row level security;
create policy print_orders_admin_select on public.print_orders
  for select to authenticated using (public.is_admin());

revoke all on table public.print_orders from anon, authenticated;
grant select on table public.print_orders to authenticated;

-- Validarea cartonașului: varianta și textele din editor (lungimile ca în câmpurile lui).
create function public.print_design_valid(p jsonb)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select jsonb_typeof(p) = 'object'
     and (select count(*) from jsonb_object_keys(p) k where k not in ('variant', 'name', 'date', 'text')) = 0
     and p ->> 'variant' in ('clasic', 'amuzant', 'varstnici')
     and jsonb_typeof(p -> 'name') = 'string' and char_length(btrim(p ->> 'name')) between 1 and 40
     and jsonb_typeof(p -> 'date') = 'string' and char_length(p ->> 'date') <= 24
     and jsonb_typeof(p -> 'text') = 'string' and char_length(p ->> 'text') <= 110;
$$;

-- Organizatorul pregătește comanda: eveniment propriu, activ și neexpirat; suma calculată aici și
-- comparată cu cea afișată. O comandă deschisă anterior se închide (sesiunea ei se expiră la Stripe).
create function public.prepare_print_order(
  p_event_id uuid,
  p_format text,
  p_background text,
  p_quantity int,
  p_design jsonb,
  p_shipping jsonb,
  p_expected_amount_minor bigint,
  p_personalized_ack boolean
)
returns table (order_id uuid, amount_minor bigint, expires_at timestamptz, replaced_session_id text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  e public.events;
  open_order public.print_orders;
  v_included int;
  v_amount bigint;
  v_expires timestamptz;
  v_replaced text;
  v_id uuid;
  s_name text := btrim(coalesce(p_shipping ->> 'name', ''));
  s_phone text := regexp_replace(coalesce(p_shipping ->> 'phone', ''), '[\s.()-]', '', 'g');
  s_address text := btrim(coalesce(p_shipping ->> 'address', ''));
  s_city text := btrim(coalesce(p_shipping ->> 'city', ''));
  s_county text := btrim(coalesce(p_shipping ->> 'county', ''));
  s_postal text := btrim(coalesce(p_shipping ->> 'postalCode', ''));
  s_notes text := nullif(btrim(coalesce(p_shipping ->> 'notes', '')), '');
begin
  select * into e from public.events ev
   where ev.id = p_event_id
     and ev.organizer_email = (auth.jwt() ->> 'email')::extensions.citext
   for update;
  if not found or e.status <> 'active' or e.purge_at is null or e.purge_at <= now() then
    perform public.raise_app_error('PRINT_NOT_ALLOWED');
  end if;
  if exists (select 1 from public.print_orders o where o.event_id = p_event_id and o.status in ('paid', 'shipped')) then
    perform public.raise_app_error('PRINT_ORDER_EXISTS');
  end if;

  if p_personalized_ack is distinct from true
     or p_format is null or p_format not in ('a6', '7x9')
     or p_background is null or p_background not in ('alb', 'crem')
     or p_quantity is null or p_quantity not between 1 and 500
     or not coalesce(public.print_design_valid(p_design), false)
     or char_length(s_name) not between 3 and 80
     or s_phone !~ '^(\+?40|0)7[0-9]{8}$'
     or char_length(s_address) not between 5 and 200
     or char_length(s_city) not between 2 and 60
     or char_length(s_county) not between 2 and 40
     or s_postal !~ '^[0-9]{6}$'
     or char_length(coalesce(s_notes, '')) > 200 then
    perform public.raise_app_error('VALIDATION');
  end if;

  v_included := public.print_included_cards(e.retention_months);
  v_amount := public.print_order_amount(p_quantity, v_included, p_background = 'crem');
  if v_amount <> p_expected_amount_minor then
    perform public.raise_app_error('PRICE_CHANGED', jsonb_build_object('amountMinor', v_amount));
  end if;

  -- Stripe cere o expirare între 30 de minute și strict sub 24 h.
  v_expires := now() + interval '23 hours';

  select * into open_order from public.print_orders o where o.event_id = p_event_id and o.status = 'open' for update;
  if found then
    update public.print_orders set status = 'expired', checkout_url = null where id = open_order.id;
    v_replaced := open_order.stripe_session_id;
  end if;

  insert into public.print_orders (
    event_id, event_name, organizer_email, created_by, card_format, background, design, quantity, included_quantity,
    ship_name, ship_phone, ship_address, ship_city, ship_county, ship_postal_code, ship_notes,
    shipping_minor, extra_minor, cream_minor, amount_minor, expires_at, personalized_ack_at
  ) values (
    e.id, e.name, e.organizer_email, auth.uid(), p_format, p_background,
    jsonb_build_object('variant', p_design ->> 'variant', 'name', btrim(p_design ->> 'name'), 'date', btrim(p_design ->> 'date'), 'text', btrim(p_design ->> 'text')),
    p_quantity, v_included,
    s_name, s_phone, s_address, s_city, s_county, s_postal, s_notes,
    3000, 100::bigint * greatest(p_quantity - v_included, 0), case when p_background = 'crem' then 50::bigint * p_quantity else 0 end,
    v_amount, v_expires, now()
  )
  returning id into v_id;

  return query select v_id, v_amount, v_expires, v_replaced;
end;
$$;

-- Serverul atașează sesiunea Checkout creată pentru comandă.
create function public.attach_print_checkout(p_order_id uuid, p_session_id text, p_checkout_url text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.print_orders
     set stripe_session_id = p_session_id, checkout_url = p_checkout_url
   where id = p_order_id and status = 'open' and stripe_session_id is null;
  if not found then
    perform public.raise_app_error('NOT_FOUND');
  end if;
end;
$$;

-- Sesiunea nu a putut fi creată la Stripe: comanda se închide.
create function public.expire_print_order_by_id(p_order_id uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.print_orders set status = 'expired', checkout_url = null where id = p_order_id and status = 'open';
$$;

-- Plata confirmată de Stripe (webhook sau întoarcere): idempotentă, cu blocare pe rândul comenzii.
create function public.complete_print_order(p_session_id text, p_payment_intent_id text, p_billing jsonb)
returns table (outcome text, event_id uuid)
language plpgsql
security definer
set search_path = ''
as $$
declare
  o public.print_orders;
  v_status public.event_status;
  v_reason text;
begin
  select * into o from public.print_orders po where po.stripe_session_id = p_session_id for update;
  if not found then
    return query select 'ignored'::text, null::uuid;
    return;
  end if;
  if o.status in ('paid', 'shipped') then
    return query select 'print_paid'::text, o.event_id;
    return;
  end if;
  if o.status = 'refund_due' then
    return query select 'refund_due'::text, o.event_id;
    return;
  end if;

  update public.print_orders po
     set paid_at = now(),
         stripe_payment_intent_id = p_payment_intent_id,
         checkout_url = null,
         billing_name = nullif(p_billing ->> 'name', ''),
         billing_address = case when jsonb_typeof(p_billing -> 'address') = 'object' then p_billing -> 'address' end,
         billing_company = nullif(p_billing ->> 'company', ''),
         billing_tax_id = nullif(p_billing ->> 'tax_id', '')
   where po.id = o.id;

  if o.event_id is null then
    v_reason := 'EVENT_DELETED';
  else
    select ev.status into v_status from public.events ev where ev.id = o.event_id for update;
    if exists (select 1 from public.print_orders po where po.event_id = o.event_id and po.status in ('paid', 'shipped')) then
      v_reason := 'DUPLICATE_ORDER';
    elsif v_status is distinct from 'active' then
      v_reason := 'EVENT_NOT_ACTIVE';
    end if;
  end if;

  if v_reason is null then
    update public.print_orders set status = 'paid' where id = o.id;
    perform pgmq.send('media_jobs', jsonb_build_object('type', 'print_order_notice', 'order_id', o.id, 'kind', 'paid'));
    return query select 'print_paid'::text, o.event_id;
    return;
  end if;

  update public.print_orders set status = 'refund_due', refund_reason = v_reason where id = o.id;
  perform pgmq.send('media_jobs', jsonb_build_object('type', 'print_order_notice', 'order_id', o.id, 'kind', 'refund_due'));
  return query select 'refund_due'::text, o.event_id;
end;
$$;

-- `checkout.session.async_payment_failed` / `checkout.session.expired`: doar o comandă deschisă se schimbă.
create function public.fail_print_order(p_session_id text)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.print_orders set status = 'failed', checkout_url = null where stripe_session_id = p_session_id and status = 'open';
$$;

create function public.expire_print_order(p_session_id text)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.print_orders set status = 'expired', checkout_url = null where stripe_session_id = p_session_id and status = 'open';
$$;

-- Rambursarea (`charge.refunded`, suma cumulată) și contestarea unei comenzi; evenimentul nu se schimbă.
create function public.register_print_refund(p_payment_intent_id text, p_refunded_minor bigint, p_refunded_at timestamptz)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  o public.print_orders;
begin
  select * into o from public.print_orders po where po.stripe_payment_intent_id = p_payment_intent_id for update;
  if not found or p_refunded_minor is null or p_refunded_minor <= o.refunded_minor then
    return 'ignored';
  end if;
  update public.print_orders
     set refunded_minor = least(p_refunded_minor, amount_minor), refunded_at = p_refunded_at
   where id = o.id
  returning * into o;
  return case when o.refunded_minor = o.amount_minor then 'print_refunded' else 'partial' end;
end;
$$;

create function public.register_print_dispute(p_payment_intent_id text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  o public.print_orders;
begin
  select * into o from public.print_orders po where po.stripe_payment_intent_id = p_payment_intent_id for update;
  if not found or o.disputed_at is not null then
    return 'ignored';
  end if;
  update public.print_orders set disputed_at = now() where id = o.id;
  perform pgmq.send('media_jobs', jsonb_build_object('type', 'print_order_notice', 'order_id', o.id, 'kind', 'dispute'));
  return 'print_disputed';
end;
$$;

-- Ultima comandă a evenimentului, pentru pagina organizatorului (fără facturare).
create function public.organizer_print_order(p_event_id uuid)
returns table (
  status public.print_order_status,
  card_format text,
  background text,
  quantity int,
  amount_minor bigint,
  paid_at timestamptz,
  shipped_at timestamptz,
  tracking text,
  created_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select o.status, o.card_format, o.background, o.quantity, o.amount_minor, o.paid_at, o.shipped_at, o.tracking, o.created_at
    from public.print_orders o
    join public.events ev on ev.id = o.event_id
   where o.event_id = p_event_id
     and ev.organizer_email = (auth.jwt() ->> 'email')::extensions.citext
   order by o.created_at desc
   limit 1;
$$;

-- Administratorul (Krafted) marchează comanda ca expediată, cu numărul AWB opțional.
create function public.admin_ship_print_order(p_order_id uuid, p_tracking text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_tracking text := nullif(btrim(coalesce(p_tracking, '')), '');
begin
  if not public.is_admin() then
    perform public.raise_app_error('FORBIDDEN');
  end if;
  if char_length(coalesce(v_tracking, '')) > 120 then
    perform public.raise_app_error('VALIDATION');
  end if;
  update public.print_orders set status = 'shipped', shipped_at = now(), tracking = v_tracking
   where id = p_order_id and status = 'paid';
  if not found then
    perform public.raise_app_error('INVALID_TRANSITION');
  end if;
  perform pgmq.send('media_jobs', jsonb_build_object('type', 'print_order_notice', 'order_id', p_order_id, 'kind', 'shipped'));
end;
$$;

-- La anonimizarea evenimentului, comenzile pierd datele personale (livrare și facturare);
-- suma, data și referințele Stripe rămân pentru contabilitate.
create function public.anonymize_event_print_orders()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.print_orders
     set event_name = null, organizer_email = null, design = '{}'::jsonb,
         ship_name = null, ship_phone = null, ship_address = null, ship_city = null, ship_county = null,
         ship_postal_code = null, ship_notes = null,
         billing_name = null, billing_address = null, billing_company = null, billing_tax_id = null
   where event_id = new.id;
  return new;
end;
$$;

create trigger events_anonymize_print_orders
  after update of anonymized_at on public.events
  for each row
  when (old.anonymized_at is null and new.anonymized_at is not null)
  execute function public.anonymize_event_print_orders();

-- Comenzile neplătite nu au de ce să rămână: plasa de siguranță pentru expirare și ștergerea după 90 de zile.
create function public.expire_stale_print_orders()
returns void
language sql
security definer
set search_path = ''
as $$
  update public.print_orders set status = 'expired', checkout_url = null
   where status = 'open' and expires_at < now() - interval '1 hour';
  delete from public.print_orders
   where status in ('expired', 'failed') and created_at < now() - interval '90 days';
$$;

select cron.schedule('expire-print-orders', '*/15 * * * *', $$select public.expire_stale_print_orders()$$);

revoke execute on function public.print_design_valid(jsonb) from public, anon;
revoke execute on function public.prepare_print_order(uuid, text, text, int, jsonb, jsonb, bigint, boolean) from public, anon;
grant execute on function public.prepare_print_order(uuid, text, text, int, jsonb, jsonb, bigint, boolean) to authenticated;
revoke execute on function public.organizer_print_order(uuid) from public, anon;
grant execute on function public.organizer_print_order(uuid) to authenticated;
revoke execute on function public.admin_ship_print_order(uuid, text) from public, anon;
grant execute on function public.admin_ship_print_order(uuid, text) to authenticated;

revoke execute on function public.attach_print_checkout(uuid, text, text) from public, anon, authenticated;
revoke execute on function public.expire_print_order_by_id(uuid) from public, anon, authenticated;
revoke execute on function public.complete_print_order(text, text, jsonb) from public, anon, authenticated;
revoke execute on function public.fail_print_order(text) from public, anon, authenticated;
revoke execute on function public.expire_print_order(text) from public, anon, authenticated;
revoke execute on function public.register_print_refund(text, bigint, timestamptz) from public, anon, authenticated;
revoke execute on function public.register_print_dispute(text) from public, anon, authenticated;
revoke execute on function public.anonymize_event_print_orders() from public, anon, authenticated;
revoke execute on function public.expire_stale_print_orders() from public, anon, authenticated;
grant execute on function public.attach_print_checkout(uuid, text, text) to service_role;
grant execute on function public.expire_print_order_by_id(uuid) to service_role;
grant execute on function public.complete_print_order(text, text, jsonb) to service_role;
grant execute on function public.fail_print_order(text) to service_role;
grant execute on function public.expire_print_order(text) to service_role;
grant execute on function public.register_print_refund(text, bigint, timestamptz) to service_role;
grant execute on function public.register_print_dispute(text) to service_role;
