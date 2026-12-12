# P10 — Ce primești, de fapt (tur de funcții)

**Publicare:** marți, 5 ianuarie 2027 · TikTok 19:00 · Instagram 19:30 · Facebook 20:00 (Europe/Bucharest)
**Stare în calendar:** `gata` (produs și verificat; urmează programarea)

## Fișiere

| Platformă | Video | Copertă |
| --- | --- | --- |
| TikTok | `P10_tiktok.mp4` | `P10_tiktok_coperta.jpg` |
| Instagram (Reel) | `P10_reel.mp4` | `P10_reel_coperta.jpg` |
| Facebook (Reel) | `P10_fb.mp4` | `P10_fb_coperta.jpg` |

**Specificații:**
- 1080×1920, 9:16, 30 fps, H.264 High, 24,0 s.
- Pista audio AAC e **goală**; sunetul se adaugă la publicare.
- Fără filigran.

Video-ul nu are cod QR. Fișierele diferă doar prin rândul de final („LINK ÎN BIO” / „LINK ÎN DESCRIERE”). Cele trei coperte sunt identice.

Sursa: `marketing/tools/media/p10/` (`scena.html` + `render.mjs`), aceleași dependențe ca la P01.

## De ce e desenat, nu filmat

Calendarul cerea înregistrări de ecran dintr-un **eveniment de test cu 30–60 de fișiere**. Evenimentul acela nu există încă, iar din mediul de lucru nu se poate ajunge la site.

Am făcut galeria **desenată după componentele reale** (`apps/web/components/gallery/`: `GalleryGrid`, `MediaViewer`, `ArchivePanel`, `ConfirmDeleteDialog`), cu textele exacte din `ro.ts`:
- banda „● LIVE · Fișierele noi apar automat.” și numărul de fișiere, cu pluralul real („147 de fișiere”);
- sub fiecare poză: numărul cadrului, numele invitatului (sau „Invitat anonim”) și ora; eticheta „VIDEO 0:42” pe filmări;
- vizualizatorul pe fundal închis, cu „Descarcă originalul”;
- caseta „Descarcă toate fișierele”: „Descarcă tot” → „Se pregătește arhiva…” → „Descarcă arhiva (147 de fișiere)”;
- câmpul invitatului „Numele tău (opțional)”, cu explicația reală;
- selecția „2 selectate · Anulează · Șterge” și dialogul „Ștergi definitiv 2 fișiere?”, cu avertismentul real și „Renunță” / „Șterge definitiv”.

Pozele sunt cadre generice (fără persoane), iar numele sunt fictive. Accentele din interiorul galeriei („LIVE”, numerele cadrelor) sunt cele ale aplicației.

**Varianta filmată rămâne posibilă mai târziu**, când există evenimentul de test (dependența din calendar). Se publică atunci ca postare nouă sau ca variantă B.

## Schimbări față de script

- **„Tot dintr-un clic” → „Tot, într-o arhivă”.** În aplicație, arhiva cere doi pași: „Descarcă tot” pregătește arhiva, apoi „Descarcă arhiva (…)”. Video-ul și textele arată exact asta: „Ceri arhiva și o descarci”.
- **„5” în accent** apare în hook: „…5 lucruri.”, cu cuprinsul celor cinci puncte.
- **„Controlul total” → „Tu decizi ce păstrezi”**: spune doar ce face aplicația (ștergere).

## Cadrele

| Timp | Cadru |
| --- | --- |
| 0,0–2,4 s | „Ce primești, de fapt, pentru pozele invitaților:” (vizibil din primul cadru) → „**5** lucruri.” + cuprins: 01 Galerie live · 02 Originalele · 03 Tot, într-o arhivă · 04 Știi cine a trimis · 05 Tu decizi ce rămâne |
| 2,4–6,2 s | 01 / 05 „Galerie live” — „Pozele apar singure, în timp ce petrecerea e în toi.” Galeria cu banda LIVE: șase fișiere noi apar unul câte unul, numărul urcă de la 141 la 147 |
| 6,2–10,0 s | 02 / 05 „Originalele” — „Deschizi orice poză și descarci originalul, la calitatea din telefon.” Vizualizatorul „#0147 Mătușa Lia 23:35” (același fișier și aceeași oră ca în grilă), atingere pe „Descarcă originalul”, „Originalul s-a descărcat” |
| 10,0–14,0 s | 03 / 05 „Tot, într-o arhivă” — „Ceri arhiva și o descarci: toate originalele, într-un singur fișier ZIP.” „Descarcă tot” → „Se pregătește arhiva…” → „Descarcă arhiva (147 de fișiere)” |
| 14,0–18,0 s | 04 / 05 „Știi cine a trimis” — „Numele apare lângă fiecare poză. Pentru invitați e opțional.” Invitatul scrie „Mătușa Lia” în „Numele tău (opțional)”; în galerie apare „#0149 Mătușa Lia”, evidențiat |
| 18,0–21,6 s | 05 / 05 „Tu decizi ce rămâne” — „Selectezi ce nu vrei și ștergi definitiv.” Două fișiere bifate, „2 selectate · Anulează · Șterge”, dialogul de confirmare, „Șterge definitiv”; numărul scade de la 149 la 147 |
| 21,6–24,0 s | Logo, „LIVE · ORIGINALE · ZIP · NUME · ȘTERGERE”, `memories.avify.ro`, LINK ÎN BIO / DESCRIERE |

