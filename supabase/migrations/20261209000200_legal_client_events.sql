-- Termeni și condiții 2026-12-09: evenimentul creat de prestator pentru un client (secțiunea 4.2),
-- cu prețul stabilit în scris, factura trimisă pe email și plata prin transfer bancar; cererea
-- expresă de începere imediată dată în scris înainte de creare (6.2); acceptarea termenilor la
-- prima autentificare (1.3); rambursarea prin transfer (6.4). Politica de confidențialitate nu se
-- schimbă (rămâne 2026-12-08). Versiunea nouă cere organizatorilor o nouă acceptare.
--
-- Eticheta versiunii (2026-12-09) e a documentului; `effective_at` e momentul publicării, deja
-- trecut, ca versiunea să fie în vigoare imediat după migrare (și în testele CI din aceeași zi).

insert into public.legal_documents (kind, version, effective_at, content_sha256) values
  ('terms', '2026-12-09', '2026-12-08T21:00:00+02:00', '2fd07d510199777e50441dfa9bed0855250bfedb14159e0d87d63b44d578661b');
