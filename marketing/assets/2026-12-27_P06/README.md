# P06 — Nici bunica nu are nevoie de aplicație (pas cu pas)

**Publicare:** duminică, 27 decembrie 2026 · TikTok 20:00 · Instagram 20:30 · Facebook 11:00 (Europe/Bucharest)
**Stare în calendar:** `gata` (produs și verificat; urmează programarea)

## Fișiere

| Platformă | Video | Copertă |
| --- | --- | --- |
| TikTok | `P06_tiktok.mp4` | `P06_tiktok_coperta.jpg` |
| Instagram (Reel) | `P06_reel.mp4` | `P06_reel_coperta.jpg` |
| Facebook (Reel) | `P06_fb.mp4` | `P06_fb_coperta.jpg` |

**Specificații:**
- 1080×1920, 9:16, 30 fps, H.264 High, 21,0 s.
- Pista audio AAC e **goală**; sunetul se adaugă la publicare.
- Fără filigran.

Video-urile diferă doar prin codul QR din camera telefonului, care duce la linkul UTM al platformei,
și prin rândul „LINK ÎN BIO” / „LINK ÎN DESCRIERE” de la final.

Sursa: `marketing/tools/media/p06/` (`scena.html` + `render.mjs`), aceleași dependențe ca la P01.

## De ce nu e „cronometrat”

Calendarul cerea o filmare continuă, pe un telefon real, cu un cronometru care se oprește la timpul
măsurat (`{{TIMP_MASURAT}}`). Timpul acela nu există încă: trebuie măsurat de om, pe un telefon, în
evenimentul de test. Un cronometru inventat ar fi o afirmație falsă („am cronometrat”).

Am făcut varianta care nu promite niciun timp:
- **„Uite tot ce au de făcut”**, cu cei patru pași reali ai invitatului;
- desenați, cu textele exacte ale paginii de încărcare.

Am verificat în cod că încărcarea pornește singură imediat după alegerea pozelor
(`UploadClient.tsx`: `queue.add` la `onChange`). Pasul 4 e deci corect.

**Varianta cronometrată rămâne posibilă mai târziu.** Pentru ea:
1. Proprietarul filmează pe telefon, într-un singur cadru, drumul complet în evenimentul de test.
2. Măsoară timpul și îl trece în locul lui `{{TIMP_MASURAT}}`, în textele postării noi.
3. Se publică separat, ca postare nouă. Dacă timpul trece de 30 s, regula din calendar cere hook-ul
   „Am încercat cu bunica.”, fără cronometru.

## Cadrele

**Refăcute pe 2026-12-13 pe noul design al paginii invitatului.** Telefonul arată acum varianta de
cartonaș „Pentru invitații în vârstă”, cea făcută pentru publicul acestei postări:
- cartonașul tipărit are pașii mari, ca în `apps/web/lib/card/layout.ts`;
- pagina îi repetă sus, ca în `GuestCard.tsx` și `guest.card.step1–3`, iar butonul negru pulsează (`gc-pulse`);
- fișierele trimise apar ca polaroiduri care se „developează” pe măsură ce urcă (`FileRow.tsx`);
- la final apare „Mulțumim!” (`UploadSummary.tsx`).

Prima versiune arăta pagina de dinainte: titlul și textul de bun venit, apoi lista de fișiere.

| Timp | Cadru |
| --- | --- |
| 0,0–2,6 s | „„Invitații mei nu sunt tehnici.”” (vizibil din primul cadru) → „Uite **tot** ce au de făcut:” + patru cadre numerotate: 01 · CAMERA, 02 · LINKUL, 03 · POZELE, 04 · GATA |
| 2,6–5,6 s | PASUL 1 / 4 — „Deschide camera și o îndreaptă spre cod.” Camera vede cartonașul „Nunta Ioana și Radu”, varianta pentru invitați în vârstă (cod QR real, sub el pașii 1–3: „Deschide camera telefonului.”, „Îndreaptă-l spre pătrățel.”, „Apasă pe link și alege pozele.”); cadranul se strânge, apare linkul `memories.avify.ro`, atingere |
| 5,6–8,6 s | PASUL 2 / 4 — „Atinge linkul. Pagina îi arată pașii.” Pagina invitatului: cartonașul cu data, numele și pașii mari („Apasă butonul negru de jos”, „Alege pozele din telefon”, „Gata, le-am primit”), „CINE TRIMITE” / „Numele tău (opțional)”, „+ Alege poze și video” care pulsează, „Fă o poză”; atingere pe butonul negru |
| 8,6–11,6 s | PASUL 3 / 4 — „Alege pozele din telefon.” Galeria telefonului (generică): trei poze bifate, „Adaugă (3)” |
| 11,6–15,6 s | PASUL 4 / 4 — „Gata. Pozele se încarcă singure.” „FIȘIERELE TALE 0 / 3 → 3 / 3”: trei polaroiduri care se developează, „Se încarcă… %”, „Încărcat” cu bifă verde, apoi „Mulțumim!” și „✓ 3 fișiere încărcate” (textele reale) |
| 15,6–18,6 s | „Fără cont. Fără aplicație. Fără parole.” + „Merge pe iPhone și pe Android, direct în browser.” |
| 18,6–21,0 s | Logo, `memories.avify.ro`, LINK ÎN BIO / DESCRIERE, „Trimite-i asta cuiva care se îngrijorează pentru invitații mai în vârstă.” |

