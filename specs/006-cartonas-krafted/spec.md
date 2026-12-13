# Feature Specification: Cartonașul cu cod QR pentru clienți și comanda tipărită prin Krafted by AVIFY

**Feature Branch**: `006-cartonas-krafted`

**Created**: 2026-12-12

**Status**: Implementat (vezi „Implementare”)

**Input**: User description: "Vreau ca aceasta pagina [/sabloane] sa fie folosita doar de cei care si-au platit evenimentul pe aplicatie. Acestia sa aiba posibilitatea sa isi descarce cartonasul daca vor sa il faca acasa sau sa aleaga sa il faca prin noi, adica Krafted by AVIFY (asta este o alta divizie AVIFY, ca si Memories) pentru costul de 30 de lei care acopera transportul si impachetatul." Plus, la clarificări: "Pentru pachetul de o luna sa fie 50 de cartonase incluse, pentru 3 luni 75 si pentru 6 luni 100. Iar daca se vrea mai multe o sa fie in plus 1 leu pentru fiecare bucata. Ca si dimensiune sa ramana A6 si 7x9cm, fara 10x15." Plata online, cu cardul; editorul în pagina evenimentului. "Vreau ca pentru fundalul crem sa fie o optiune care sa coste 0.50 lei in plus pentru fiecare cartonas, chiar si pentru cele incluse."

## Context

Șablonul de cartonaș QR era o pagină statică publică (`/sabloane`), gratuită pentru oricine, în care
organizatorul își încărca singur codul QR descărcat din eveniment. Acum cartonașul devine un
beneficiu al evenimentului plătit: îl face doar organizatorul unui eveniment activ, cu codul
evenimentului pus automat, și îl poate descărca sau comanda tipărit de la Krafted by AVIFY.

## Clarificări (2026-12-12)

- Cartonașe incluse după pachet: 50 (1 lună), 75 (3 luni), 100 (6 luni; și peste, pentru
  evenimentele create de administrator cu perioade mai lungi). Peste ele: 1 leu bucata.
- Transport și împachetat: 30 lei pe comandă.
- Fundalul crem: 0,50 lei pe fiecare cartonaș comandat, inclusiv pe cele incluse. Doar la comanda
  Krafted; descărcarea rămâne gratuită pentru orice fundal.
- Mărimi: A6 (105×148 mm) și 7×9 cm. Fără 10×15.
- Plata: online, cu cardul, prin Stripe Checkout, ca activarea.
- Locul: pagina evenimentului (`/events/{id}/cartonas`).
- Postările P07 și P17 se refac pentru clienți: șablonul nu mai e gratuit pentru toți.

## User Scenarios & Testing

### US1 — Organizatorul evenimentului plătit își face cartonașul (P1)

În pagina evenimentului activ apare foaia „Cartonașul pentru mese”. Pagina cartonașului are codul QR
al evenimentului deja pus, numele și data evenimentului precompletate, variantele Clasic / Amuzant /
Pentru invitații în vârstă, textul de sub cod (cu ilustrația potrivită), mărimea (A6, 7×9 cm) și
fundalul (alb, crem). „Descarcă PDF” face PDF-ul în browser, acasă pe A4 (cu semne de tăiere) sau
la tipografie (cu 3 mm de margine de tăiere).

**Acceptare**: evenimentul în așteptarea plății, expirat sau suspendat nu are cartonaș (mesaj
„după ce evenimentul este activ”); evenimentul altui organizator → 404; codul QR are cel puțin
40 mm la ambele mărimi; nimic nu iese din cartonaș; PDF-ul are mărimea exactă (A6 tipografie:
111×154 mm; A4: 210×297 mm).

### US2 — Organizatorul comandă cartonașele tipărite prin Krafted by AVIFY (P1)

