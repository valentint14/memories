-- Prețurile pentru vizitatori: secțiunea „Prețul” de pe pagina principală le arată înainte de crearea
-- evenimentului. Tabelele `packages` și `retention_options` rămân închise pentru `anon`; funcția
-- întoarce doar ce se afișează public: pentru fiecare opțiune de păstrare activă, prețul total
-- (pachetul + suplimentul opțiunii, aceeași sumă ca în `activation_quote`), plus limitele pachetului.

create function public.public_pricing()
returns table (
  months int, amount_minor bigint, included boolean,
  max_files_per_guest int, max_photo_bytes bigint, max_video_bytes bigint
)
language sql
stable
security definer
set search_path = ''
as $$
  select ro.months, p.price_minor + ro.surcharge_minor, ro.id = p.retention_option_id,
         p.max_files_per_guest, p.max_photo_bytes, p.max_video_bytes
    from public.packages p
    join public.retention_options ro on ro.active
   where p.code = 'complete'
   order by ro.months;
$$;

revoke execute on function public.public_pricing() from public;
grant execute on function public.public_pricing() to anon, authenticated;
