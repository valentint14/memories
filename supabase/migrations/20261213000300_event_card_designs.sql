-- Designul cartonașului salvat la eveniment (006: FR-020–FR-023): organizatorul îl alege în editorul
-- cartonașului („Folosește și pe pagina invitaților”), iar pagina de încărcare a invitaților arată
-- același cartonaș (variantă, nume, dată, text, hârtie). Un singur design per eveniment.
-- Scrierea doar prin funcții (constituția III); pagina invitaților îl citește pe server.

create table public.event_card_designs (
  event_id uuid primary key references public.events (id) on delete cascade,
  design jsonb not null constraint event_card_designs_design check (coalesce(public.print_design_valid(design), false)),
  background text not null constraint event_card_designs_background check (background in ('alb', 'crem')),
  updated_at timestamptz not null default now()
);

alter table public.event_card_designs enable row level security;
create policy event_card_designs_admin_select on public.event_card_designs
  for select to authenticated using (public.is_admin());
revoke all on table public.event_card_designs from anon, authenticated;
grant select on table public.event_card_designs to authenticated;

-- Salvarea: doar organizatorul unui eveniment activ (ca editorul cartonașului).
create function public.save_event_card_design(p_event_id uuid, p_design jsonb, p_background text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_design jsonb;
begin
  if not exists (
    select 1 from public.events e
     where e.id = p_event_id
       and e.organizer_email = (auth.jwt() ->> 'email')::extensions.citext
       and e.status = 'active'
  ) then
    perform public.raise_app_error('FORBIDDEN');
  end if;
  -- Textele curățate ca la comanda tipărită; „Pentru invitații în vârstă” nu are text.
  v_design := jsonb_build_object(
    'variant', p_design ->> 'variant',
    'name', btrim(coalesce(p_design ->> 'name', '')),
    'date', btrim(coalesce(p_design ->> 'date', '')),
    'text', case when p_design ->> 'variant' = 'varstnici' then '' else btrim(coalesce(p_design ->> 'text', '')) end
  );
  -- `print_design_valid` dă NULL pentru o variantă lipsă: NULL înseamnă nevalid. Cheile în plus se refuză.
  if not coalesce(public.print_design_valid(p_design) and public.print_design_valid(v_design), false)
     or coalesce(p_background, '') not in ('alb', 'crem') then
    perform public.raise_app_error('VALIDATION');
  end if;
  insert into public.event_card_designs (event_id, design, background)
  values (p_event_id, v_design, p_background)
  on conflict (event_id) do update
    set design = excluded.design, background = excluded.background, updated_at = now();
end;
$$;

-- Designul salvat al unui eveniment propriu (editorul pornește din el).
create function public.organizer_card_design(p_event_id uuid)
returns table (design jsonb, background text, updated_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select d.design, d.background, d.updated_at
    from public.event_card_designs d
    join public.events e on e.id = d.event_id
   where d.event_id = p_event_id
     and e.organizer_email = (auth.jwt() ->> 'email')::extensions.citext;
$$;

-- La anonimizarea evenimentului, designul (numele și textul scrise de organizator) dispare și el.
create function public.events_drop_card_design()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.event_card_designs where event_id = new.id;
  return new;
end;
$$;

create trigger events_drop_card_design
  after update of anonymized_at on public.events
  for each row when (old.anonymized_at is null and new.anonymized_at is not null)
  execute function public.events_drop_card_design();

revoke execute on function public.save_event_card_design(uuid, jsonb, text) from public, anon;
grant execute on function public.save_event_card_design(uuid, jsonb, text) to authenticated;
revoke execute on function public.organizer_card_design(uuid) from public, anon;
grant execute on function public.organizer_card_design(uuid) to authenticated;
revoke execute on function public.events_drop_card_design() from public, anon, authenticated;