Sub editor, foaia „Ți-l facem noi · Krafted by AVIFY” arată câte cartonașe sunt incluse, cantitatea
(implicit cele incluse, 1–500), defalcarea prețului și totalul, adresa de livrare (România), telefonul
pentru curier și bifa obligatorie „produs personalizat, fără drept de retragere”. „Plătește și
comandă” deschide Stripe Checkout; după plată (webhook sau întoarcere), comanda e plătită, iar
organizatorul și echipa primesc emailuri.

**Acceptare**: suma o calculează baza de date și o compară cu cea afișată (PRICE_CHANGED); cel mult
o comandă plătită pe eveniment (a doua plată reușită → de rambursat, cu anunț la administratori);
o comandă deschisă se înlocuiește la o nouă trimitere (sesiunea veche se expiră la Stripe).

### US3 — Krafted tipărește și expediază (P2)

Administratorul vede în „Comenzi Krafted” comenzile plătite, descarcă PDF-ul de tipar (designul
salvat + codul QR al evenimentului, cu 3 mm de tăiere), apoi marchează comanda ca expediată, cu
AWB-ul opțional. Organizatorul primește emailul și vede AWB-ul în pagina cartonașului.

### US4 — Pagina invitaților poartă cartonașul (P2, 2026-12-13)

Invitatul care scanează codul vede, în capul paginii de încărcare, același cartonaș: varianta,
numele, data, textul și ilustrația, pe hârtia aleasă. Ilustrația se desenează o singură dată.

- **FR-020** În editor, foaia „Pagina invitaților” arată capul paginii ca pe un telefon. Butonul
  „Folosește și pe pagina invitaților” salvează designul și hârtia (`save_event_card_design`).
  Salvarea e explicită: modificările din editor nu ajung la invitați până nu apeși butonul. Starea e
  afișată lângă buton: salvat, modificări nesalvate sau design implicit. La revenire, editorul
  pornește din designul salvat (`organizer_card_design`). Doar proprietarul evenimentului activ
  poate salva; altfel `FORBIDDEN`. Un design nevalid primește `VALIDATION`.
- **FR-021** Fără design salvat, pagina invitaților arată varianta Clasic, cu numele și data
  evenimentului și aparatul foto, pe hârtie albă. Varianta „Pentru invitații în vârstă” arată trei
  pași mari în locul textului, iar butonul „Alege poze și video” pulsează discret de două ori.
- **FR-022** Animațiile sunt decor:
  - rulează o singură dată și se termină în cel mult ~2 s;
  - nu ascund titlul, textul sau butoanele (LCP sub 2,5 s pe Slow 4G; contrastul e deplin din
    primul cadru);
  - cu „mișcare redusă”, se sar.
  Ilustrațiile sunt `aria-hidden`.
- **FR-023** După alegere, fiecare fișier apare ca polaroid. Pozele JPEG/PNG/WebP au miniatura
  locală (`blob:`), care se „developează” pe măsură ce fișierul urcă. HEIC, video și fișierele
  stricate primesc eticheta extensiei. Fișierele refuzate sau eșuate ocupă tot rândul, cu mesajul
  și „Reîncearcă”. La final, rezumatul mulțumește pe numele invitatului: „Mulțumim, Maria!”.

**Acceptare**:
- designul salvat (Amuzant, crem) apare la invitați cu ștampila și hârtia crem;
- schimbarea numelui fără salvare arată „modificări nesalvate”;
- axe fără încălcări pe pagina invitaților;
- designul se șterge la anonimizarea evenimentului.

### Rambursări și contestații

`charge.refunded` și `charge.dispute.created` care nu aparțin unei plăți de eveniment se aplică
comenzii (suma cumulată rambursată; contestația o singură dată, cu anunț la administratori).
Evenimentul nu se schimbă.

## Date personale

Adresa, telefonul și datele de facturare ale comenzii se șterg la anonimizarea evenimentului (ca la
plăți); suma, data și referințele Stripe rămân pentru contabilitate. Comenzile neplătite (expirate,
eșuate) se șterg după 90 de zile. Tabelul are RLS; citirea directă e doar a administratorilor aal2.
Designul pentru pagina invitaților (`event_card_designs`: numele, data și textul scrise de
organizator) se șterge la anonimizarea evenimentului. Tabelul are RLS, iar citirea directă e permisă
doar administratorilor. Pagina invitaților îl citește pe server.

