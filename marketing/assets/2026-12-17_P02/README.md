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

Specificații: 1080×1920, 9:16, 30 fps, H.264 High, 27,5 s, pistă audio AAC **goală**, fără
filigran. Video-urile diferă doar prin ultimul rând din cadrul final („LINK ÎN BIO” pe
TikTok/Instagram, „LINK ÎN DESCRIERE” pe Facebook).

## Ce se vede

Imaginile din aplicație sunt **înregistrări reale ale interfeței**, decupate din video-ul de
prezentare de pe site, prima versiune (`apps/web/public/demo/memories-demo-1080.mp4` din commit-ul
`38d9677`; video-ul de pe site a fost refăcut după noul design), eveniment demonstrativ
„Nunta Ana și Mihai”, adrese `@example.com`). Peste ele: titlurile pașilor, indicatorul
`01 02 03` și etichete, în stilul „Foaie de contact”.

| Timp | Pas | Cadru (secunde în video-ul sursă) |
| --- | --- | --- |
| 0,0–2,2 s | Hook | „Cum strângi toate pozele invitaților în 3 pași.” — cartonașul QR de pe masă (34,4 s, zoom lent) |
| 2,2–5,6 s | 01 | Formularul: emailul, numele, data (5,4–9,9 s, trei detalii) — „EMAILUL, NUMELE, DATA. FĂRĂ PAROLĂ.” |
| 5,6–8,4 s | 01 | Linkul de încărcare și butoanele „Descarcă codul QR (SVG/PNG)” (30,2–33,0 s) |
| 8,4–11,2 s | 02 | Telefonul scanează cartonașul și se deschide pagina invitatului (34,4–37,2 s) |
| 11,2–14,4 s | 02 | Telefonul invitatului: nume, „Alege poze și video”, încărcarea (38,6–43,4 s, ×1,5) |
| 14,4–17,2 s | 02 | Galeria organizatorului se umple live (41,6–44,4 s) |
| 17,2–19,0 s | 03 | Grila galeriei, cu numele celui care a trimis fiecare poză (47,4–49,2 s) |
| 19,0–21,8 s | 03 | O poză deschisă, cu „Descarcă originalul” (50,0–52,8 s) |
| 21,8–24,0 s | 03 | „Descarcă tot” → „Descarcă arhiva (12 fișiere)” (54,3–56,5 s) |
| 24,0–27,5 s | — | Logo + „Creezi gratuit. Plătești la activare.” + `memories.avify.ro` + LINK ÎN BIO / DESCRIERE |

**Fără prețuri pe ecran.** Video-ul de prezentare conține plata și opțiunile de păstrare, cu
prețuri. Decupajele le ocolesc pe toate: plata (24–26 s), alegerea păstrării (16–22 s),
derularea de la 29,4–29,8 s, rândul „preț final” din galerie și lista de sub „Descarcă tot”.
Am verificat cadru cu cadru, la fiecare jumătate de secundă.

## Texte de publicat

### TikTok

```
1. Creezi evenimentul. 2. Invitații scanează. 3. Tu ai toate pozele. Atât 📲 #nunta2027 #mireasa #weddingtok #nuntaromaneasca #PozeleInvitatilor
```

### Instagram

```
Cum funcționează Memories, în 3 pași:

01 — Creezi evenimentul și descarci codul QR pentru mese.
02 — Invitații îl scanează și încarcă pozele și filmările din browser. Fără cont, fără aplicație.
03 — Tu vezi totul pe măsură ce vine, descarci originalele și ștergi ce nu vrei.

Creezi evenimentul gratuit și descarci codul QR; plătești doar când îl activezi. Link în bio.

#nunta #nunta2027 #mireasa #organizarenunta #nuntaromaneasca #logodna #PozeleInvitatilor #MemoriesRO
```

### Facebook

```
Cum funcționează Memories, în 3 pași:

01 — Creezi evenimentul și descarci codul QR pentru mese.
02 — Invitații îl scanează și încarcă pozele și filmările din browser. Fără cont, fără aplicație.
03 — Tu vezi totul pe măsură ce vine, descarci originalele și ștergi ce nu vrei.

Creezi evenimentul gratuit; plătești doar când îl activezi: https://memories.avify.ro/?utm_source=facebook&utm_medium=social&utm_campaign=q1-2027-lansare&utm_content=p02

#nunta2027 #PozeleInvitatilor
```

## La publicare

1. Încarcă video-ul platformei.
2. **Sunetul**, adăugat în aplicație: instrumental din TikTok Commercial Music Library / Meta Sound
   Collection, liniștit, 90–110 BPM. Opțional, voce peste imagine (proprietarul), după scriptul din
   calendar: „Trei pași și ai toate pozele invitaților. Creezi evenimentul și descarci codul QR
   pentru mese. Invitații scanează și încarcă din browser, fără cont, fără instalare. Tu vezi totul
   pe măsură ce vine și descarci originalele.”
3. Coperta: `P02_*_coperta.jpg` (titlul e în zona sigură 4:5 a grilei de profil).
4. Lipește descrierea. Pe Instagram: „Partajează și în feed” activat.
5. Eticheta AI: **nu** e necesară (înregistrări reale ale interfeței și grafică).
6. Programează, apoi fixează postarea pe TikTok și Instagram.
7. Treci în `calendar.json` `url_publicare` și starea `programat` / `publicat`.

## Controlul calității (`06` §4)

**Conținut**
- [x] Afirmațiile sunt F1, F2, F8, F9, F10 și F16; în imagini se văd doar funcțiile reale ale aplicației.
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
- [x] **Niciun cod QR scanabil care să nu ducă la noi:** codul de pe cartonașul din demo (și imaginea lui
  din camera telefonului) duce la un eveniment demonstrativ, așa că e pixelat în segmentele 0,0–2,2 s
  și 8,4–11,2 s (`masca` în `render.mjs`). Verificat cu OpenCV pe toate cadrele celor trei video-uri,
  la mărime întreagă și la jumătate: niciun cod decodat.

**Publicare**
- [x] Descrieri, hashtaguri (TikTok 5, Instagram 8, Facebook 2) și link UTM pe platformă.
- [x] Coperte pregătite.
- [ ] Ora și fixarea (pin) se fac la programare.

**De știut:** interfața din video-ul de prezentare arată o dată de plată din decembrie 2026 și
date de eveniment din 2027 doar în cadrele excluse. Dacă interfața aplicației se schimbă vizibil,
video-ul de prezentare trebuie refăcut înainte ca P02 să mai fie folosit în reclame.

## Refacere

```bash
npm i --prefix /tmp/p01-deps @fontsource/newsreader @fontsource/ibm-plex-sans @fontsource/ibm-plex-mono qrcode
node marketing/tools/media/p02/render.mjs --site https://memories.avify.ro --deps /tmp/p01-deps \
  --out marketing/assets/2026-12-17_P02
```

Segmentele (secunde în sursă și decupaje) se schimbă în `SEGMENTE`, în `render.mjs`.
