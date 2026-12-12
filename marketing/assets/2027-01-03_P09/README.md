# P09 — V-ați logodit de sărbători? Primii 5 pași

**Publicare:** duminică, 3 ianuarie 2027 · TikTok 20:00 · Instagram 20:30 · Facebook 11:00 (Europe/Bucharest)
**Stare în calendar:** `gata` (produs și verificat; urmează programarea)
**Format:** carusel de 8 slide-uri (TikTok: mod foto 9:16; Instagram: carusel 4:5; Facebook: album 4:5)

## Fișiere

| Platformă | Slide-uri (în ordine) | Dimensiune |
| --- | --- | --- |
| TikTok (mod foto) | `P09_tiktok_01.jpg` … `P09_tiktok_08.jpg` | 1080×1920 |
| Instagram (carusel) | `P09_ig_01.jpg` … `P09_ig_08.jpg` | 1080×1350 |
| Facebook (album) | `P09_fb_01.jpg` … `P09_fb_08.jpg` | 1080×1350 |

JPEG, calitate 95, sRGB. Pe TikTok, coperta e slide-ul 1. Diferențele dintre platforme:
- **Slide-ul 7** are un cod QR real (pe invitație), care duce la linkul UTM al platformei respective.
- **Slide-ul 8** spune „LINK ÎN BIO”, iar pe Facebook „LINK ÎN DESCRIERE”.

Sursa: `marketing/tools/media/p09/` (`slideuri.html` + `render.mjs`). Pentru a randa din nou, rulează:

```
node marketing/tools/media/p09/render.mjs --site https://memories.avify.ro --deps <DEPS> \
  --out marketing/assets/2027-01-03_P09
```

## Slide-urile

Slide-urile cu pași au câte o **fișă de completat** (buget, invitați, date, furnizori): caruselul se salvează și se trimite partenerului, KPI-ul postării.

| # | Antet | Titlu și text | Imagine |
| --- | --- | --- | --- |
| 1 | `01 / 08` | „V-ați logodit de sărbători?” / „Felicitări! Primii **5 pași**, în ordinea care vă scutește de stres.” | Fișa „DUPĂ LOGODNĂ” cu inel desenat și cei 5 pași, cu căsuțe de bifat. Jos: „SALVEAZĂ · TRIMITE PARTENERULUI”, „GLISEAZĂ →” |
| 2 | `02` Pasul 1 | „Bucurați-vă o săptămână. Serios. Nimic nu arde.” / „Spuneți-le întâi celor apropiați. Listele, ofertele și calculele pot aștepta până după sărbători.” | „SĂPTĂMÂNA ASTA”: șapte zile, câte o inimă desenată; „7 ZILE · FĂRĂ LISTE · FĂRĂ OFERTE” |
| 3 | `03` Pasul 2 | „Bugetul, înainte de orice.” / „Cât puneți voi, cât ajută familiile, cât lăsați deoparte pentru neprevăzute. Cifra asta decide aproape tot ce urmează.” | „BUGETUL NUNȚII”: Noi doi, Ajutorul familiilor, Rezervă, Total, cu linii goale în lei |
| 4 | `04` Pasul 3 | „Schița listei de invitați.” / „Numărul decide locația, nu invers. Întâi lista, apoi sala: altfel vă treziți tăind invitați ca să încapă.” | „INVITAȚII, PE SCURT”: Familia mea, Familia ta, Prietenii noștri, În jur de, cu linii goale |
| 5 | `05` Pasul 4 | „Data și locația, împreună.” / „Alegeți 2–3 date posibile și întrebați locațiile de disponibilitate pe toate. O dată flexibilă vă scutește de compromisuri.” | „LUNA PREFERATĂ”: o lună generică, cu trei vineri încercuite, „datele de întrebat” |
| 6 | `06` Pasul 5 | „Fotograful și videograful: cei buni se rezervă primii.” / „După locație, ei sunt următorul telefon. Întrebați direct de data voastră, înainte de pachete și prețuri.” | „DE SUNAT”: Locația — REZERVAT; Fotograful, Videograful — DE SUNAT |
| 7 | `07` Bonus | „Pozele invitaților: codul QR, de pe acum.” / „Creezi evenimentul gratuit, cu data nunții, și descarci codul QR. Îl puneți direct pe invitații. Plătiți doar când îl activați, înainte de nuntă.” | O invitație de nuntă: „Ioana & Radu”, 12.06.2027, cu cod QR real (UTM) și „Scanați la nuntă și adăugați pozele voastre.” |
| 8 | — | Logo · „Salvează lista și trimite-o partenerului.” + recapitularea celor 5 pași | `memories.avify.ro`, ștampila „LINK ÎN BIO” / „LINK ÎN DESCRIERE”, „FELICITĂRI ȘI SPOR LA ORGANIZAT” |

