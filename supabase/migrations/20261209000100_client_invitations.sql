-- Evenimente create de administrator pentru clienți: invitația clientului și acceptarea termenilor.
--
-- 1. `client_invitations`: adresele pentru care administratorul a creat un eveniment. Un client
--    invitat nu a trecut prin formularul public, deci nu a acceptat încă termenii și politica;
--    până o face, zona lui (/events) cere acceptarea (`organizer_must_accept_terms`).
-- 2. `admin_invite_organizer`: înregistrează invitația și, opțional, pune în coadă emailul către
--    client (jobul `client_event_notice`).
-- 3. `accept_legal_documents`: acceptarea versiunilor curente, fără a crea un eveniment.
--
-- Doar organizatorii invitați sunt blocați până acceptă; ceilalți (inclusiv cei care au acceptat
-- deja o versiune mai veche) își păstrează accesul, iar versiunea nouă li se cere la crearea
-- următorului eveniment (`organizer_needs_terms`), cum spun termenii (secțiunea 12).

create table public.client_invitations (
  email extensions.citext primary key,
  invited_by uuid,
  invited_at timestamptz not null default now()
);

-- Nicio politică: clientul nu citește tabelul; doar funcțiile SECURITY DEFINER de mai jos.
alter table public.client_invitations enable row level security;
revoke all on table public.client_invitations from anon, authenticated;

create function public.admin_invite_organizer(p_event_id uuid, p_notify boolean default true)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_email extensions.citext;
begin
  if not public.is_admin() then
    perform public.raise_app_error('FORBIDDEN');
  end if;
  select e.organizer_email into v_email from public.events e where e.id = p_event_id;
  if not found or v_email is null then
    perform public.raise_app_error('NOT_FOUND');
  end if;

  insert into public.client_invitations (email, invited_by) values (v_email, auth.uid())
  on conflict (email) do nothing;

  if p_notify then
    perform pgmq.send('media_jobs', jsonb_build_object('type', 'client_event_notice', 'event_id', p_event_id));
  end if;
end;
$$;

revoke execute on function public.admin_invite_organizer(uuid, boolean) from public, anon;
grant execute on function public.admin_invite_organizer(uuid, boolean) to authenticated;

-- Adevărat pentru un client invitat de administrator care nu a acceptat încă niciun termen.
create function public.organizer_must_accept_terms()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
           select 1 from public.client_invitations i
            where i.email = (auth.jwt() ->> 'email')::extensions.citext
         )
     and not exists (
           select 1 from public.terms_acceptances t
            where t.user_id = auth.uid() and t.document_kind = 'terms'
         );
$$;

revoke execute on function public.organizer_must_accept_terms() from public, anon;
grant execute on function public.organizer_must_accept_terms() to authenticated;

-- Acceptarea versiunilor curente (cele trimise trebuie să fie chiar cele în vigoare). Idempotentă.
create function public.accept_legal_documents(p_terms_version text, p_privacy_version text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_email extensions.citext := (auth.jwt() ->> 'email')::extensions.citext;
begin
  if v_user is null or v_email is null then
    perform public.raise_app_error('FORBIDDEN');
  end if;
  perform public.assert_current_legal_versions(p_terms_version, p_privacy_version);

  insert into public.terms_acceptances (email, user_id, document_kind, version)
  select v_email, v_user, d.kind, d.version
    from (values ('terms'::public.legal_document_kind, p_terms_version),
                 ('privacy'::public.legal_document_kind, p_privacy_version)) as d (kind, version)
   where not exists (
     select 1 from public.terms_acceptances t
      where t.user_id = v_user and t.document_kind = d.kind and t.version = d.version
   );
end;
$$;

revoke execute on function public.accept_legal_documents(text, text) from public, anon;
grant execute on function public.accept_legal_documents(text, text) to authenticated;
