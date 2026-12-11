# P05 — Crăciun: momentele pe care le prind doar invitații

**Publicare:** joi, 24 decembrie 2026 · TikTok 11:00 · Instagram 11:30 · Facebook 12:00 (Europe/Bucharest)
**Stare în calendar:** `gata` (produs și verificat; urmează programarea)
**Fără link, fără preț, fără CTA de vânzare:** e o postare de sărbătoare.

## Fișiere

| Fișier | Folosire |
| --- | --- |
| `P05.mp4` | același video pe TikTok, Instagram (Reel) și Facebook (Reel) |
| `P05_coperta.jpg` | coperta, pe toate trei platformele |

**Specificații:**
- 1080×1920, 9:16, 30 fps, H.264 High, 11,0 s.
- Pista audio AAC e **goală**; sunetul se adaugă la publicare.
- Fără filigran.

Postarea nu are cod QR și nici final diferit pe platforme, deci e un singur fișier.

Sursa: `marketing/tools/media/p05/` (`scena.html` + `render.mjs`). Pentru a randa din nou, rulează:

```
node marketing/tools/media/p05/render.mjs --deps <DEPS> --out marketing/assets/2026-12-24_P05
```

## Ce s-a schimbat față de script

Calendarul cerea imagini stock licențiate sau imagini AI etichetate. Am făcut o **animație desenată**
în stilul „Foaie de contact”, ca P01 și P04:
- fără licențe de cumpărat;
- fără etichetă AI;
- fără copii sau persoane reale.

Mesajul și momentele din script sunt aceleași.

| Timp | Cadru |
| --- | --- |
| 0,0–3,0 s | Hook „Cele mai frumoase poze de Crăciun nu le face fotograful.”, vizibil din primul cadru. Bradul desenat cu luminițe care clipesc, cadouri și steaua în accent |
| 3,0–4,8 s | „Bunica, la colinde.” Prima „poză” cade pe masă: bunica cu coc și ochelari, cântând, cu note muzicale (`24.12 · 19:40 · CADRUL 014`) |
| 4,8–6,6 s | „Verișorii, sub masă.” A doua poză cade peste prima: doi verișori care se uită de sub fața de masă, cu cozonacul pe masă (`21:15 · CADRUL 027`) |
| 6,6–8,4 s | „Toată lumea, în aceeași poză.” A treia poză: familia pe două rânduri, unul cu căciulă de Moș Crăciun (`22:30 · CADRUL 041`) |
| 8,4–11,0 s | Logo, „Crăciun fericit ♡”, „Păstrați toate pozele de azi.” |

## Texte de publicat

### TikTok

```
Crăciun fericit 🤍 Păstrați toate pozele de azi. #craciun #craciunfericit #familie #PozeleInvitatilor
```

### Instagram

```
Cele mai frumoase poze de Crăciun le face cine e acolo: bunica la colinde, verișorii sub masă, toată familia în aceeași poză.

Crăciun fericit, de la noi, pentru voi și pentru toate amintirile de azi 🤍

#craciun #craciunfericit #familie #amintiri #PozeleInvitatilor #MemoriesRO
```

### Facebook

```
Cele mai frumoase poze de Crăciun le face cine e acolo: bunica la colinde, verișorii sub masă, toată familia în aceeași poză.

Crăciun fericit 🤍

#CraciunFericit
```

## La publicare

1. Încarcă `P05.mp4` pe toate trei platformele.
2. **Sunetul** se adaugă în aplicație, din TikTok Commercial Music Library / Meta Sound Collection:
   - colind instrumental sau pian cald, liniștit;
   - fără melodii populare fără licență comercială.
3. Coperta: `P05_coperta.jpg`. Hook-ul și bradul sunt în zona sigură 4:5 a grilei de profil.
4. Lipește descrierea. Pe Instagram, activează „Partajează și în feed”.
5. Eticheta AI **nu** e necesară: grafică desenată, fără imagini generate.
6. Linkul din bio rămâne cel general. Postarea nu are link.
7. Comentariile se urează înapoi, cald, fără mesaje de vânzare în ziua de Crăciun.
8. Trece în `calendar.json` `url_publicare` și starea `programat` / `publicat`.

## Controlul calității (`06` §4)

**Conținut**
- [x] Nicio afirmație despre produs: postare de brand, fără fapte din `01` §3.
- [x] Fără prețuri, fără coduri de reducere, fără link.
- [x] Orele și numerele cadrelor sunt decor, nu statistici.

**Limbă**
- [x] Diacritice cu virgulă; fonturile încarcă latin-ext (verificat în script).
- [x] Tonul e conform `03`: cald, fără superlative de vânzare.

**Vizual și sunet**
- [x] Paleta și fonturile brandului. Un singur accent per cadru:
  - steaua din brad;
  - ora pozei de deasupra;
  - punctul din logo.
- [x] Textul stă în zona sigură: hook și titluri între y 250 și 650, nimic sub y 1540, x între 80 și 940.
- [x] Video-ul nu are voce, iar tot mesajul e scris pe ecran.
- [ ] **Sunetul se adaugă la publicare**, din biblioteca comercială.
- [x] Fără persoane sau copii reali, fără filigran, fără conținut generat cu AI.

**Publicare**
- [x] Descrieri și hashtaguri pe platformă (TikTok 4, Instagram 6, Facebook 1).
- [x] Copertă pregătită.
- [ ] Ora se setează la programare.
