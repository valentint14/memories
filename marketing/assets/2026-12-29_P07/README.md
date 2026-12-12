# P07 — Revelion: pune codul QR pe masă (șablon gratuit)

**Publicare:** marți, 29 decembrie 2026 · TikTok 19:00 · Instagram 19:30 · Facebook 20:00 (Europe/Bucharest)
**Stare în calendar:** `blocat`. Materialele sunt produse și verificate, iar șablonul are adresa **https://memories.avify.ro/sabloane** (`{{LINK_SABLON}}`). Trece în `gata` când:
1. site-ul e publicat (deploy) cu șablonul și adresa de mai sus se deschide;
2. testul fizic de tipar de mai jos e bifat.

## Fișiere

| Platformă | Video | Copertă |
| --- | --- | --- |
| TikTok | `P07_tiktok.mp4` | `P07_tiktok_coperta.jpg` |
| Instagram (Reel) | `P07_reel.mp4` | `P07_reel_coperta.jpg` |
| Facebook (Reel) | `P07_fb.mp4` | `P07_fb_coperta.jpg` |

**Specificații:**
- 1080×1920, 9:16, 30 fps, H.264 High, 17,0 s.
- Pista audio AAC e **goală**; sunetul se adaugă la publicare.
- Fără filigran.

Video-urile diferă prin:
- codul QR (de pe telefon, din șablon, de pe foaie și de pe masă), care duce la linkul UTM al platformei;
- rândul „LINK ÎN BIO” / „LINK ÎN DESCRIERE” de la final.

Cele trei coperte sunt identice (pe copertă nu există cod QR).

Sursa: `marketing/tools/media/p07/` (`scena.html` + `render.mjs`), aceleași dependențe ca la P01.

### Șablonul (lead magnet-ul), în `sablon/`

| Fișier | Ce e |
| --- | --- |
| `sablon-cartonas-qr.html` | **Șablonul de trimis.** Un singur fișier (206 KB), cu fonturile incluse; merge fără internet, în orice browser, pe calculator. |
| `cartonas-qr_{clasic,amuzant,varstnici}_{a6,10x15}.pdf` | 6 PDF-uri de tipografie (cu 3 mm margine de tăiere), cu locul codului gol, „Numele evenimentului” și „DATA”. Pentru cine vrea să le editeze în Canva (import PDF) sau să le dea la tipografie. |
| `previzualizare_{clasic,amuzant,varstnici}.png` | Imagini ale celor trei variante, pentru postări și mesaje. Codul QR din ele duce la site (`utm_source=sablon`), **nu** la un eveniment: nu se tipăresc ca atare. |

Sursa: `marketing/tools/media/p07/sablon-sursa.html` + `construieste.mjs` (reconstruiește tot dosarul `sablon/` și îl verifică).

**Pe site** (după deploy):

| Adresă | Ce e |
| --- | --- |
| https://memories.avify.ro/sabloane | editorul (același fișier, `apps/web/public/sabloane/cartonas-qr.html`) |
| https://memories.avify.ro/sabloane/cartonas-qr_clasic_a6.pdf | PDF-urile, cu aceleași nume ca în `sablon/` |

La orice schimbare a șablonului se rulează din nou `construieste.mjs` cu `--public apps/web/public/sabloane`: copia de pe site se actualizează, iar hash-ul scriptului din politica CSP se recalculează singur.

Linkul „Creează evenimentul gratuit” din editor are `utm_source=sablon&utm_content=p07-sablon`, ca să se vadă câte evenimente vin din șablon.

**Cum se folosește șablonul (pentru clienți; se poate trimite și ca text):**
1. Creezi evenimentul pe site, gratuit, și descarci codul QR (SVG sau PNG) din pagina evenimentului.
2. Deschizi `sablon-cartonas-qr.html` în browser.
3. Alegi fișierul codului QR, scrii numele evenimentului și data.
4. Alegi:
   - varianta: Clasic, Amuzant sau Pentru invitații în vârstă (3 pași mari, numerotați);
   - textul de sub cod: frazele din P23 sau unul scris de tine;
   - mărimea: A6 sau 10×15 cm;
   - unde tipărești: acasă, pe A4, cu semne de tăiere, sau la tipografie, cu margine de 3 mm;
   - fundalul: alb sau crem;
   - jos apar mereu simbolul Memories și adresa site-ului;
   - ilustrația se schimbă singură după textul ales și după variantă (vezi mai jos).