**Verificat în cod, pentru slide-ul 7:**
- data evenimentului poate fi „între azi și peste 2 ani” (`validation.dateRange`), deci o nuntă din 2027 sau din 2028 se poate crea acum;
- codul QR și linkul „rămân aceleași și după activare” (`organizer.qrExplain`), deci pot fi tipărite pe invitații înainte de plată;
- crearea și descărcarea codului sunt gratuite, iar plata vine la activare (F16).

**Schimbări față de calendar:**
- **Fără emoji 🤍 pe slide-uri:** inima albă dispare pe fundalul deschis. Rămâne în descrieri, iar pe slide-uri sunt inimi și un inel desenate.
- **Slide-ul 6 nu dă cifre:** nu spune „cu un an înainte” sau alte termene de rezervare, care nu sunt verificate. Spune doar ordinea: după locație, fotograful.
- **Fișe de completat** în loc de pictograme simple, ca să merite salvat.

## Texte de publicat

### TikTok (mod foto)

Titlu (opțional, câmpul de titlu al postării foto):

```
V-ați logodit de sărbători? Primii 5 pași
```

Descriere:

```
Salvează lista și trimite-o partenerului 💍 #logodna #nunta2027 #mireasa #weddingtok #PozeleInvitatilor
```

### Instagram (carusel)

```
V-ați logodit de sărbători? Felicitări 🤍

Primii pași, în ordinea care vă scutește de stres:
01 Bucurați-vă o săptămână.
02 Bugetul.
03 Schița listei de invitați.
04 Data și locația.
05 Fotograful și videograful.

Și un bonus mic: codul QR pentru pozele invitaților îl puteți avea de pe acum, gratuit, ca să-l puneți direct pe invitații. Plătiți doar când activați evenimentul, înainte de nuntă.

Salvează lista și trimite-o partenerului 💍

#nunta #nunta2027 #mireasa #organizarenunta #nuntaromaneasca #logodna #PozeleInvitatilor #MemoriesRO
```

### Facebook (album)

```
V-ați logodit de sărbători? Felicitări! Primii 5 pași: bucurați-vă o săptămână, bugetul, schița listei de invitați, data și locația, fotograful și videograful.

Bonus: codul QR pentru pozele invitaților îl puteți crea de pe acum, gratuit, și îl puneți direct pe invitații. Plătiți doar când activați evenimentul, înainte de nuntă: https://memories.avify.ro/?utm_source=facebook&utm_medium=social&utm_campaign=q1-2027-lansare&utm_content=p09

#logodna #nunta2027
```

Linkuri UTM (pentru bio pe TikTok și Instagram, în ziua postării):

- TikTok: `https://memories.avify.ro/?utm_source=tiktok&utm_medium=social&utm_campaign=q1-2027-lansare&utm_content=p09`
- Instagram: `https://memories.avify.ro/?utm_source=instagram&utm_medium=social&utm_campaign=q1-2027-lansare&utm_content=p09`

## Text alternativ (Instagram și Facebook, câte unul pe slide)