## Texte de publicat

**Hook pentru voce** (opțional, dacă proprietarul înregistrează): „Uite ce primești, concret.”

### TikTok

```
Live, originale, tot într-o arhivă. Salvează 📸 #nunta2027 #mireasa #weddingtok #nuntaromaneasca #PozeleInvitatilor
```

### Instagram

```
Ce primești, concret, cu Memories:

01 Galerie live: pozele apar în timp ce petrecerea e în toi.
02 Originalele, la calitatea din telefon.
03 Tot, într-o singură arhivă ZIP.
04 Știi cine a trimis fiecare poză (numele e opțional pentru invitați).
05 Tu decizi ce păstrezi: ștergi orice fișier.

Link în bio.

#nunta #nunta2027 #mireasa #organizarenunta #nuntaromaneasca #logodna #PozeleInvitatilor #MemoriesRO
```

### Facebook

```
Ce primești, concret: galerie live, originalele la calitatea din telefon, totul într-o singură arhivă ZIP, numele celui care a trimis fiecare poză și decizia ta asupra a ce păstrezi.

https://memories.avify.ro/?utm_source=facebook&utm_medium=social&utm_campaign=q1-2027-lansare&utm_content=p10

#nunta2027 #PozeleInvitatilor
```

Linkuri UTM pentru bio, în ziua postării:

- TikTok: `https://memories.avify.ro/?utm_source=tiktok&utm_medium=social&utm_campaign=q1-2027-lansare&utm_content=p10`
- Instagram: `https://memories.avify.ro/?utm_source=instagram&utm_medium=social&utm_campaign=q1-2027-lansare&utm_content=p10`

## La publicare

1. Încarcă video-ul platformei.
2. **Sunetul** se adaugă în aplicație, din TikTok Commercial Music Library / Meta Sound Collection:
   - ritmat, curat, cu un beat la fiecare punct (2,4 / 6,2 / 10,0 / 14,0 / 18,0 s);
   - sau vocea proprietarului, care citește titlurile celor cinci puncte.
3. Coperta: `P10_*_coperta.jpg`: hook-ul și cuprinsul, în zona sigură 4:5.
4. Lipește descrierea. Pe Instagram, activează „Partajează și în feed”.
5. Eticheta AI **nu** e necesară: grafică desenată.
6. Programează, apoi trece în `calendar.json` `url_publicare` și starea `programat` / `publicat`.
7. **Comentarii cu întrebări** („cât timp rămân pozele?”, „cât costă?”): răspunde din `07` §1 și cu prețurile din `01` §4.

## Controlul calității (`06` §4)

**Conținut**
- [x] Afirmațiile sunt F7, F8, F9, F10 și F21:
  - originalele;
  - galeria live;
  - arhiva ZIP;
  - ștergerea;
  - numele opțional, lângă poze.
- [x] Fără „dintr-un clic”: arhiva are doi pași, arătați ca atare.
- [x] Textele de pe ecran sunt cele din `ro.ts`, verificate în componentele galeriei; pluralul e cel real („147 de fișiere”, „2 fișiere”).
- [x] Numerele sunt coerente de la un punct la altul (147 în galerie, în vizualizator și în arhivă; 149 → 147 la ștergere).
- [x] Pozele sunt cadre generice, fără persoane; numele sunt fictive.
- [x] Nicio promisiune din `01` §5. Fără prețuri, fără coduri de reducere.
- [x] `{{LINK}}` e înlocuit pe Facebook.

**Limbă**
- [x] Diacritice cu virgulă; fonturile încarcă latin-ext (verificat în script).

**Vizual și sunet**
- [x] Paleta și fonturile brandului. Accentul:
  - „5” în hook;
  - în galerie, accentele aplicației („LIVE”, numerele cadrelor);
  - punctul din logo la final.
  - Numărul punctului e în cerneală.
- [x] Textul stă în zona sigură:
  - titluri între y 250 și 500;
  - panoul se termină la y 1510;
  - x între 80 și 1000.
- [x] Numele „Mătușa Lia” se citește întreg la punctul 04 (grilă pe trei coloane acolo).
- [x] Video-ul nu are voce, iar tot mesajul e scris pe ecran.
- [ ] **Sunetul se adaugă la publicare**, din biblioteca comercială.
- [x] Fără persoane, fără filigran, fără conținut generat cu AI.

**Publicare**
- [x] Descrieri, hashtaguri (TikTok 5, Instagram 8, Facebook 2) și link UTM pe platformă.
- [x] Coperte pregătite.
- [ ] Ora și linkul din bio se setează la programare.
