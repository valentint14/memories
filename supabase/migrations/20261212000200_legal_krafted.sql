-- Termeni și condiții 2026-12-12 și politica de confidențialitate 2026-12-12: cartonașele cu cod QR
-- comandate prin Krafted by AVIFY (006). Termenii: denumirea comercială a aceluiași prestator (1.1),
-- cartonașul și comanda (1.2, 2.2, 4.4: livrare în România în 5 zile lucrătoare, riscul, întârzierea,
-- conformitatea), prețul pe componente (5), lipsa dreptului de retragere pentru produsele
-- personalizate (6.3), a doua comandă rambursată (6.4), contestațiile (6.6). Politica: datele
-- comenzii, curierul ca destinatar și păstrarea datelor de livrare 90 de zile după expediere;
-- furnizorul de email corectat: Brevo (Franța), nu Resend.
-- Versiunile noi cer organizatorilor o nouă acceptare.
--
-- Datele de livrare (nume, telefon, adresă, observații) se șterg la 90 de zile după expediere
-- (sau după plata unei comenzi care se rambursează), nu abia la anonimizarea evenimentului.

insert into public.legal_documents (kind, version, effective_at, content_sha256) values
  ('terms', '2026-12-12', '2026-12-12T00:00:00+02:00', '9fdcc6856aef49a855125f06226f6bf83d011468a3c75598991ab0b70a81cfeb'),
  ('privacy', '2026-12-12', '2026-12-12T00:00:00+02:00', 'a53c76ace6a3421bd21992128e0923d1e54064194b7327170800c9201b2c6e70');

alter table public.print_orders add column shipping_erased_at timestamptz;

alter table public.print_orders drop constraint print_orders_shipping_until_anonymized;
-- Datele de livrare lipsesc doar după anonimizare sau după ștergerea lor la 90 de zile.
alter table public.print_orders add constraint print_orders_shipping_until_erased check (
  organizer_email is null
  or shipping_erased_at is not null
  or (ship_name is not null and ship_phone is not null and ship_address is not null
      and ship_city is not null and ship_county is not null and ship_postal_code is not null)
);

create function public.erase_print_shipping(p_now timestamptz default now())
returns int
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count int;
begin
  update public.print_orders
     set ship_name = null, ship_phone = null, ship_address = null, ship_city = null, ship_county = null,
         ship_postal_code = null, ship_notes = null, shipping_erased_at = p_now
   where shipping_erased_at is null
     and ship_name is not null
     and ((status = 'shipped' and shipped_at < p_now - interval '90 days')
       or (status = 'refund_due' and paid_at < p_now - interval '90 days'));
  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

revoke execute on function public.erase_print_shipping(timestamptz) from public, anon, authenticated;
grant execute on function public.erase_print_shipping(timestamptz) to service_role;

select cron.schedule('erase-print-shipping', '17 3 * * *', $$select public.erase_print_shipping()$$);
