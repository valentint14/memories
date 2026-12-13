# 01 — Analiza produsului

Analiză făcută pe codul aplicației (repository-ul `memories`, decembrie 2026). Tot ce urmează
descrie aplicația **așa cum este acum**. Dacă o funcție nu apare aici, agentul nu o promite.

## 1. Ce este Memories, într-o propoziție

> **Pozele invitaților, într-un singur loc.** Invitații scanează un cod QR și încarcă pozele și
> filmările direct din telefon, fără cont și fără aplicație; organizatorul le vede, le descarcă și
> le șterge dintr-un singur loc.

(Titlul și textul de mai sus sunt chiar textele paginii principale; folosește-le ca formulare de
referință.)

## 2. Cum funcționează (fluxul real)

1. **Organizatorul creează evenimentul** pe pagina principală: adresa de email, numele
   evenimentului, data. Primește pe email un cod de 6 cifre și un link (fără parolă). Durează în
   jur de un minut.
2. **Descarcă codul QR** (PNG sau SVG, pentru tipărit) și linkul de încărcare. Codul QR **rămâne
   același** și după activare, deci se poate tipări din timp.
3. **Activează pachetul complet**: plată online cu cardul (Stripe), evenimentul se activează
   imediat după plată, chitanța vine pe email. Poate aplica un cod de reducere.
   După activare, în pagina evenimentului apare **„Cartonașul pentru mese”**: cartonașul gata de
   tipărit, cu codul QR al evenimentului deja pus (A6 sau 7×9 cm, trei variante, text ales). Îl
   descarcă în PDF și îl tipărește acasă, sau îl comandă prin **Krafted by AVIFY** (divizia de tipar
   AVIFY), care îl tipărește pe carton gros și îl trimite prin curier. Cu un buton („Folosește și
   pe pagina invitaților”), același cartonaș apare și pe pagina pe care o deschid invitații.
4. **Invitații scanează codul** cu camera telefonului, se deschide o pagină în browser, cu
   cartonașul evenimentului sus. Își scriu numele (opțional) și aleg poze/video din galerie sau fac
   o poză pe loc. Pozele trimise apar ca polaroiduri, iar la final pagina le mulțumește pe nume.
5. **Organizatorul vede totul pe măsură ce vine** (galeria se actualizează live), descarcă
   originalele unul câte unul sau pe toate într-o arhivă ZIP și șterge ce nu vrea.
6. **Fișierele se șterg automat** la sfârșitul perioadei de păstrare alese. Organizatorul primește
   emailuri de avertizare cu 30 de zile, 7 zile și o zi înainte și poate prelungi păstrarea plătind
   diferența.

Există și un flux **creat de administrator** (pentru clienți B2B sau la cerere): administratorul
creează evenimentul, clientul primește email, prețul se stabilește în scris, plata se face prin
transfer bancar pe factură. Acesta e canalul pentru firme, wedding planneri și locații.

## 3. Fapte verificate — singurele afirmații permise

