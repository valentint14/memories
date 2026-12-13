# P03 — Revelion și petreceri de sărbători: toate pozele într-un loc

**Publicare:** duminică, 20 decembrie 2026 · TikTok 20:00 · Instagram 20:30 · Facebook 11:00 (Europe/Bucharest)
**Stare în calendar:** `gata` (produs și verificat; urmează programarea)
**Format:** carusel de 7 slide-uri (TikTok: mod foto 9:16; Instagram: carusel 4:5; Facebook: album 4:5)

## Fișiere

| Platformă | Slide-uri (în ordine) | Dimensiune |
| --- | --- | --- |
| TikTok (mod foto) | `P03_tiktok_01.jpg` … `P03_tiktok_07.jpg` | 1080×1920 |
| Instagram (carusel) | `P03_ig_01.jpg` … `P03_ig_07.jpg` | 1080×1350 |
| Facebook (album) | `P03_fb_01.jpg` … `P03_fb_07.jpg` | 1080×1350 |

JPEG, calitate 95, sRGB. Pe TikTok, coperta e slide-ul 1. Diferențele dintre platforme:
- **Slide-ul 4** are un cod QR real, care duce la linkul UTM al platformei respective.
- **Slide-ul 7** spune „LINK ÎN BIO”, iar pe Facebook „LINK ÎN DESCRIERE”.

Sursa: `marketing/tools/media/p03/` (`slideuri.html` + `render.mjs`). Pentru a randa din nou, rulează:

```
node marketing/tools/media/p03/render.mjs --site https://memories.avify.ro --deps <DEPS> \
  --out marketing/assets/2026-12-20_P03
```

## Slide-urile

| # | Antet | Titlu și text | Imagine |
| --- | --- | --- | --- |
| 1 | `01 / 07` | „Revelion 2027: toate pozele, într-un singur loc.” / „Cum le strângi fără grup de WhatsApp. În 3 pași.” | Foaie de contact a nopții: 8 cadre desenate (pahare, artificii, ceas), orele 23:41–01:32; „00:00” e accentul. Jos: „SALVEAZĂ PENTRU 31.12” și „GLISEAZĂ →” |
| 2 | `02` Problema | „20 de prieteni. 20 de telefoane. 0 poze trimise pe 2 ianuarie.” / „La miezul nopții toată lumea a filmat. Pozele au rămas în telefoane.” | Grupul „Revelion la Andrei”, 20 de membri, trei mesaje fără răspuns (1–2 ian.); „VĂZUT DE 19 · 0 POZE” |
| 3 | `03` Pasul 1 | „Creezi evenimentul și descarci codul QR.” / „Un nume și data: 31.12. Fără parolă: primești un cod pe email.” | Formularul „Eveniment nou” cu etichetele reale ale aplicației, apoi butoanele „Descarcă codul QR (PNG/SVG)” |
| 4 | `04` Pasul 2 | „Pui codul pe masă, pe ușa frigiderului sau trimiți linkul pe grup.” | „PE MASĂ”: cartonașul cu cod QR real (UTM). „PE GRUP”: mesaj cu previzualizarea linkului, cu textul real („Încarcă poze la eveniment”) |
| 5 | `05` Pasul 3 | „La miezul nopții toată lumea filmează. Toți încarcă în același loc.” / „Din browser, fără aplicație și fără cont.” | Pagina invitatului pe telefon, pe noul design (refăcut pe 2026-12-13): sus cartonașul implicit (varianta Clasic, cu data, numele, aparatul foto și „Adaugă pozele și filmările tale…”), apoi „FIȘIERELE TALE 2 / 3” cu polaroidurile („Încărcat”, „Se încarcă… 64%”, eticheta „MOV” pe filmare) și „+ Alege poze și video”; lângă: „00:00” și „ÎN GALERIA TA, LIVE”: Vlad, Ioana, Mătușa Lia |
| 6 | `06` Pe 1 ianuarie | „Descarci tot, într-o singură arhivă ZIP. Cu originalele.” / „Cine n-a apucat aseară poate încărca și a doua zi.” | Caseta „Descarcă toate fișierele” cu butonul „Descarcă arhiva (186 de fișiere)” și o bandă de cadre 001…186 |
| 7 | — | Logo · „Creezi gratuit și descarci codul QR.” / „Plătești doar când îl activezi, înainte de petrecere.” | `memories.avify.ro`, ștampila „LINK ÎN BIO” / „LINK ÎN DESCRIERE”, „SALVEAZĂ PENTRU PETRECEREA TA” |

