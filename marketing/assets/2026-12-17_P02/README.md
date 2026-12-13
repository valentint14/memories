# P02 — Cum funcționează, în 3 pași

**Publicare:** joi, 17 decembrie 2026 · TikTok 19:00 · Instagram 19:30 · Facebook 20:00 (Europe/Bucharest)
**Stare în calendar:** `gata` (produs și verificat; urmează programarea)
**După publicare:** fixează (pin) postarea pe TikTok și pe Instagram (`02` §5, faza 0).

## Fișiere

| Platformă | Video | Copertă |
| --- | --- | --- |
| TikTok | `P02_tiktok.mp4` | `P02_tiktok_coperta.jpg` |
| Instagram (Reel) | `P02_reel.mp4` | `P02_reel_coperta.jpg` |
| Facebook (Reel) | `P02_fb.mp4` | `P02_fb_coperta.jpg` |

Specificații: 1080×1920, 9:16, 30 fps, H.264 High, 28,5 s, pistă audio AAC **goală**, fără
filigran. Video-urile diferă doar prin ultimul rând din cadrul final („LINK ÎN BIO” pe
TikTok/Instagram, „LINK ÎN DESCRIERE” pe Facebook).

## Ce se vede

**Refăcută pe 2026-12-13 pe noul design** (pagina invitaților cu cartonașul animat, polaroidurile,
cartonașul pentru mese în aplicație). Prima versiune era decupată din vechiul video de prezentare și
arăta pagina invitatului de dinainte.

Imaginile din aplicație sunt **înregistrări reale ale interfeței**, decupate din video-ul de
prezentare de pe site (`apps/web/public/demo/memories-demo-1080.mp4` din commit-ul `0522eee`,
eveniment demonstrativ „Nunta Ana și Mihai”, adrese `@example.com`, ilustrații în loc de poze).
Peste ele: titlurile pașilor, indicatorul `01 02 03` și etichete, în stilul „Foaie de contact”.

| Timp | Pas | Cadru (secunde în video-ul sursă) |
| --- | --- | --- |
| 0,0–2,0 s | Hook | „Cum strângi toate pozele invitaților în 3 pași.” — cartonașul pe masă și telefonul care îl scanează (39,6 s, zoom lent) |
| 2,0–5,0 s | 01 | Formularul: emailul, numele, data (5,6–10,4 s, ×1,6) — „EMAILUL, NUMELE, DATA. FĂRĂ PAROLĂ.” |
| 5,0–6,7 s | 01 | „Descarcă codul QR (SVG/PNG)” și „Fă cartonașul pentru mese” (24,45–25,9 s) — „CODUL QR E DEJA PE CARTONAȘ” |
| 6,7–9,6 s | 01 | Editorul cartonașului: varianta Amuzant, textul ales, previzualizarea (27,2–31,8 s, ×1,6) — „CU EVENIMENTUL ACTIV: ALEGI VARIANTA ȘI TEXTUL” |
| 9,6–11,9 s | 01 | „Pagina invitaților”: previzualizarea pe telefon și „Folosește și pe pagina invitaților” (34,6–37,6 s, ×1,3) — „ȘI PE TELEFONUL INVITAȚILOR” |
| 11,9–14,5 s | 02 | Telefonul scanează cartonașul, „Deschide memories.avify.ro”, se deschide pagina cu același cartonaș (38,7–41,9 s, ×1,2) |
| 14,5–17,9 s | 02 | Telefonul invitatului: numele „Ioana”, „Alege poze și video”, polaroidurile, „Mulțumim, Ioana!” (42,8–48,8 s, ×1,8) |
| 17,9–19,7 s | 02 | Galeria organizatorului trece de la 8 la 12 fișiere, live (45,4–47,2 s) |
| 19,7–21,1 s | 03 | Grila galeriei, cu numele celui care a trimis fiecare poză (52,0–53,4 s) |
| 21,1–23,1 s | 03 | O poză deschisă, cu „Descarcă originalul” (53,8–56,4 s, ×1,3) |
| 23,1–25,0 s | 03 | „Descarcă tot” → „Se pregătește arhiva…” → „Descarcă arhiva (12 fișiere)” (60,2–63,0 s, ×1,3) |
| 25,0–28,5 s | — | Logo + „Creezi gratuit. Plătești la activare.” + `memories.avify.ro` + LINK ÎN BIO / DESCRIERE |

**Fără prețuri pe ecran.** Video-ul de prezentare conține prețuri în mai multe locuri. Decupajele
le ocolesc pe toate:
- alegerea păstrării (14,9–20,3 s) și plata (20,4–23,6 s);
- derularea peste „Prelungește perioada de păstrare” până la 24,45 s;
- nota despre fundalul crem la Krafted (32,0–34,0 s);
- secțiunea „Păstrarea fișierelor” de sub arhivă (decupată în afara cadrului) și finalul (64–68,5 s).

Am verificat cadru cu cadru segmentele de lângă aceste zone, la fiecare 1/6 s.

## Texte de publicat

### TikTok

```
1. Creezi evenimentul. 2. Invitații scanează. 3. Tu ai toate pozele. Atât 📲 #nunta2027 #mireasa #weddingtok #nuntaromaneasca #PozeleInvitatilor
```