5. „Descarcă PDF”: PDF-ul are exact mărimea aleasă (A4 cu semne de tăiere sau cartonașul cu margine de 3 mm) și se face în browser, fără să trimită codul QR undeva. Se tipărește cu **„Mărime reală / 100%”** (nu „Potrivește în pagină”), acasă sau la tipografie. Carton gros, 250–300 g/m².
6. Înainte de petrecere, scanezi cartonașul tipărit cu două telefoane (un iPhone și un Android).

**Ilustrațiile de pe cartonaș** (desen cu linie, în cerneală; accentul rămâne pe dată și în simbol):

| Textul de sub cod | Ilustrația |
| --- | --- |
| Revelion: „…pozele de la miezul nopții.” | artificii |
| Clasic: „Ai prins un moment frumos?…” | aparat foto |
| Clasic: „Ajută-ne să păstrăm ziua de azi…” | trei poze |
| Amuzant: „Fotograful nu le poate prinde pe toate…” | aparat foto cu bliț |
| Amuzant: „Dacă ai filmat hora…” | note muzicale |
| Scurt: „Scanează. Alege. Gata.” | cei trei pași, desenați |
| Scurt: „Pozele tale, albumul nostru.” | album deschis |
| Romantic: „Ziua noastră, prin ochii voștri.” | verighete |
| Romantic: „Fiecare poză a voastră…” | inimi |
| Romantic: „Mulțumim că sunteți aici…” | ramuri de lauri |
| Text scris de client | după cuvintele din el (revelion, horă, nuntă, iubire, album, poze); altfel lauri (Clasic) sau confetti (Amuzant) |
| Varianta „Pentru invitații în vârstă” | telefonul care scanează codul, cu linie groasă |

Varianta schimbă stilul: la Clasic, ilustrația are linii fine de o parte și de alta, iar colțurile au chenar dublu; la Amuzant, e înclinată, cu confetti, iar în colțuri sunt scântei; la „în vârstă” nu există colțuri decorative.

Codul QR al evenimentului se descarcă gratuit, dar invitații pot încărca doar după ce evenimentul e **activat** (`organizer.qrExplain`). La Revelion, activarea trebuie făcută înainte de 31 decembrie. De aceea textele de mai jos o spun.

## Hook-ul, îndulcit

Calendarul avea „Revelion în 2 zile? Fă asta în 2 minute.” Cele „2 minute” nu sunt măsurate:
- crearea evenimentului cere și codul primit pe email;
- tăierea cartonașului durează cât durează.

Cum la P06 am scos orice timp nemăsurat, aici hook-ul e **„Revelion în 2 zile? Pune asta pe masă.”**, iar textele spun „în trei pași”, nu „în două minute”.

## Cadrele

| Timp | Cadru |
| --- | --- |
| 0,0–2,4 s | „Revelion în **2 zile**?” (vizibil din primul cadru) → „Pune asta pe masă.” Masă de Revelion desenată: două pahare, confeti, un cartonaș **alb**, cu locul codului gol |
| 2,4–7,4 s | PASUL 1 / 3 — „Creezi evenimentul și descarci codul QR.” Telefonul, cu textele reale ale aplicației: „Creează-ți evenimentul” (email `tu@exemplu.ro`, „Revelion 2027”, 31.12.2026, termenii bifați) → „Verifică-ți emailul” / „Codul din email” / „Confirmă” → pagina evenimentului cu codul QR → atingere pe „Descarcă codul QR (PNG)”, apare `qr-3f9a1c07.png` descărcat |
| 7,4–9,6 s | PASUL 2 / 3 — „Îl pui în șablonul de cartonaș.” Variantele Clasic / Amuzant / Pentru invitații în vârstă; codul zboară în cartonașul Clasic; „A6 · 10×15 CM · PDF” |
| 9,6–12,4 s | PASUL 3 / 3 — „Îl tipărești acasă și îl tai.” Foaia A4 iese din imprimantă, cu semnele de tăiere ale șablonului; foarfeca merge pe linia punctată |
| 12,4–13,8 s | „Gata de miezul nopții.” Cartonașul tăiat urcă pe suport, pe masa din hook |
| 13,8–17,0 s | „Scrie **«QR»** în comentarii” + „și îți trimitem șablonul gratuit.” + logo, `memories.avify.ro`, LINK ÎN BIO / DESCRIERE |