**Schimbare față de calendar, slide-ul 7.** Calendarul propunea „Creezi gratuit, activezi când vrei”.
Formularea e înșelătoare: invitații pot încărca doar după activare (`organizer.qrExplain`: „invitații
le pot folosi imediat ce evenimentul e activ”), deci evenimentul trebuie activat **înainte** de
petrecere. Am folosit formularea sigură din F16. Calendarul e actualizat la fel.

**Fapte folosite:**
- F1, F2 și F16, ca în plan.
- F7: originalele.
- F8: galeria live.
- F9: arhiva ZIP.
- F19: fără parolă.
- F21: numele invitatului.
- F24: previzualizarea linkului.
- F26: încărcare și a doua zi.

Niciun preț nu apare. Cifrele (20 de prieteni, 186 de fișiere, orele) sunt dintr-un scenariu ilustrativ.
Nu sunt prezentate ca statistici.

## Texte de publicat

### TikTok (mod foto)

Titlu (opțional, câmpul de titlu al postării foto):

```
Revelion: cum strângi toate pozele, fără grup de WhatsApp
```

Descriere:

```
Revelionul se termină, pozele rămân. Toate, într-un loc 🥂 #revelion #revelion2027 #petrecere #PozeleInvitatilor
```

### Instagram (carusel)

```
Revelion cu prietenii, cu familia sau la birou: la miezul nopții toată lumea filmează. Pe 2 ianuarie, nimeni nu mai trimite nimic.

Anul ăsta, pune un cod QR pe masă. Invitații scanează și încarcă direct din telefon, fără aplicație și fără cont. Tu descarci tot, cu originalele, a doua zi.

Salvează pentru petrecerea ta 🥂

#revelion #revelion2027 #petrecere #craciun #PozeleInvitatilor #MemoriesRO
```

### Facebook (album)

```
Revelion cu prietenii sau cu familia? La miezul nopții toată lumea filmează, iar pe 2 ianuarie nimeni nu mai trimite nimic.

Pune un cod QR pe masă: invitații scanează și încarcă direct din telefon, fără aplicație și fără cont. Tu descarci tot, cu originalele.

https://memories.avify.ro/?utm_source=facebook&utm_medium=social&utm_campaign=q1-2027-lansare&utm_content=p03

#revelion #PozeleInvitatilor
```

Linkuri UTM (pentru bio pe TikTok și Instagram, în ziua postării):

- TikTok: `https://memories.avify.ro/?utm_source=tiktok&utm_medium=social&utm_campaign=q1-2027-lansare&utm_content=p03`
- Instagram: `https://memories.avify.ro/?utm_source=instagram&utm_medium=social&utm_campaign=q1-2027-lansare&utm_content=p03`

## Text alternativ (Instagram și Facebook, câte unul pe slide)

1. Titlu: „Revelion 2027: toate pozele, într-un singur loc. Cum le strângi fără grup de WhatsApp, în 3 pași.” Dedesubt, o foaie de contact cu opt desene ale nopții de Revelion (pahare, artificii, un ceas la miezul nopții), fiecare cu ora lui.
2. „20 de prieteni, 20 de telefoane, 0 poze trimise pe 2 ianuarie.” Un grup de mesaje numit „Revelion la Andrei”, cu trei cereri de poze fără niciun răspuns.
3. Pasul 1: creezi evenimentul și descarci codul QR. Formularul „Eveniment nou”, completat cu „Revelion la Andrei” și data 31.12.2026, și butoanele pentru descărcarea codului QR în PNG sau SVG.
4. Pasul 2: pui codul pe masă, pe ușa frigiderului sau trimiți linkul pe grup. Un cartonaș cu un cod QR și un mesaj de grup cu linkul „Încarcă poze la eveniment”.
5. Pasul 3: la miezul nopții toată lumea filmează și încarcă în același loc, din browser, fără aplicație și fără cont. Pagina de încărcare pe un telefon și lista fișierelor care apar în galerie, cu numele celor care le-au trimis.
6. Pe 1 ianuarie descarci tot, într-o singură arhivă ZIP, cu originalele. Cine n-a apucat poate încărca și a doua zi.
7. Logo Memories. „Creezi gratuit și descarci codul QR. Plătești doar când îl activezi, înainte de petrecere.” Adresa memories.avify.ro.