### Instagram

```
Cum funcționează Memories, în 3 pași:

01 — Creezi evenimentul, îl activezi și îți faci cartonașul pentru mese. Codul QR e deja pus, iar invitații văd același cartonaș pe telefon.
02 — Invitații îl scanează și încarcă pozele și filmările din browser. Fără cont, fără aplicație.
03 — Tu vezi totul pe măsură ce vine, descarci originalele și ștergi ce nu vrei.

Creezi evenimentul gratuit și descarci codul QR; plătești doar când îl activezi. Link în bio.

#nunta #nunta2027 #mireasa #organizarenunta #nuntaromaneasca #logodna #PozeleInvitatilor #MemoriesRO
```

### Facebook

```
Cum funcționează Memories, în 3 pași:

01 — Creezi evenimentul, îl activezi și îți faci cartonașul pentru mese. Codul QR e deja pus, iar invitații văd același cartonaș pe telefon.
02 — Invitații îl scanează și încarcă pozele și filmările din browser. Fără cont, fără aplicație.
03 — Tu vezi totul pe măsură ce vine, descarci originalele și ștergi ce nu vrei.

Creezi evenimentul gratuit; plătești doar când îl activezi: https://memories.avify.ro/?utm_source=facebook&utm_medium=social&utm_campaign=q1-2027-lansare&utm_content=p02

#nunta2027 #PozeleInvitatilor
```

## La publicare

1. Încarcă video-ul platformei.
2. **Sunetul**, adăugat în aplicație: instrumental din TikTok Commercial Music Library / Meta Sound
   Collection, liniștit, 90–110 BPM. Opțional, voce peste imagine (proprietarul), după scriptul din
   calendar: „Trei pași și ai toate pozele invitaților. Creezi evenimentul și îți faci cartonașul
   pentru mese. Invitații scanează și încarcă din browser, fără cont, fără instalare. Tu vezi totul
   pe măsură ce vine și descarci originalele.”
3. Coperta: `P02_*_coperta.jpg` (titlul e în zona sigură 4:5 a grilei de profil).
4. Lipește descrierea. Pe Instagram: „Partajează și în feed” activat.
5. Eticheta AI: **nu** e necesară (înregistrări reale ale interfeței și grafică).
6. Programează, apoi fixează postarea pe TikTok și Instagram.
7. Treci în `calendar.json` `url_publicare` și starea `programat` / `publicat`.

## Controlul calității (`06` §4)

**Conținut**
- [x] Afirmațiile sunt F1, F2, F8, F9, F10, F16, F27, F29 și F30; în imagini se văd doar funcțiile reale ale aplicației.
- [x] **Niciun preț pe ecran** (vezi mai sus); „Creezi gratuit. Plătești la activare.” = F16.
- [x] Nicio promisiune din `01` §5.
- [x] Toate variabilele înlocuite (`{{LINK}}` în textul de Facebook).
- [x] Nu e folosit niciun cod de reducere.

**Limbă**
- [x] Diacritice cu virgulă; fonturile încarcă latin-ext (verificat în script).
- [x] Ton conform `03`.

**Vizual și sunet**
- [x] Paleta și fonturile brandului; un singur accent per cadru (pasul activ).
- [x] Textul stă în zona sigură (titluri între y 170 și 480, etichete deasupra lui y 1540, x ≤ 940).
- [x] Video-ul nu are voce, iar tot mesajul e scris pe ecran.
- [ ] **Sunetul se adaugă la publicare**, din biblioteca comercială.
- [x] Fără filigran.
- [x] Fără persoane reale: datele din imagini sunt demonstrative (Ana și Mihai, `@example.com`,
  ilustrații în loc de poze).
- [x] Fără conținut generat cu AI.
- [x] **Niciun cod QR scanabil care să nu ducă la noi:** în noul video de prezentare, codul de pe
  cartonaș duce la `https://memories.avify.ro` (pagina principală). Verificat cu OpenCV pe toate
  cadrele celor trei video-uri, la mărime întreagă, la jumătate și la dublu: singurul cod decodat e
  `https://memories.avify.ro` (0,0–14,3 s). Nu are UTM; linkul cu UTM e în descriere.

**Publicare**
- [x] Descrieri, hashtaguri (TikTok 5, Instagram 8, Facebook 2) și link UTM pe platformă.
- [x] Coperte pregătite.
- [ ] Ora și fixarea (pin) se fac la programare.

**De știut:** cartonașul pentru mese (5,0–11,9 s) există doar cu evenimentul activ (F27); eticheta
o spune, iar descrierile spun „îl activezi”. Dacă interfața aplicației se schimbă vizibil, se reface
întâi video-ul de prezentare (`marketing/tools/media/demo/`), apoi P02, cu momentele noi în `SEGMENTE`.

## Refacere

```bash
npm i --prefix /tmp/p01-deps @fontsource/newsreader @fontsource/ibm-plex-sans @fontsource/ibm-plex-mono qrcode
node marketing/tools/media/p02/render.mjs --site https://memories.avify.ro --deps /tmp/p01-deps \
  --out marketing/assets/2026-12-17_P02
```

Segmentele (secunde în sursă și decupaje) se schimbă în `SEGMENTE`, în `render.mjs`.