## Texte de publicat

### TikTok

```
Patru pași. Fără aplicație, fără cont 📲 #nunta2027 #mireasa #weddingtok #nuntaromaneasca #PozeleInvitatilor
```

### Instagram

```
«Invitații mei nu sunt tehnici.» Nici nu trebuie să fie.

Tot drumul unui invitat: deschide camera, atinge linkul, alege pozele. Gata, se încarcă singure. Fără aplicație de instalat, fără cont, fără parole. Merge direct din browserul telefonului, pe iPhone sau pe Android.

Iar dacă alegi cartonașul «Pentru invitații în vârstă», pașii sunt scriși mare și pe masă, și pe pagina care se deschide.

Trimite-i asta cuiva care se îngrijorează pentru invitații mai în vârstă 🤍

#nunta #nunta2027 #mireasa #organizarenunta #nuntaromaneasca #logodna #PozeleInvitatilor #MemoriesRO
```

### Facebook

```
«Invitații mei nu sunt tehnici.» Nici nu trebuie să fie.

Camera, linkul, pozele. Atât. Fără aplicație, fără cont, fără parole, direct din browserul telefonului.

Încearcă: https://memories.avify.ro/?utm_source=facebook&utm_medium=social&utm_campaign=q1-2027-lansare&utm_content=p06

#nunta2027 #PozeleInvitatilor
```

Linkuri UTM pentru bio, în ziua postării:

- TikTok: `https://memories.avify.ro/?utm_source=tiktok&utm_medium=social&utm_campaign=q1-2027-lansare&utm_content=p06`
- Instagram: `https://memories.avify.ro/?utm_source=instagram&utm_medium=social&utm_campaign=q1-2027-lansare&utm_content=p06`

## La publicare

1. Încarcă video-ul platformei.
2. **Sunetul** se adaugă în aplicație, din TikTok Commercial Music Library / Meta Sound Collection:
   - ritmat, ușor, cu un beat pe fiecare pas (la 2,6 / 5,6 / 8,6 / 11,6 s).
   - Opțional, voce peste imagine (proprietarul): „Cât de greu e pentru un invitat? Deschide camera.
     Atinge linkul. Alege pozele. Gata.”
3. Coperta: `P06_*_coperta.jpg`. Hook-ul și cele patru cadre sunt în zona sigură 4:5.
4. Lipește descrierea. Pe Instagram, activează „Partajează și în feed”.
5. Eticheta AI **nu** e necesară: grafică desenată.
6. Programează, apoi trece în `calendar.json` `url_publicare` și starea `programat` / `publicat`.
7. **Comentarii cu obiecții** („și dacă nu are semnal?”, „și pe telefoane vechi?”): răspunde din `07` §1.
   Notează obiecțiile noi în raportul săptămânal; ele sunt KPI-ul postării.

## Controlul calității (`06` §4)

**Conținut**
- [x] Afirmațiile sunt F1, F2, F3, F21, F27, F29 și F30:
  - fără cont și fără aplicație, din browser;
  - cod QR sau link;
  - iPhone și Android;
  - numele e opțional;
  - varianta pentru invitați în vârstă, cu pașii pe cartonaș și pe pagină (cu evenimentul activ);
  - polaroidurile și „Mulțumim!”.
- [x] „Fără parole” e adevărat pentru invitat: fără cont, nu există parolă.
- [x] **Niciun timp afirmat.** Cronometrul din calendar a fost scos până la o măsurătoare reală.
- [x] Pasul 4 e verificat în cod: încărcarea pornește singură după alegere.
- [x] Galeria telefonului e generică (nu imită un sistem de operare anume). Numele sunt fictive.
- [x] Nicio promisiune din `01` §5. Fără prețuri, fără coduri de reducere.
- [x] Variabilele sunt înlocuite: `{{LINK}}` pe Facebook. `{{TIMP_MASURAT}}` nu mai e folosit.

**Limbă**
- [x] Diacritice cu virgulă; fonturile încarcă latin-ext (verificat în script).
- [x] Tonul e conform `03`: liniștitor, fără să-i ia peste picior pe cei în vârstă.

**Vizual și sunet**
- [x] Paleta și fonturile brandului. Un singur accent per cadru:
  - „tot”;
  - numărul pasului;
  - punctul din logo.
  - Verdele „Încărcat” e culoarea de succes.
- [x] Textul stă în zona sigură: hook și titluri între y 250 și 650, telefonul se termină la y 1520, x între 80 și 940.
- [x] **Codul QR e real.** Decodat cu OpenCV din MP4-ul comprimat, cadru cu cadru, la mărime întreagă și la jumătate, pe toate trei platformele: se citește între 2,6 și 5,6 s și duce la linkul UTM al platformei; niciun alt cod în video.
- [x] Video-ul nu are voce, iar tot mesajul e scris pe ecran.
- [ ] **Sunetul se adaugă la publicare**, din biblioteca comercială.
- [x] Fără persoane, fără filigran, fără conținut generat cu AI.

**Publicare**
- [x] Descrieri, hashtaguri (TikTok 5, Instagram 8, Facebook 2) și link UTM pe platformă.
- [x] Coperte pregătite.
- [ ] Ora și linkul din bio se setează la programare.
