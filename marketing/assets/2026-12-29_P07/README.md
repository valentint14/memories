# P07 — Revelion: cartonașul cu cod QR, gata de tipărit

**Publicare:** marți, 29 decembrie 2026 · TikTok 19:00 · Instagram 19:30 · Facebook 20:00 (Europe/Bucharest)

**Stare în calendar:** `blocat`. Materialele sunt produse și verificate. Trece în `gata` când:
1. site-ul e publicat (deploy) cu „Cartonașul pentru mese” (`specs/006-cartonas-krafted`), verificat pe un eveniment activ de test;
2. proprietarul a luat deciziile pentru Krafted by AVIFY din `specs/006-cartonas-krafted/spec.md`:
   - termenii pentru produse fizice;
   - firma care facturează și contul Stripe;
   - termenul de livrare;
3. testul fizic de tipar de mai jos e bifat.

**Refăcută pe 2026-12-12, la decizia proprietarului: „Le refac pentru clienți”.**
- Șablonul gratuit, public (`/sabloane`, „Scrie «QR» și îți trimitem șablonul”), nu mai există.
- Cartonașul se face doar pentru evenimentele **activate** (plătite), în pagina evenimentului. Organizatorul îl descarcă în PDF sau îl comandă prin **Krafted by AVIFY**.
- Mesajul postării: „Cu evenimentul activ primești cartonașul gata de tipărit, sau ți-l trimitem noi prin Krafted by AVIFY.”
- Formatul 10×15 a fost scos; au rămas A6 și 7×9 cm.

## Fișiere

În `memories-media/2026-12-29_P07/` (Git LFS):

| Platformă | Video | Copertă |
| --- | --- | --- |
| TikTok | `P07_tiktok.mp4` | `P07_tiktok_coperta.jpg` |
| Instagram (Reel) | `P07_reel.mp4` | `P07_reel_coperta.jpg` |
| Facebook (Reel) | `P07_fb.mp4` | `P07_fb_coperta.jpg` |

**Specificații:**
- 1080×1920, 9:16, 30 fps, H.264 High, 18,0 s.
- Pista audio AAC e **goală**; sunetul se adaugă la publicare.
- Fără filigran.

Video-urile diferă prin:
- codul QR (de pe cartonaș, din editor, de pe foaie, din cutie și de pe masă), care duce la linkul UTM al platformei;
- rândul „LINK ÎN BIO” / „LINK ÎN DESCRIERE” de la final.

Cele trei coperte sunt identice: pe copertă nu există cod QR.

Sursa: `marketing/tools/media/p07/`, adică `scena.html` + `render.mjs`, cu aceleași dependențe ca la P01.

**Cartonașul din video e chiar cel din aplicație.** `render.mjs` importă `apps/web/lib/card/layout.ts` și `card.css`, iar ilustrația se potrivește la fel ca în aplicație (`fitMotif`). Dacă se schimbă desenul cartonașului în aplicație, se rulează din nou `render.mjs` și video-ul îl urmează.

Cartonașul din video:
- A6, varianta Clasic, fundal alb;
- „Revelion 2027”, 31.12.2026, textul de Revelion („Scanează și adaugă pozele de la miezul nopții.”);
- codul QR are marginea albă de 4 module, ca în aplicație.

Fostul dosar `sablon/` a fost șters, iar împreună cu el au dispărut:
- HTML-ul de sine stătător;
- PDF-urile A6 / 10×15;
- previzualizările;
- `construieste.mjs` și `sablon-sursa.html`.

Istoria lor rămâne în git.

## Cadrele

| Timp | Cadru |
| --- | --- |
| 0,0–2,4 s | „Revelion în **2 zile**?” (vizibil din primul cadru) → „Pune asta pe masă.” Masă de Revelion desenată: două pahare, confeti, un cartonaș **alb**, cu locul codului gol |
| 2,4–7,6 s | PASUL 1 / 2 — „Activezi evenimentul și deschizi cartonașul.” Telefonul, cu textele reale ale aplicației: „Plată primită pe 29 decembrie 2026, 16:10…”, foaia „CARTONAȘUL PENTRU MESE” și atingere pe „Fă cartonașul pentru mese”. Apoi „Cartonașul cu cod QR”, cu variantele și cartonașul gata, cu codul pus. Atingere pe „Descarcă PDF”, apare „Gata: cartonas-qr_revelion-2027_a6_a4.pdf”. Dedesubt: „ȚI-L FACEM NOI · KRAFTED BY AVIFY” / „Plătește și comandă” |
| 7,6–10,4 s | PASUL 2 / 2 — „Îl tipărești acasă și îl tai.” Foaia A4 a PDF-ului real (cartonașul centrat, cu semne de tăiere) iese din imprimantă; foarfeca merge pe linia punctată |
| 10,4–13,0 s | SAU — „Ți-l trimitem noi, prin Krafted by AVIFY.” Cinci cartonașe cad în cutie, capacul se închide, apare eticheta „KRAFTED BY AVIFY · CARTONAȘE CU COD QR”, cutia pleacă |
| 13,0–14,4 s | „Gata de miezul nopții.” Cartonașul urcă pe suport, pe masa din hook |
| 14,4–18,0 s | „Cu evenimentul **activ**, primești cartonașul gata de tipărit, sau ți-l trimitem noi prin Krafted by AVIFY.” + logo, `memories.avify.ro`, LINK ÎN BIO / DESCRIERE |