Cartonașul din video e chiar varianta Clasic a șablonului (aceleași texte și aceeași așezare).

## Texte de publicat

**Hook pentru voce** (opțional, dacă proprietarul înregistrează): „Ai petrecere de Revelion? Pune asta pe masă.”

### TikTok

```
Scrie «QR» și îți trimitem șablonul de cartonaș 🥂 #revelion #revelion2027 #petrecere #PozeleInvitatilor
```

### Instagram

```
Petrecere de Revelion? Cartonașul cu cod QR pe masă, în trei pași:

1. Creezi evenimentul și descarci codul QR.
2. Îl pui în șablonul nostru de cartonaș.
3. Îl tipărești acasă.

Invitații scanează și încarcă pozele de la miezul nopții direct din telefon, fără aplicație și fără cont. Codul îl descarci gratuit; ca invitații să poată încărca, activezi evenimentul înainte de petrecere.

Scrie «QR» în comentarii și îți trimitem șablonul gratuit 🥂

#revelion #revelion2027 #petrecere #craciun #PozeleInvitatilor #MemoriesRO
```

### Facebook

```
Petrecere de Revelion? Cartonașul cu cod QR, în trei pași: creezi evenimentul și descarci codul, îl pui în șablon, îl tipărești.

Scrie «QR» în comentarii și îți trimitem șablonul gratuit. Evenimentul îl creezi gratuit aici și îl activezi înainte de petrecere, ca invitații să poată încărca: https://memories.avify.ro/?utm_source=facebook&utm_medium=social&utm_campaign=q1-2027-lansare&utm_content=p07

#revelion #PozeleInvitatilor
```

Linkuri UTM pentru bio, în ziua postării:

- TikTok: `https://memories.avify.ro/?utm_source=tiktok&utm_medium=social&utm_campaign=q1-2027-lansare&utm_content=p07`
- Instagram: `https://memories.avify.ro/?utm_source=instagram&utm_medium=social&utm_campaign=q1-2027-lansare&utm_content=p07`

### Răspunsul la «QR» (din `07` §1)

Se trimite în mesaj privat, automat unde platforma permite, altfel manual. Ca răspuns public la comentariu: „Ți-am trimis în privat 🥂”.

```
Salut! 🤍 Uite șablonul de cartonaș pentru codul QR: https://memories.avify.ro/sabloane
Pași: 1) creezi evenimentul pe https://memories.avify.ro (gratuit), 2) descarci codul QR în SVG, 3) îl pui în
șablon, 4) tipărești pe carton gros și testezi cu două telefoane. Spor la pregătiri!
```

Pentru Revelion, adaugă un rând: „Ca invitații să poată încărca, activează evenimentul înainte de 31 decembrie.”

Editorul merge cel mai bine pe calculator. Pe telefon funcționează, dar tipărirea e mai simplă de pe calculator; dacă cineva întreabă, se poate spune asta.

## La publicare

1. **Înainte** (blocant):
   - site-ul publicat cu șablonul: https://memories.avify.ro/sabloane se deschide, încarci un cod QR și apare pe cartonaș;
   - răspunsul automat la «QR» configurat sau o persoană de serviciu pentru mesaje în seara de 29;
   - testul fizic de tipar bifat.
2. Încarcă video-ul platformei.
3. **Sunetul** se adaugă în aplicație, din TikTok Commercial Music Library / Meta Sound Collection:
   - festiv, ușor, cu un beat pe fiecare pas (la 2,4 / 7,4 / 9,6 / 12,4 s);
   - sau vocea proprietarului, cu hook-ul de mai sus.
4. Coperta: `P07_*_coperta.jpg`. Hook-ul și masa sunt în zona sigură 4:5.
5. Lipește descrierea. Pe Instagram, activează „Partajează și în feed”.
6. Eticheta AI **nu** e necesară: grafică desenată.
7. Programează, apoi trece în `calendar.json` `url_publicare` și starea `programat` / `publicat`.
8. KPI: numărul de comentarii «QR» (și de mesaje trimise). Notează-le în raportul săptămânal.

## Controlul calității (`06` §4)

**Conținut**
- [x] Afirmațiile sunt F1, F2 și F16:
  - fără cont și fără aplicație;
  - cod QR pe masă;
  - crearea și codul QR sunt gratuite, iar plata vine la activare.