## Implementare

- Baza de date: `supabase/migrations/20261212000100_print_orders.sql` (tabelul `print_orders`,
  `print_included_cards`, `print_order_amount`, `prepare_print_order`, `attach_print_checkout`,
  `complete_print_order`, `fail_/expire_print_order`, `register_print_refund/_dispute`,
  `organizer_print_order`, `admin_ship_print_order`, anonimizarea și curățarea).
- Web: `lib/card/` (așezare, ilustrații, PDF, prețuri), `components/card/CardDesigner.tsx`,
  `app/events/[eventId]/cartonas/`, `lib/actions/print-orders.ts`, `lib/stripe/` (sesiunea cu
  `purpose = print_order`, webhook, întoarcere), `app/admin/print-orders/`.
- Pagina invitaților (US4): `supabase/migrations/20261213000300_event_card_designs.sql`,
  `lib/card/guest-card.ts` + `guest-card.css`, `components/guest/GuestCard.tsx`,
  `components/upload/FileRow.tsx` (polaroidul), `UploadSummary.tsx` (mulțumirea),
  `lib/guest/event.ts` (`guestCardDesign`), `saveGuestPageDesign` în `lib/actions/print-orders.ts`.
- Worker: jobul `print_order_notice` (plătită, expediată, de rambursat, contestată).
- `/sabloane` nu mai e public: redirecționează la `/events` (autentificare).
- Teste: `supabase/tests/functions/print-orders.test.ts`, `card-designs.test.ts`,
  `apps/web/tests/unit/card.test.ts`, `guest-card.test.ts`,
  `stripe-webhook.test.ts`, `apps/web/tests/e2e/cartonas.spec.ts`,
  `apps/worker/tests/print-order-email.test.ts`.

## Deciziile proprietarului (2026-12-12)

- **Produse personalizate:** bifa obligatorie la comandă („…produsele personalizate nu se pot
  returna (nu există drept de retragere)”, `card.personalizedAck`), salvată în
  `print_orders.personalized_ack_at`. Excepția de la dreptul de retragere: OUG 34/2014, art. 16 lit. c.
- **Facturarea și plata:** comenzile Krafted se facturează și se încasează pe Memories, în același
  cont Stripe ca activarea (implementarea folosește deja contul existent; nu e nevoie de alt cont).
- **Termenul de livrare:** 5 zile lucrătoare de la plată (`PRINT_DELIVERY_WORKING_DAYS` în
  `@memories/shared`). Apare în pagina cartonașului (`card.orderExplain`, `card.order.status.paid`),
  în emailul de confirmare către client și în emailul către administratori.

## Termenii și politica de confidențialitate (2026-12-12)

Versiunile `2026-12-12` (`apps/web/content/legal/{terms,privacy}/2026-12-12.md`, migrarea
`20261212000200_legal_krafted.sql`) descriu Krafted by AVIFY:

- termenii: 1.1 (aceeași firmă), 1.2, 2.2, 4.4 (comanda, livrarea în 5 zile lucrătoare, riscul,
  întârzierea, conformitatea), 5 (prețul pe componente, plata prin Stripe), 6.3 (produsele
  personalizate nu se pot returna), 6.4 (a doua comandă se rambursează), 6.6 (contestațiile nu
  suspendă evenimentul), 10;
- politica: datele comenzii, curierul ca destinatar, păstrarea datelor de livrare 90 de zile după
  expediere (sau după plata unei comenzi care se rambursează), apoi ștergerea lor
  (`erase_print_shipping`, zilnic, coloana `shipping_erased_at`); furnizorul de email corectat:
  Brevo, nu Resend (confirmat de proprietar).

Organizatorii acceptă versiunile noi la următoarea folosire a serviciului. Textele nu sunt
verificate juridic.