Video-ul nu afișează niciun preț. Prețurile Krafted (`01` §4) apar doar în răspunsuri, verificate pe site.

## Texte de publicat

**Hook pentru voce** (opțional, dacă proprietarul înregistrează): „Ai petrecere de Revelion? Pune asta pe masă.”

### TikTok

```
Cu evenimentul activ primești cartonașul gata de tipărit, sau ți-l trimitem noi prin Krafted by AVIFY 🥂 Scrie «QR» și îți trimitem pașii. #revelion #revelion2027 #petrecere #PozeleInvitatilor
```

### Instagram

```
Petrecere de Revelion? Pune codul QR pe masă.

Cu evenimentul activ primești cartonașul gata de tipărit: codul e deja pus, alegi varianta și textul și descarci PDF-ul. Îl tipărești acasă, sau ți-l trimitem noi prin Krafted by AVIFY. Pentru Revelion, cel mai sigur e să-l tipărești acasă.

Invitații scanează și încarcă pozele de la miezul nopții direct din telefon, fără aplicație și fără cont.

Scrie «QR» în comentarii și îți trimitem pașii 🥂

#revelion #revelion2027 #petrecere #craciun #PozeleInvitatilor #MemoriesRO
```

### Facebook

```
Petrecere de Revelion? Cu evenimentul activ primești cartonașul cu cod QR gata de tipărit, sau ți-l trimitem noi prin Krafted by AVIFY. Invitații scanează și încarcă pozele de la miezul nopții, fără aplicație și fără cont.

Pentru Revelion, cel mai sigur e să-l tipărești acasă. Evenimentul îl creezi gratuit aici și îl activezi înainte de petrecere: https://memories.avify.ro/?utm_source=facebook&utm_medium=social&utm_campaign=q1-2027-lansare&utm_content=p07

#revelion #PozeleInvitatilor
```

Linkuri UTM pentru bio, în ziua postării:

- TikTok: `https://memories.avify.ro/?utm_source=tiktok&utm_medium=social&utm_campaign=q1-2027-lansare&utm_content=p07`
- Instagram: `https://memories.avify.ro/?utm_source=instagram&utm_medium=social&utm_campaign=q1-2027-lansare&utm_content=p07`

### Răspunsul la «QR» (din `07` §1)

Se trimite în mesaj privat: automat unde platforma permite, altfel manual. Ca răspuns public la comentariu: „Ți-am trimis în privat 🥂”.

```
Salut! 🤍 Cartonașul cu codul QR îl primești gata făcut, cu evenimentul tău: 1) creezi evenimentul
pe https://memories.avify.ro (gratuit), 2) îl activezi, 3) în pagina evenimentului apeși „Fă cartonașul
pentru mese”, alegi varianta și textul. Apoi descarci PDF-ul și îl tipărești acasă, pe carton gros, sau
ți-l trimitem noi, prin Krafted by AVIFY (30 de lei transport și împachetat, cartonașele din pachet
incluse). Spor la pregătiri!
```

Pentru Revelion, adaugă un rând: „Ca invitații să poată încărca, activează evenimentul înainte de 31 decembrie. Pentru Revelion, tipărește cartonașul acasă: comanda prin curier poate să nu ajungă la timp.”

**Nu promite livrare până pe 31** până când proprietarul nu confirmă termenul de livrare Krafted.

## La publicare

1. **Înainte** (blocant):
   - site-ul publicat cu „Cartonașul pentru mese”; pe un eveniment activ de test, `/events/{id}/cartonas` se deschide și „Descarcă PDF” produce PDF-ul;
   - deciziile Krafted luate (vezi sus); dacă nu sunt, P07 se amână sau se înlocuiește din rezervă (`06` §8), pentru că video-ul arată Krafted;
   - răspunsul automat la «QR» configurat sau o persoană de serviciu pentru mesaje în seara de 29;
   - testul fizic de tipar bifat.