Fiecare postare se verifică pe această listă (pasul QA din
[`06-manual-operare-agent.md`](06-manual-operare-agent.md#4-controlul-calității-qa)).
Coloana „Formulare sigură” e textul recomandat.

| # | Fapt | Formulare sigură | Sursa în cod |
| --- | --- | --- | --- |
| F1 | Invitații nu au nevoie de cont și nici de aplicație | „Fără cont, fără aplicație. Scanează și încarcă din browser.” | `home.intro`, `guest.intro` |
| F2 | Încărcarea se face prin cod QR sau link | „Un cod QR pe masă sau un link pe WhatsApp.” | `organizer.qrExplain` |
| F3 | Poze acceptate: JPEG, PNG, HEIC, WebP; video: MP4, MOV | „Merge cu pozele de pe iPhone (HEIC) și Android, și cu filmările MP4/MOV.” | `packages/shared/src/limits.ts` |
| F4 | Poză max. 50 MB, video max. 1 GB (plafon tehnic) | „Filmări de până la 1 GB fiecare.” | `limits.ts` |
| F5 | Implicit, 50 de fișiere per invitat în pachetul complet | „Până la 50 de fișiere de la fiecare invitat.” (**verifică valoarea curentă** în pagina de activare) | `packages.max_files_per_guest` |
| F6 | Nu există limită pentru numărul de invitați | „Oricâți invitați.” (**[APROBARE OM]** o singură dată înainte de prima folosire) | nicio limită în schemă |
| F7 | Se păstrează originalele (descărcare „originalul”); pentru video se face și o versiune de redare | „Descarci originalele, la calitatea din telefon.” | `gallery.download` |
| F8 | Galeria organizatorului se actualizează live | „Vezi pozele apărând în timp ce petrecerea e în toi.” | `gallery.live` |
| F9 | Arhivă ZIP cu toate originalele | „Descarci tot, dintr-un clic, într-o arhivă ZIP.” | `archive.*` |
| F10 | Organizatorul poate șterge fișiere | „Ștergi ce nu vrei să păstrezi.” | `delete.*` |
| F11 | **Doar organizatorul** vede fișierele; invitații nu văd pozele celorlalți | „Pozele le vezi doar tu. Invitații nu văd pozele celorlalți.” | `guest.privacyWho` |
| F12 | Locația GPS se elimină automat din fișiere | „Ștergem automat locația GPS din poze.” | `guest.privacyLocation` |
| F13 | Date găzduite în UE, furnizori cu acorduri de prelucrare | „Găzduit în Uniunea Europeană.” | README, politica de confidențialitate |
| F14 | Ștergere automată la data aleasă + emailuri de avertizare la 30/7/1 zile | „Primești emailuri înainte de ștergere, ca să ai timp să descarci.” | `retention.notices` |
| F15 | Păstrarea se poate prelungi, plătind diferența | „Vrei mai mult timp? Prelungești oricând, plătind doar diferența.” | `retention.*` |
| F16 | Crearea evenimentului și descărcarea codului QR **nu costă**; plătești la activare | „Creezi evenimentul gratuit și descarci codul QR. Plătești doar când îl activezi.” | fluxul 002 |
| F17 | Evenimentul neactivat se șterge automat la 30 de zile după data lui | „Ai timp să-l activezi până la eveniment.” (nu menționa ștergerea în reclame) | `purge_unactivated_events` |
| F18 | Plata: card, pe pagina securizată Stripe, activare imediată, chitanță pe email | „Plătești cu cardul, în siguranță, prin Stripe. Activarea e imediată.” | `activation.how` |
| F19 | Autentificare fără parolă (cod pe email) | „Fără parole: primești un cod pe email.” | `login.intro` |
| F20 | Încărcarea se pune pe pauză fără semnal și se reia singură | „Semnal slab în sală? Încărcarea se reia singură.” (doar cât pagina rămâne deschisă) | `upload.offlineBanner` |
| F21 | Numele invitatului este opțional și apare lângă poze | „Vezi cine a trimis fiecare poză.” | `guest.nameHint` |
| F22 | Coduri de reducere (personale sau de campanie) la plata activării | „Ai un cod? Îl aplici la plată.” | `activation.discount.*` |
| F23 | Video de prezentare 1:13 pe pagina principală | sursă pentru clipuri: `apps/web/public/demo/` | `DemoVideo.tsx` |
| F24 | Linkul trimis pe WhatsApp afișează o previzualizare „Încarcă poze la eveniment” | „Trimiți linkul pe grup și arată frumos.” | `share.guest*` |
| F25 | Interfața este doar în limba română | piața: România + diaspora vorbitoare de română | `lib/i18n` |
| F26 | La evenimentele create self-service, încărcările rămân deschise până la data ștergerii (perioada aleasă) | „Invitații pot încărca și a doua zi, și săptămâna următoare.” | `activation.optionUntil` |
| F27 | Cu evenimentul **activ**, organizatorul primește cartonașul pentru mese gata de tipărit: codul QR e deja pus, alege A6 sau 7×9 cm, varianta și textul, descarcă PDF-ul (acasă, pe A4 cu semne de tăiere, sau pentru tipografie). Descărcarea nu costă nimic în plus. Înainte de activare, cartonașul nu e disponibil (doar codul QR simplu, F16) | „Cu evenimentul activ primești cartonașul gata de tipărit.” | `card.*`, `/events/{id}/cartonas` |
| F28 | **Krafted by AVIFY** tipărește cartonașele pe carton gros și le trimite prin curier, doar în România, **în 5 zile lucrătoare de la plată**; plata online cu cardul, încasată și facturată de Memories. Produsele personalizate nu se pot returna (bifă la comandă). Prețuri în §4 | „Sau ți-l trimitem noi, prin Krafted by AVIFY, în 5 zile lucrătoare.” | `card.order*`, `print_orders` |
| F29 | Pagina invitaților poartă **cartonașul evenimentului**, animat o dată la deschidere. Organizatorul apasă „Folosește și pe pagina invitaților” în pagina cartonașului (doar cu evenimentul activ, F27); invitații văd numele, data, textul, ilustrația și hârtia alese. Până atunci, pagina arată varianta Clasic, cu numele și data. La varianta „Pentru invitații în vârstă”, pagina arată trei pași mari: „Apasă butonul negru de jos” · „Alege pozele din telefon” · „Gata, le-am primit” | „Invitații văd pe telefon același cartonaș ca pe masă.” / „Pentru bunici: pașii, mari, chiar pe pagină.” | `card.guest.*`, `guest.card.*`, `GuestCard.tsx` |
| F30 | Pe pagina invitatului, fiecare fișier trimis apare ca un **polaroid** (miniatura, numele fișierului, linia de progres, „Încărcat”); la final: „Mulțumim, {nume}!” (sau „Mulțumim!” fără nume) și „✓ N fișiere încărcate”. Invitatul vede doar fișierele trimise de el, pe telefonul lui (F11) | „Invitatul își vede pozele urcând și primește un «Mulțumim, Ioana!».” | `FileRow.tsx`, `UploadSummary.tsx`, `guest.thanksName` |

## 4. Prețuri (confirmate de proprietar pe 2026-12-11 — **verifică pe site în ziua publicării**)

Administratorul poate schimba prețul și opțiunile oricând (`/admin/package`, `/admin/retention`).
Agentul **nu publică niciun preț** fără să-l fi verificat în aceeași zi în pagina de activare a unui
eveniment de test. Dacă diferă de tabel, actualizează tabelul și postările afectate.

Seed-ul din repository (`supabase/seed.sql`) are alte valori (299 / 348 / 398 lei pentru 3 / 6 / 12 luni).
Nu le folosi: prețurile de pe site, de mai jos, sunt cele valabile.

| Opțiune | Preț | Calcul |
| --- | --- | --- |
| Pachet complet, păstrare **1 lună** (inclusă) | **199 lei** | preț de bază |
| Păstrare **3 luni** | **248 lei** | 199 + 49 |
| Păstrare **6 luni** | **298 lei** | 199 + 99 |
| Prelungire ulterioară | diferența dintre opțiuni | ex. 1 → 3 luni: 49 lei; 1 → 6 luni: 99 lei; 3 → 6 luni: 50 lei |

**Cartonașele prin Krafted by AVIFY** (F28; aceeași regulă: verifică pe site, în pagina cartonașului
unui eveniment activ de test, înainte de a publica un preț):

| Ce | Preț |
| --- | --- |
| Transport și împachetat (o comandă) | **30 lei** |
| Cartonașe incluse | **50** (pachet 1 lună) · **75** (3 luni) · **100** (6 luni) |
| Fiecare cartonaș peste cele incluse | **1 leu** |
| Fundal crem (pentru fiecare cartonaș, inclusiv cele incluse) | **+0,50 lei** |

Exemplu: pachet 3 luni, 75 de cartonașe pe alb → 30 lei; 90 de cartonașe pe crem → 30 + 15 + 45 = 90 lei.
Descărcarea PDF-ului pentru tipărit acasă e gratuită, pe orice fundal.

Argumente de preț validate (calcule simple, adevărate):

- 120 de invitați → **≈ 1,7 lei per invitat** (199 / 120 = 1,66); cu păstrare 3 luni, ≈ 2,1 lei (248 / 120).
- 200 de invitați → **≈ 1 leu per invitat** (199 / 200 = 0,99).
- De la 100 de invitați în sus, pachetul de bază costă **sub 2 lei de invitat** (199 / 100 = 1,99).
- Un singur preț, fără abonament, fără costuri ascunse; prețul afișat la plată e cel plătit.

Codurile de reducere nu pot coborî plata sub **3 lei**, deci „gratuit 100%” pentru influenceri se
face prin eveniment creat de administrator, nu prin cod ([`02-strategie.md`](02-strategie.md#8-parteneriate-influenceri-și-b2b)).

## 5. Ce NU face aplicația — nu promite niciodată

| Nu există | De ce contează | Ce spui în schimb |
| --- | --- | --- |
| Album comun în care invitații văd pozele tuturor | E cea mai frecventă așteptare | „Le vezi doar tu; după eveniment descarci arhiva și o trimiți cui vrei.” |
| Ecran live / slideshow pe proiector | Concurenții îl au | Nu menționa. Notează cererile în `cereri_functii` din raport. |
| Moderare automată a conținutului | — | „Tu decizi ce păstrezi: ștergi orice fișier.” |
| Logo, fotografii sau culori proprii pe pagina invitaților | Pagina poartă doar cartonașul (F29): variantele, textele, ilustrațiile și hârtiile din aplicație | „Invitații văd același cartonaș ca pe masă.” Nu promite logo, poze sau culori la alegere. |
| Aplicație în App Store / Google Play | — | E un avantaj: „fără aplicație”. |
| Interfață în engleză | — | Pentru invitați străini: „pagina e simplă, cu doi butoni”. Nu promite engleză. |
| Fotograf profesionist / editare poze | — | Memories **completează** fotograful, nu îl înlocuiește. |
| Plată cu transfer pentru persoane fizice în self-service | — | Doar card online; transfer doar pe flux B2B. |
| Comentarii, like-uri, filtre, jocuri cu invitații | — | Nu menționa. |

## 6. Diferențiatori (de ce Memories și nu altceva)

Alternativele pe care le folosesc oamenii azi și ce câștigă cu Memories. **Nu numi concurenți
comerciali**; compară doar cu categorii generice (grup de WhatsApp, link de Google Drive,
album partajat din telefon).

| Alternativa de azi | Problema | Memories |
| --- | --- | --- |
| Grup de WhatsApp „Pozele de la nuntă” | Pozele ajung de obicei comprimate; se pierd între mesaje; trebuie numărul fiecăruia | Originalele, într-un singur loc, fără numere de telefon |
| Link de Drive / cloud | Cere cont sau aplicație, mulți nu știu unde să apese | Scanezi, apeși „Alege poze și video”, gata |
| Album partajat din telefon | Merge bine doar dacă toți au același tip de telefon | Merge în orice browser, iPhone și Android |
| „Trimite-mi și mie pozele” după nuntă | Jumătate uită; pozele vin în săptămâni | Se încarcă în seara evenimentului, cât e emoția vie |
| Doar fotograful | Prinde momentele mari, nu mesele, dansul de la 3 dimineața, culisele | Sute de unghiuri în plus, de la oamenii tăi |

Propoziția de poziționare (internă):

> Pentru organizatorii de evenimente private din România care vor toate amintirile invitaților,
> **Memories** este cel mai simplu mod de a le strânge: un cod QR, fără aplicație și fără cont,
> cu originalele păstrate în siguranță, în UE, și văzute doar de tine.

## 7. Punctele slabe de conversie (de raportat proprietarului)

Analiza site-ului a găsit lucruri care vor scădea rezultatele campaniei. Agentul **nu modifică
aplicația**; le trece în primul raport săptămânal ca recomandări **[APROBARE OM]**:

1. **Prețul nu apare pe pagina principală.** Vizitatorul din reclamă vede prețul abia după ce
   creează evenimentul. Recomandare: o secțiune „Preț” cu cele 3 opțiuni pe pagina principală.
2. **Nu există pagină de întrebări frecvente.** Întrebările din comentarii (secțiunea 5 de mai sus)
   ar trebui să aibă răspuns pe site.
3. **Nu există analiză de trafic.** Aplicația nu are niciun instrument de măsurare a vizitelor,
   deci parametrii UTM nu se văd nicăieri. Recomandare: Cloudflare Web Analytics (fără cookie-uri;
   Cloudflare e deja furnizor) — necesită actualizarea politicii de confidențialitate.
   **Nu se adaugă Meta Pixel / TikTok Pixel** fără banner de cookie-uri și politică actualizată.
4. **Nu se întreabă „Cum ai aflat de noi?”** la creare. Până atunci, atribuirea se face prin
   codurile de reducere per platformă ([`02-strategie.md`](02-strategie.md#6-kpi-și-măsurare)).
5. **Nu există pagini dedicate** pentru nuntă / botez / evenimente de firmă (utile pentru reclame).
6. **Nu există dovadă socială pe site** (testimoniale, număr de evenimente).
7. Video-ul demo are doar muzică, fără voce: bun pentru social cu subtitrări, dar trebuie
   reeditat vertical (9:16) pentru TikTok/Reels.

## 8. Materiale existente în repository, de reutilizat

| Material | Cale | Utilizare |
| --- | --- | --- |
| Logo (fond deschis / închis), SVG + PNG | `brand/memories-logo*.{svg,png}` | finaluri de video, coperți |
| Simbolul (fără text) | `brand/memories-simbol.{svg,png}` | poză de profil pe toate rețelele |
| Video demo 720p / 1080p + poster | `apps/web/public/demo/` | tăieturi de 6–20 s, B-roll |
| Imaginea de previzualizare | `apps/web/app/opengraph-image.png` | link preview, coperți Facebook |
| Paleta și fonturile | `apps/web/app/globals.css` | [`03-brand-si-voce.md`](03-brand-si-voce.md) |
| Texte de interfață | `apps/web/lib/i18n/messages/ro.ts` | capturi de ecran, citate exacte |