- [x] Activarea e spusă în textele IG și FB și în răspunsul privat. Fără ea, invitații nu pot încărca.
- [x] **Niciun timp afirmat.** „2 minute” a fost scos (vezi mai sus).
- [x] Ecranele telefonului folosesc textele reale din `ro.ts`:
  - `home.title`, `home.email`, `home.name`, `home.date`, `home.submit`;
  - `code.title`, `code.label`, `code.submit`;
  - `organizer.qrPng`, `organizer.qrSvg`;
  - începutul lui `organizer.qrExplain`.
- [x] Numele fișierului descărcat urmează formatul real: `qr-<8 caractere>.png`.
- [x] Adresa de email e generică (`tu@exemplu.ro`).
- [x] Nicio promisiune din `01` §5. Fără prețuri, fără coduri de reducere.
- [x] `{{LINK}}` e înlocuit pe Facebook. `{{LINK_SABLON}}` e completat: https://memories.avify.ro/sabloane.
- [ ] **Adresa funcționează pe site** (după deploy). De aici nu se poate verifica: domeniul nu e accesibil din mediul de lucru.

**Șablonul (`07` §3)**
- [x] A6 (105×148 mm) și 10×15 cm, vertical.
- [x] PDF de tipar cu margine de 3 mm; MediaBox verificat: 111×154 mm și 106×156 mm.
- [x] Șablon HTML editabil.
- [x] Fundal alb sau hârtie `#f3eee4`.
- [x] Zona QR: 50 mm (Clasic, Amuzant) și 54 mm (Pentru invitații în vârstă). Minimul e 40 mm. Chenar de 2 pt cerneală.
- [x] Pașii scurți sub cod; jos simbolul Memories cu adresa site-ului și „FĂRĂ APLICAȚIE · FĂRĂ CONT”.
- [x] Ilustrație după textul ales, în stilul variantei; ascunsă automat dacă nu are loc (minimum 8 mm).
- [x] Trei variante, cu textele din P23.
- [x] Nimic nu iese din cartonaș sau din zona sigură de 7 mm (verificat automat la fiecare construire).
- [x] Cod QR încărcat în editor (SVG): se afișează curat, fără erori în consolă.
- [x] Randare la 300 dpi decodată cu OpenCV la mărime întreagă și la 25%.
- [x] **Pe site, testat local** (build de producție, `next start`):
  - `/sabloane` răspunde 200 cu editorul, iar PDF-urile cu `application/pdf`;
  - scriptul rulează sub CSP, pe desktop și pe telefon (Pixel 7), fără erori;
  - test e2e nou: `apps/web/tests/e2e/sabloane.spec.ts`.
- [x] **Securitate:**
  - CSP propriu în fișier: scriptul doar după hash, nicio conexiune în afară;
  - un SVG încărcat e curățat de scripturi, legături și atribute `on…`;
  - testat cu un SVG rău-intenționat: nimic nu rulează.
- [ ] **Testul fizic** (obligatoriu, `07` §3), de făcut de om:
  - fiecare variantă tipărită, acasă, la „100%”;
  - scanată cu un iPhone și cu un Android.

**Limbă**
- [x] Diacritice cu virgulă; fonturile încarcă latin-ext (verificat în ambele scripturi).

**Vizual și sunet**
- [x] Paleta și fonturile brandului. Un singur accent per cadru:
  - „2 zile”;
  - data de pe cartonaș;
  - «QR»;
  - punctul din logo.
  - Numărul pasului e în cerneală, ca să nu concureze cu data.
- [x] Textul stă în zona sigură:
  - hook și titluri între y 250 și 650;
  - nimic important sub y 1540;
  - x între 80 și 940.
- [x] **Codul QR e real**, decodat cu OpenCV din MP4-ul comprimat, pe toate trei platformele:
  - la t = 6,5 / 9,0 / 11,2 / 13,3 s, la mărime întreagă;
  - cadrele mari (telefonul, șablonul) și la scară redusă;
  - cartonașele mici (foaia, masa) doar la mărime întreagă.
- [ ] **Sunetul se adaugă la publicare**, din biblioteca comercială.
- [x] Fără persoane, fără filigran, fără conținut generat cu AI.

**Publicare**
- [x] Descrieri, hashtaguri (TikTok 4, Instagram 6, Facebook 2) și link UTM pe platformă.
- [x] Coperte pregătite.
- [ ] Ora și linkul din bio se setează la programare.
