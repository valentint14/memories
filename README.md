# Memories

**Pozele invitaților, într-un singur loc.** Memories strânge pozele și filmările făcute de invitați
la un eveniment privat (nuntă, botez, aniversare, petrecere de firmă). Invitații scanează un cod QR
și încarcă direct din telefon, fără cont și fără aplicație; organizatorul le vede apărând în timp
real, le descarcă la calitatea originală și le păstrează doar el.

Aplicația e în limba română și rulează la <https://memories.avify.ro>.

## Problema pe care o rezolvă

După un eveniment, amintirile invitaților rămân împrăștiate: în zeci de telefoane, în grupuri de
WhatsApp unde pozele ajung comprimate, în linkuri de cloud care cer cont, sau la cei care promit
„îți trimit și ție pozele” și uită. Fotograful prinde momentele mari, dar nu mesele, dansul de la
3 dimineața sau culisele. Memories adună toate aceste unghiuri în seara evenimentului, cât e emoția
vie, fără ca invitații să instaleze sau să creeze ceva.

## Cum funcționează

1. **Organizatorul creează evenimentul** pe pagina principală, cu adresa de email, numele și data.
   Autentificarea se face fără parolă, cu un cod de 6 cifre sau un link primit pe email.
2. **Descarcă codul QR** (PNG sau SVG) și linkul de încărcare. Crearea și codul QR nu costă nimic,
   iar codul rămâne același și după activare, deci se poate tipări din timp.
3. **Activează pachetul complet** cu plata online cu cardul. Evenimentul devine activ imediat, iar
   chitanța vine pe email. La plată se poate aplica un cod de reducere.
4. **Pune cartonașul pe mese.** Cu evenimentul activ, aplicația generează cartonașul cu codul QR,
   gata de tipărit (A6 sau 7×9 cm, mai multe variante și texte). Organizatorul îl descarcă în PDF
   sau îl comandă tipărit pe carton gros prin **Krafted by AVIFY**, cu livrare prin curier în
   România.
5. **Invitații scanează codul** și ajung pe o pagină din browser care poartă același cartonaș,
   animat la deschidere. Își scriu numele (opțional), aleg pozele și filmările din galerie sau
   fotografiază pe loc. Fiecare fișier apare ca un polaroid care „se developează” pe măsură ce
   urcă, iar la final pagina le mulțumește pe nume.
6. **Organizatorul vede totul live**, cu numele celui care a trimis fiecare fișier. Descarcă
   originalele unul câte unul sau pe toate într-o arhivă ZIP și șterge ce nu vrea să păstreze.
7. **Fișierele se șterg automat** la sfârșitul perioadei de păstrare alese. Organizatorul primește
   avertizări pe email cu 30 de zile, 7 zile și o zi înainte și poate prelungi păstrarea plătind
   doar diferența.

Pe lângă fluxul self-service există și unul **creat de administrator**, pentru firme, wedding
planneri și locații: administratorul creează evenimentul, clientul îl primește pe email, iar plata
se face prin transfer bancar, pe factură.

## Pentru cine ce face

**Invitații**
- încarcă din orice browser, pe iPhone sau Android, fără cont și fără aplicație;
- trimit poze JPEG, PNG, HEIC și WebP (până la 50 MB) și filmări MP4 și MOV (până la 1 GB);
- pot continua cu semnal slab: încărcarea se oprește fără internet și se reia singură;
- văd doar fișierele trimise de ei, nu și pe ale celorlalți;
- la varianta de cartonaș „Pentru invitații în vârstă”, primesc pașii scriși mare chiar pe pagină.

**Organizatorul**
- galerie care se actualizează live, cu vizualizator pentru poze și filmări;
- descărcarea originalelor, individual sau într-o arhivă ZIP;
- ștergerea fișierelor nedorite și a evenimentului;
- cartonașul pentru mese, în PDF sau tipărit prin Krafted by AVIFY, folosit și pe pagina invitaților;
- prelungirea păstrării oricând, cu plata diferenței;
- mementouri pe email dacă a creat evenimentul, dar nu l-a activat încă.

**Administratorul**
- registrul tuturor evenimentelor, cu filtre pe stare și căutare;
- crearea evenimentelor pentru clienți, suspendarea și reactivarea lor;
- prețul pachetului complet și opțiunile de păstrare, cu istoricul schimbărilor;
- codurile de reducere, personale sau de campanie;
- plățile și rambursările (o rambursare integrală a activării suspendă evenimentul automat);
- comenzile de cartonașe Krafted, de la plată la expediere;
- acces protejat suplimentar cu autentificare în doi pași (TOTP).

## Prețul

Un singur preț per eveniment, fără abonament: pachetul complet include o perioadă de păstrare, iar
perioadele mai lungi costă în plus. Prețul afișat la plată e cel plătit. Prețurile și opțiunile se
stabilesc din administrare, deci cele actuale sunt cele din pagina de activare a evenimentului.
Evenimentele care nu sunt activate se șterg automat la 30 de zile după data lor.

## Confidențialitate și date personale

- **Pozele le vede doar organizatorul.** Nu există album comun; invitații nu văd fișierele altora.
- **Locația GPS se elimină automat** din poze și filmări înainte ca ele să poată fi văzute sau
  descărcate. Originalele își păstrează în rest calitatea din telefon.
- **Datele sunt găzduite în Uniunea Europeană.** Furnizorii, fiecare cu acord de prelucrare a
  datelor, sunt listați și în politica de confidențialitate:
  - **Supabase**: baza de date, autentificarea și stocarea fișierelor (Frankfurt);
  - **Oracle Cloud**: serverul aplicației (Frankfurt);
  - **Brevo**: trimiterea emailurilor (Franța);
  - **Stripe**: plățile online (Irlanda); datele cardului nu ajung în aplicație;
  - **Sentry**: raportarea erorilor, fără date personale (regiunea UE);
  - **Cloudflare**: accesul la server și verificarea anti-bot de pe formulare, fără cookie-uri.
- Stripe și Cloudflare pot prelucra unele date în afara UE, cu clauzele contractuale standard.
- Pentru comenzile Krafted, curierul primește numele, telefonul și adresa de livrare, care se
  șterg din aplicație la 90 de zile după expediere.
- Backup-urile bazei de date se păstrează 7 zile, deci ștergerea completă a datelor unei persoane
  are loc în cel mult 7 zile de la ștergerea din aplicație.
- Aplicația nu folosește cookie-uri de analiză sau de marketing, doar pe cele strict necesare.

## Cum e construită

| Parte | Rol |
| --- | --- |
| `apps/web` | aplicația web (Next.js): pagina principală, pagina invitaților, zona organizatorului, administrarea, plățile |
| `apps/worker` | procesarea în fundal (Node.js, Docker): curățarea metadatelor, variantele de redare, arhivele ZIP, ștergerile programate, emailurile |
| `packages/shared` | regulile, limitele și tipurile comune |
| `supabase` | baza de date Postgres cu politicile de acces (RLS), autentificarea și stocarea |

Aplicația și worker-ul rulează în Docker pe un server propriu, în spatele Cloudflare Tunnel.
Fiecare funcție are specificația, planul și deciziile tehnice în [`specs/`](specs/):
bucla de bază (001), crearea self-service (002), plata online (003), rambursările (004), codurile
de reducere (005) și cartonașul cu comanda Krafted (006).

Pentru dezvoltare: [pornirea locală](docs/pornire-locala.md) și
[livrarea pe server](docs/livrare-server-propriu.md). Materialele de marketing stau în repo-ul
separat `memories-media`.
