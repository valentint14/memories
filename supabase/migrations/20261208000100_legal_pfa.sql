-- Prestatorul este o persoană fizică autorizată (PFA): documente legale 2026-12-08 și termenul de
-- păstrare a datelor de facturare.
--
-- 1. Versiunile noi ale termenilor și ale politicii de confidențialitate: prestatorul și operatorul
--    sunt un PFA, prețul menționează regimul TVA pe factură, clauza de continuitate la schimbarea
--    formei de organizare, destinatarii datelor de facturare (contabil, ANAF) și păstrarea de 5 ani.
--    Regulile de fond (preț, retragere, rambursări, păstrarea fișierelor) rămân cele din
--    versiunile 2026-10-19 (termeni) și 2026-10-11 (confidențialitate). Versiunile noi în vigoare
--    cer organizatorilor o nouă acceptare la următoarea folosire a serviciului.
-- 2. Datele de facturare se anonimizează la 5 ani după expirarea evenimentului, nu la 3: documentele
--    justificative contabile se păstrează 5 ani (Legea contabilității nr. 82/1991). Singura
--    schimbare față de 20261001000400 este intervalul.

insert into public.legal_documents (kind, version, effective_at, content_sha256) values
  ('terms', '2026-12-08', '2026-12-08T00:00:00+02:00', 'd19308539505dac8ad0f857702ebf9759085977005fcf23e094934eb54fa6822'),
  ('privacy', '2026-12-08', '2026-12-08T00:00:00+02:00', '60e5ac4d694ff0a677eae4045fcb70dbc43ec14f4c3fe1460c8d3ea7e7f4d913');

create or replace function public.anonymize_expired_events(p_now timestamptz default now())
returns int
language plpgsql
security definer
set search_path = ''
as $$
declare
  r record;
  v_orphan uuid;
  v_count int := 0;
begin
  for r in
    select ev.id, ev.organizer_email
      from public.events ev
     where ev.status = 'expired'
       and ev.anonymized_at is null
       and ev.expired_at < p_now - interval '5 years'
     for update skip locked
  loop
    perform public.allow_event_write();
    update public.events set name = null, organizer_email = null, anonymized_at = p_now where id = r.id;
    update public.event_retention_changes set actor_user_id = null where event_id = r.id;
    update public.event_status_changes set actor_user_id = null, reason = null where event_id = r.id;
    v_orphan := public.orphan_organizer_user_id(r.organizer_email);
    if v_orphan is not null then
      perform pgmq.send('media_jobs', jsonb_build_object('type', 'delete_organizer_user', 'user_id', v_orphan));
    end if;
    v_count := v_count + 1;
  end loop;
  return v_count;
end;
$$;
