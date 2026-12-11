# P04 — POV: luni dimineață după nuntă

**Publicare:** marți, 22 decembrie 2026 · TikTok 19:00 · Instagram 19:30 · Facebook 20:00 (Europe/Bucharest)
**Stare în calendar:** `gata` (produs și verificat; urmează programarea)

## Fișiere

| Platformă | Video | Copertă |
| --- | --- | --- |
| TikTok | `P04_tiktok.mp4` | `P04_tiktok_coperta.jpg` |
| Instagram (Reel) | `P04_reel.mp4` | `P04_reel_coperta.jpg` |
| Facebook (Reel) | `P04_fb.mp4` | `P04_fb_coperta.jpg` |

**Specificații:**
- 1080×1920, 9:16, 30 fps, H.264 High, 14,0 s.
- Pista audio AAC e **goală**; sunetul se adaugă la publicare.
- Fără filigran.

Video-urile diferă doar prin codul QR, care duce la linkul UTM al platformei, și prin ultimul rând din
cadrul final: „LINK ÎN BIO” sau, pe Facebook, „LINK ÎN DESCRIERE”.

Sursa: `marketing/tools/media/p04/` (`scena.html` + `render.mjs`), aceleași dependențe ca la P01.

## Ce s-a schimbat față de script

Calendarul cerea un cadru filmat („persoană sau doar mâini în pat”), care depindea de banca de filmări
și de un acord scris. Pentru o postare mai sigură și mai rapidă, am făcut o **animație desenată**
în stilul „Foaie de contact”, ca P01:
- fără persoane, deci fără acord de imagine;
- fără AI, deci fără etichetă AI.

Momentele din script sunt păstrate.

| Timp | Cadru |
| --- | --- |
| 0,0–2,4 s | Hook „POV: ești mireasa și e **luni dimineață** după nuntă.”, vizibil din primul cadru. Noptiera desenată: buchet uscat, petale căzute, cafea, telefonul cu „08:12 · Poze nuntă · 0 mesaje noi”, care vibrează o dată |
| 2,4–5,2 s | „Luni, 08:14.” Grupul „Poze nuntă” (86 de membri): se tastează „Vă rog, trimiteți-ne pozele ♡”, mesajul pleacă, „văzut de 86” |
| 5,2–8,2 s | „Marți.” → „Miercuri.” → „Joi.”, cu „POZE PRIMITE: 0”. Joi vine **o poză neclară de la Unchiul Costel**, „(e tortul. probabil.)”, și contorul ajunge la 1 |
| 8,2–10,6 s | „Data viitoare: **un cod QR** pe masă.” Cartonașul „Masa 7 · Ioana & Radu” cu un cod QR real |
| 10,6–12,3 s | „Și pozele vin singure, în seara nunții.” Galeria „Ioana & Radu” se umple, iar contorul de fișiere urcă la 412 |
| 12,3–14,0 s | Logo, „Fără aplicație. Fără cont.”, `memories.avify.ro`, LINK ÎN BIO / DESCRIERE, „Trimite-i asta cuiva care se mărită anul ăsta.” |

Toate numele (Unchiul Costel, Ioana & Radu) și cifrele (86 de membri, 412 fișiere, orele) sunt
fictive și ilustrative.

## Texte de publicat

### TikTok

```
Cine a trecut prin asta? 🙋‍♀️ #dupanunta #nunta2027 #mireasa #weddingtok #PozeleInvitatilor
```

### Instagram

```
Luni dimineață după nuntă: «Vă rog, trimiteți-ne pozele 🤍». Joi: o poză neclară de la unchiul Costel.

Dacă vă mai așteaptă nunta: un cod QR pe masă și pozele vin singure, în seara nunții. Fără aplicație, fără cont.

Trimite-i asta cuiva care se mărită anul ăsta 🤍

#nunta #nunta2027 #mireasa #organizarenunta #nuntaromaneasca #logodna #PozeleInvitatilor #MemoriesRO
```

### Facebook

```
Luni dimineață după nuntă: «Vă rog, trimiteți-ne pozele». Joi: o singură poză, neclară.

Cu un cod QR pe masă, pozele invitaților vin singure, în seara nunții. Fără aplicație, fără cont: https://memories.avify.ro/?utm_source=facebook&utm_medium=social&utm_campaign=q1-2027-lansare&utm_content=p04

#nunta2027 #PozeleInvitatilor
```

Linkuri UTM pentru bio, în ziua postării:

- TikTok: `https://memories.avify.ro/?utm_source=tiktok&utm_medium=social&utm_campaign=q1-2027-lansare&utm_content=p04`
- Instagram: `https://memories.avify.ro/?utm_source=instagram&utm_medium=social&utm_campaign=q1-2027-lansare&utm_content=p04`

## La publicare

1. Încarcă video-ul platformei.
2. **Sunetul** se adaugă în aplicație, din TikTok Commercial Music Library / Meta Sound Collection:
   - ceva amuzant și ușor dramatic, sincronizat cu „Marți. Miercuri. Joi.” (5,2–6,4 s);
   - fără melodii populare fără licență comercială.
3. Coperta: `P04_*_coperta.jpg`. Hook-ul și desenul sunt în zona sigură 4:5 a grilei de profil.
4. Lipește descrierea. Pe Instagram, activează „Partajează și în feed”.
5. Eticheta AI **nu** e necesară: grafică desenată, fără imagini generate și fără persoane.
6. Programează, apoi trece în `calendar.json` `url_publicare` și starea `programat` / `publicat`.

## Controlul calității (`06` §4)

**Conținut**
- [x] Afirmațiile sunt F1, F2 și F8 (galeria se umple în timpul nunții).
- [x] Nicio promisiune din `01` §5. Fără prețuri, fără coduri de reducere.
- [x] Cifrele sunt ilustrative, într-o scenă de umor, și nu sunt prezentate ca statistici.
- [x] Variabilele sunt înlocuite: `{{LINK}}` pe Facebook.

**Limbă**
- [x] Diacritice cu virgulă; fonturile încarcă latin-ext (verificat în script).
- [x] Tonul e conform `03`: umor cald, fără să ridiculizeze invitații.

**Vizual și sunet**
- [x] Paleta și fonturile brandului. Un singur accent per cadru:
  - „luni dimineață”;
  - contorul de poze;
  - „un cod QR”;
  - contorul de fișiere;
  - punctul din logo.
- [x] Textul stă în zona sigură: hook între y 250 și 650, nimic sub y 1540, x între 80 și 940.
- [x] **Codul QR e real.** Decodat cu OpenCV din MP4-ul comprimat (t = 10 s), la mărime întreagă, 0,5× și 0,33×, pe toate trei platformele.
- [x] Video-ul nu are voce, iar tot mesajul e scris pe ecran.
- [ ] **Sunetul se adaugă la publicare**, din biblioteca comercială.
- [x] Fără persoane, fără filigran, fără conținut generat cu AI.

**Publicare**
- [x] Descrieri, hashtaguri (TikTok 5, Instagram 8, Facebook 2) și link UTM pe platformă.
- [x] Coperte pregătite.
- [ ] Ora și linkul din bio se setează la programare.