2. Încarcă video-ul platformei.
3. **Sunetul** se adaugă în aplicație, din TikTok Commercial Music Library / Meta Sound Collection:
   - festiv, ușor, cu un beat pe fiecare schimbare (la 2,4 / 7,6 / 10,4 / 13,0 s);
   - sau vocea proprietarului, cu hook-ul de mai sus.
4. Coperta: `P07_*_coperta.jpg`. Hook-ul și masa sunt în zona sigură 4:5.
5. Lipește descrierea. Pe Instagram, activează „Partajează și în feed”.
6. Eticheta AI **nu** e necesară: grafică desenată.
7. Programează, apoi trece în `calendar.json` `url_publicare` și starea `programat` / `publicat`.
8. KPI: comentariile «QR» și activările din linkul P07. Notează-le în raportul săptămânal.

## Controlul calității (`06` §4)

**Conținut**
- [x] Afirmațiile sunt F1, F2, F16, F27 și F28 (`01` §3):
  - fără cont și fără aplicație;
  - cod QR pe masă;
  - crearea și codul QR sunt gratuite, iar plata vine la activare;
  - cartonașul vine cu evenimentul activ;
  - Krafted îl tipărește și îl trimite.
- [x] Activarea e spusă în video („Cu evenimentul **activ**”), în textele IG și FB și în răspunsul privat.
- [x] **Niciun timp afirmat.** Nici pentru crearea evenimentului, nici pentru livrare. Textele spun că, pentru Revelion, e mai sigur tipăritul acasă.
- [x] Fără prețuri în video și în descrieri; în DM, doar din `01` §4, verificate pe site.
- [x] Ecranele telefonului folosesc textele reale din `ro.ts`:
  - `payment.received`;
  - `card.sheetTitle`, `card.sheetExplain`, `card.sheetLink`;
  - `card.pageTitle`;
  - `card.variant.*`;
  - `card.download`, `card.downloaded`;
  - `card.orderTitle`, `card.order`.
- [x] Numele PDF-ului urmează formatul real (`pdfFileName`): `cartonas-qr_revelion-2027_a6_a4.pdf`.
- [x] Nicio promisiune din `01` §5. Fără coduri de reducere.
- [x] `{{LINK}}` e înlocuit pe Facebook.
- [ ] **Funcția e publicată pe site** (după deploy). De aici nu se poate verifica, pentru că domeniul nu e accesibil din mediul de lucru. Local e testată (e2e `apps/web/tests/e2e/cartonas.spec.ts`).

**Cartonașul (`07` §3)**
- [x] Desenul real al aplicației: `layout.ts` + `card.css`, A6, Clasic.
- [x] Zona QR: 50 mm, cu marginea albă a codului.
- [x] Ilustrația (artificii, după textul de Revelion) e potrivită ca în aplicație.
- [ ] **Testul fizic** (obligatoriu, `07` §3), de făcut de om: un cartonaș A6 și unul 7×9 descărcate din aplicație, tipărite acasă la „100%” și scanate cu un iPhone și cu un Android.

**Limbă**
- [x] Diacritice cu virgulă; fonturile încarcă latin-ext (verificat în `render.mjs`).

**Vizual și sunet**
- [x] Paleta și fonturile brandului. Un singur accent pe cadru:
  - „2 zile”;
  - data de pe cartonaș;
  - „activ”;
  - punctul din logo.
  - Etichetele pașilor sunt în cerneală.
- [x] Textul stă în zona sigură:
  - hook și titluri între y 250 și 650;
  - nimic important sub y 1540;
  - x între 80 și 1000.
- [x] **Codul QR e real**, decodat cu OpenCV din MP4-ul comprimat, pe toate trei platformele:
  - la t = 6,5 s (editorul de pe telefon, cu mărire de 2–3×);
  - la t = 9,5 s (foaia A4);
  - la t = 13,8 s (cartonașul de pe masă, la mărime întreagă).
  - În cutie, cartonașele sunt acoperite parțial, deci acolo codul nu se citește. E intenționat.
- [ ] **Sunetul se adaugă la publicare**, din biblioteca comercială.
- [x] Fără persoane, fără filigran, fără conținut generat cu AI.

**Publicare**
- [x] Descrieri, hashtaguri (TikTok 4, Instagram 6, Facebook 2) și link UTM pe platformă.
- [x] Coperte pregătite.
- [ ] Ora și linkul din bio se setează la programare.