## La publicare

1. **TikTok:**
   - Postare foto: încarcă cele 7 imagini în ordine, cu slide-ul 1 copertă.
   - **Sunet**, din TikTok Commercial Music Library: festiv și liniștit, fără versuri. Durata
     automată pe slide.
2. **Instagram:**
   - Carusel: încarcă cele 7 imagini în ordine. Formatul 4:5 se păstrează: nu decupa la 1:1.
   - Textul alternativ se pune din „Setări avansate” → „Scrie text alternativ”, pe fiecare imagine.
   - Muzica e opțională, din biblioteca comercială.
3. **Facebook:** postare cu 7 fotografii, în ordine. Adaugă textul alternativ pe fiecare imagine.
4. Eticheta AI **nu** e necesară: grafică desenată, fără imagini generate.
5. Schimbă linkul din bio cu cel UTM al lui P03 la ora postării pe TikTok și pe Instagram.
6. Trece în `calendar.json` `url_publicare` și starea `programat` / `publicat`.
7. **Comentarii despre preț:** răspunde doar cu prețul verificat în aceeași zi în pagina de activare
   (dependența din calendar). Tabelul din `01` §4 are prețurile confirmate pe 2026-12-11.

## Controlul calității (`06` §4)

**Conținut**
- [x] Fiecare afirmație e în `01` §3: F1, F2, F7, F8, F9, F16, F19, F21, F24, F26 și F30 (polaroidurile, în imagine).
- [x] Nicio promisiune din `01` §5. Galeria e a organizatorului, iar invitații nu văd pozele celorlalți.
- [x] Formularea de pe slide-ul 7 e corectată: activarea se face înainte de petrecere.
- [x] Fără prețuri, fără coduri de reducere.
- [x] Cifrele sunt ilustrative și nu sunt prezentate ca statistici.
- [x] Variabilele sunt înlocuite: `{{LINK}}` pe Facebook, `{{SITE_URL}}` în linkuri.

**Limbă**
- [x] Diacritice cu virgulă; fonturile încarcă latin-ext (verificat în script).
- [x] Fără despărțiri urâte. „într-un”, „într-o”, „n-a” și „pe 2 ianuarie” nu se rup pe rânduri.
- [x] Tonul e conform `03`.

**Vizual**
- [x] Paleta și fonturile brandului, cu un singur accent per slide:
  - slide-ul 1: „00:00”;
  - slide-urile 2–6: numărul slide-ului;
  - slide-ul 7: punctul din logo.
  - Bifa verde de pe polaroiduri e culoarea de succes din paletă.
- [x] Zona sigură e verificată automat la fiecare randare. Scriptul se oprește dacă un element iese:
  - 4:5: margini de 92–96 px;
  - TikTok: textul între y 250 și 1520, iar în dreapta rămân liberi 156 px.
- [x] **Codul QR (slide-ul 4) e real.** Decodat cu OpenCV, duce la linkul UTM al fiecărei platforme:
  - Instagram și Facebook: decodat până la 0,4× din mărime;
  - TikTok: decodat până la 0,5×.
- [x] Pe celelalte slide-uri nu e niciun cod QR.
- [x] Fără persoane reale și fără date reale. Numele sunt fictive: Andrei, Vlad, Ioana, Mătușa Lia.
- [x] Fără conținut generat cu AI și fără filigran.
- [ ] **Sunetul pe TikTok se adaugă la publicare.**

**Publicare**
- [x] Descrieri, hashtaguri (TikTok 4, Instagram 6, Facebook 2) și linkuri UTM pe platformă.
- [x] Text alternativ pentru toate cele 7 slide-uri.
- [ ] Ora și linkul din bio se setează la programare.