1. „V-ați logodit de sărbători? Felicitări! Primii 5 pași, în ordinea care vă scutește de stres.” O fișă cu un inel desenat și cinci pași de bifat: bucurați-vă o săptămână, bugetul, schița listei de invitați, data și locația, fotograful și videograful.
2. Pasul 1: bucurați-vă o săptămână, nimic nu arde. Spuneți-le întâi celor apropiați. O săptămână desenată, cu o inimă în fiecare zi, „fără liste, fără oferte”.
3. Pasul 2: bugetul, înainte de orice. O fișă de completat cu sumele puse de voi, ajutorul familiilor, rezerva pentru neprevăzute și totalul.
4. Pasul 3: schița listei de invitați; numărul decide locația, nu invers. O fișă de completat cu numărul de invitați din fiecare familie și dintre prieteni.
5. Pasul 4: data și locația, împreună. Alegeți 2–3 date posibile și întrebați locațiile pe toate. Un calendar cu trei date încercuite.
6. Pasul 5: fotograful și videograful se rezervă primii. O listă: locația rezervată, fotograful și videograful de sunat.
7. Bonus: codul QR pentru pozele invitaților, de pe acum. O invitație de nuntă, Ioana și Radu, 12.06.2027, cu un cod QR și textul „Scanați la nuntă și adăugați pozele voastre”. Evenimentul se creează gratuit, iar plata vine la activare, înainte de nuntă.
8. Logo Memories. „Salvează lista și trimite-o partenerului.” Cei cinci pași, pe scurt, și adresa memories.avify.ro.

## La publicare

1. **TikTok:**
   - Postare foto: încarcă cele 8 imagini în ordine, cu slide-ul 1 copertă.
   - **Sunet**, din TikTok Commercial Music Library: cald, liniștit, fără versuri.
2. **Instagram:**
   - Carusel: încarcă cele 8 imagini în ordine. Formatul 4:5 se păstrează: nu decupa la 1:1.
   - Textul alternativ se pune din „Setări avansate” → „Scrie text alternativ”, pe fiecare imagine.
3. **Facebook:** postare cu 8 fotografii, în ordine, cu textul alternativ pe fiecare.
4. Eticheta AI **nu** e necesară: grafică desenată.
5. Schimbă linkul din bio cu cel UTM al lui P09 la ora postării pe TikTok și pe Instagram.
6. Trece în `calendar.json` `url_publicare` și starea `programat` / `publicat`.
7. **Comentarii** de tipul „și dacă nunta e peste un an?”: evenimentul se creează acum, gratuit, iar codul rămâne același; îl activați oricând înainte de nuntă. Nu pomeni ștergerea evenimentului neactivat (F17, regula din `01`), decât dacă cineva întreabă direct.

## Controlul calității (`06` §4)

**Conținut**
- [x] Afirmațiile despre produs sunt doar pe slide-ul 7 și în descrieri:
  - F2: cod QR;
  - F16: creare și cod gratuite, plata la activare;
  - codul rămâne același după activare;
  - data se poate alege până la 2 ani înainte.
- [x] „Înainte de nuntă” lângă activare: invitații pot încărca doar după activare.
- [x] Sfaturile de organizare sunt generale, fără cifre sau termene inventate.
- [x] Numele de pe invitație sunt fictive.
- [x] Nicio promisiune din `01` §5. Fără prețuri, fără coduri de reducere.
- [x] `{{LINK}}` e înlocuit pe Facebook.

**Limbă**
- [x] Diacritice cu virgulă; fonturile încarcă latin-ext (verificat în script).
- [x] Tonul e conform `03`: cald, de felicitare, nu de vânzare.

**Vizual**
- [x] Paleta și fonturile brandului. Un singur accent per slide:
  - „5 pași”;
  - numărul slide-ului;
  - punctul din logo.
- [x] Nimic nu iese din zona sigură (verificat automat pe fiecare slide, pe toate platformele). Pe TikTok, textul stă între y 250 și 1520, cu 156 px liberi în dreapta.
- [x] **Codul QR e real**, decodat cu OpenCV din JPEG-urile finale, pe toate trei platformele:
  - la mărime întreagă, cu ambele detectoare;
  - la jumătate de mărime, cu cel puțin unul.
- [x] Fără persoane, fără stock, fără conținut generat cu AI.

**Publicare**
- [x] Descrieri, hashtaguri (TikTok 5, Instagram 8, Facebook 2) și link UTM pe platformă.
- [x] Text alternativ pentru fiecare slide.
- [ ] Sunetul și linkul din bio se setează la programare.
