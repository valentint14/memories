# P01 — Pozele nunții sunt în 150 de telefoane

**Publicare:** marți, 15 decembrie 2026 · TikTok 19:00 · Instagram 19:30 · Facebook 20:00 (Europe/Bucharest)
**Stare în calendar:** `gata` (produs și verificat; urmează programarea)

## Fișiere

| Platformă | Video | Copertă | Codul QR din video duce la |
| --- | --- | --- | --- |
| TikTok | `P01_tiktok.mp4` | `P01_tiktok_coperta.jpg` | `https://memories.avify.ro/?utm_source=tiktok&utm_medium=social&utm_campaign=q1-2027-lansare&utm_content=p01` |
| Instagram (Reel) | `P01_reel.mp4` | `P01_reel_coperta.jpg` | `https://memories.avify.ro/?utm_source=instagram&utm_medium=social&utm_campaign=q1-2027-lansare&utm_content=p01` |
| Facebook (Reel) | `P01_fb.mp4` | `P01_fb_coperta.jpg` | `https://memories.avify.ro/?utm_source=facebook&utm_medium=social&utm_campaign=q1-2027-lansare&utm_content=p01` |

Specificații: 1080×1920, 9:16, 30 fps, H.264 High, 16,0 s, ~0,9 MB, pistă audio AAC **goală**.
Fără filigran. Video-urile diferă doar prin codul QR și prin ultimul rând din cadrul final
(„LINK ÎN BIO” pe TikTok/Instagram, „LINK ÎN DESCRIERE” pe Facebook).

## Ce se vede (cadru cu cadru)

| Timp | Cadru |
| --- | --- |
| 0,0–2,7 s | Hook-ul „Pozele de la nunta ta sunt acum în **150** de telefoane.” + o grilă de 150 de telefoane care se aprind, cu contorul `TELEFOANE: 000 → 150` |
| 2,7–7,0 s | Cinci momente, câte 0,86 s, cu ora în accent: Hora (22:40), Tortul (00:15), Dansul mirilor (00:30), Masa 12 (02:10), Ultimul dans (03:00); telefoane ridicate și „N DE TELEFOANE FILMEAZĂ” |
| 7,0–10,2 s | „A doua zi:” — grupul „Poze nuntă” (42 de membri), trei mesaje fără răspuns (duminică, luni, miercuri), fiecare „văzut de 42”; apoi „**0** poze primite” |
| 10,2–13,6 s | „Un cod QR. Toate pozele, într-un singur loc.” — cartonașul de masă „Masa 12 · Ana & Vlad” cu un cod QR real; telefoanele zboară spre el; „150 de telefoane → **1 galerie**” |
| 13,6–16,0 s | Logo + „Fără aplicație. Fără cont.” + `memories.avify.ro` + LINK ÎN BIO / DESCRIERE |

Grupul de mesaje e o interfață generică, fără marca vreunei aplicații. Numele și cifrele sunt
ilustrative și nu sunt prezentate ca statistică.

## Texte de publicat

### TikTok

```
Toate pozele invitaților, într-un singur loc. Fără aplicație, fără cont 📸 #nunta2027 #mireasa #weddingtok #nuntaromaneasca #PozeleInvitatilor
```

### Instagram

```
Fotograful prinde momentele mari. Invitații prind tot restul: mesele, hora, dansul de la 3 dimineața, culisele.

Problema? Pozele lor rămân în 150 de telefoane și într-un grup de WhatsApp în care nimeni nu mai trimite nimic după a doua zi.

Memories le adună pe toate: invitații scanează un cod QR de pe masă și încarcă direct din telefon, fără aplicație și fără cont. Tu le vezi, le descarci și le păstrezi.

Salvează postarea pentru nunta ta 🤍

#nunta #nunta2027 #mireasa #organizarenunta #nuntaromaneasca #logodna #PozeleInvitatilor #MemoriesRO
```

### Facebook

```
Fotograful prinde momentele mari. Invitații prind tot restul — dar pozele lor rămân în 150 de telefoane.

Cu Memories, invitații scanează un cod QR de pe masă și încarcă pozele și filmările direct din telefon, fără aplicație și fără cont. Tu le vezi pe toate, într-un singur loc.

Vezi cum funcționează: https://memories.avify.ro/?utm_source=facebook&utm_medium=social&utm_campaign=q1-2027-lansare&utm_content=p01

#nunta2027 #PozeleInvitatilor
```

## La publicare (pași pentru fiecare platformă)

1. Încarcă video-ul platformei (nu pe al alteia: codul QR are atribuirea platformei).
2. **Adaugă sunetul în aplicație**, din TikTok Commercial Music Library / Meta Sound Collection:
   instrumental, cald, 90–110 BPM, fără voce. Volumul sunetului original = 0 (pista e goală).
3. Copertă: TikTok — alege cadrul de la 2,2 s sau încarcă `P01_tiktok_coperta.jpg`;
   Instagram — încarcă `P01_reel_coperta.jpg` (titlul e în zona sigură 4:5 a grilei de profil);
   Facebook — `P01_fb_coperta.jpg`.
4. Lipește descrierea de mai sus. Pe Instagram: „Partajează și în feed” activat.
5. Eticheta AI: **nu** e necesară (grafică animată, fără conținut generat cu AI).
6. Programează la orele de mai sus; după publicare, prima oră de răspunsuri la comentarii (`06` §3, pasul 8).
7. Treci în `calendar.json` `url_publicare` și starea `programat` / `publicat`.

## Controlul calității (`06` §4)

**Conținut**
- [x] Afirmațiile despre produs sunt doar F1 și F2 (fără cont, fără aplicație, cod QR).
- [x] Postarea nu conține prețuri.
- [x] Nicio promisiune din `01` §5.
- [x] Cifrele (150, 40, 60, 42…) sunt ilustrative și nu sunt prezentate ca statistică.
- [x] Toate variabilele sunt înlocuite (`{{LINK}}` → linkul UTM Facebook; `{{SITE_URL}}` → `https://memories.avify.ro`).
- [x] Nu e folosit niciun cod de reducere.

**Limbă**
- [x] Diacritice cu virgulă (ș, ț) în video și în texte; fonturile încarcă latin-ext (verificat în script).
- [x] Tonul respectă `03`: fără superlative, fără majuscule pe propoziții întregi.

**Vizual și sunet**
- [x] Paleta (hârtie, cerneală, teracotă) și fonturile Newsreader / IBM Plex Sans / IBM Plex Mono; un singur accent per cadru.
- [x] Textul stă în zona sigură: între x 80 și 940, nimic sub y 1540.
- [x] Subtitrările nu sunt necesare: video-ul nu are voce, iar tot mesajul e scris pe ecran.
- [ ] **Sunetul se adaugă la publicare**, din biblioteca comercială (pasul 2).
- [x] Fără filigran.
- [x] Fără persoane și fără copii; fără conținut AI.
- [x] Codul QR e real și se decodează din video-ul comprimat, pe toate trei platformele, inclusiv micșorat la 360×640 (OpenCV).

**Publicare**
- [x] Descrieri, hashtaguri (TikTok 5, Instagram 8, Facebook 2) și link UTM, separat pe platformă.
- [x] Coperte pregătite.
- [ ] Ora și fusul orar se setează la programare.
- [x] Nu e parteneriat plătit.

**Neverificat de aici:** site-ul `memories.avify.ro` nu se poate accesa din mediul în care au fost
produse materialele. Înainte de programare, deschide o dată linkul din codul QR pe telefon și
verifică faptul că se încarcă pagina principală.

## Refacere (alt domeniu, alte texte)

Sursa animației: `marketing/tools/media/p01/scena.html`; randarea:

```bash
npm i --prefix /tmp/p01-deps @fontsource/newsreader @fontsource/ibm-plex-sans @fontsource/ibm-plex-mono qrcode
node marketing/tools/media/p01/render.mjs --site https://memories.avify.ro --deps /tmp/p01-deps \
  --out marketing/assets/2026-12-15_P01
```

Cere Playwright cu Chromium și ffmpeg (libx264). Durează sub un minut pentru toate trei platformele.
