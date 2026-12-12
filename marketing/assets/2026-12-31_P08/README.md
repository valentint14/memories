# P08 — Ultima zi din an: câte poze faci azi?

**Publicare:** joi, 31 decembrie 2026 · TikTok 11:00 · Instagram 11:30 · Facebook 12:00 (Europe/Bucharest)
**Stare în calendar:** `gata` (produs și verificat; urmează programarea)
**Postare de sărbătoare**, ușoară: o urare și o amintire pentru cei care fac petrecere diseară.

## Fișiere

| Fișier | Folosire |
| --- | --- |
| `P08.mp4` | același video pe TikTok, Instagram (Reel) și Facebook (Reel) |
| `P08_coperta.jpg` | coperta, pe toate trei platformele |

**Specificații:**
- 1080×1920, 9:16, 30 fps, H.264 High, 10,0 s.
- Pista audio AAC e **goală**; sunetul se adaugă la publicare.
- Fără filigran.

Postarea nu are cod QR și nici final diferit pe platforme (la final apare doar domeniul), deci e un singur fișier.

Sursa: `marketing/tools/media/p08/` (`scena.html` + `render.mjs`). Pentru a randa din nou, rulează:

```
node marketing/tools/media/p08/render.mjs --site https://memories.avify.ro --deps <DEPS> --out marketing/assets/2026-12-31_P08
```

## Ce s-a schimbat față de script

- **Artificiile sunt desenate, nu luate din stock.** Calendarul cerea un fundal de artificii din stock licențiat. Am făcut explozii din linii, în tonurile hârtiei, în stilul „Foaie de contact”, ca P04–P07. Fără licență de urmărit și fără AI.
- **Contorul e ilustrativ.** 1.240 → 12 e o întrebare retorică, nu o statistică: pe ecran scrie „Câte poze o să faci…?”, iar descrierile nu prezintă cifrele ca date măsurate.
- **Finalul nu promite „toate pozele”.** Calendarul avea „Un cod QR pe masă și le păstrezi pe toate.” Invitații aleg ce încarcă, așa că finalul spune ce e adevărat: „Un cod QR pe masă și pozele invitaților ajung la tine.”
- **Descrierea Instagram nu mai are „15 conversații”**, un număr inventat, nici „rezolvă tot”.
- **Activarea apare în texte.** Cine creează evenimentul pe 31 decembrie trebuie să-l și activeze înainte de petrecere, altfel invitații nu pot încărca.
- **Emoji 🥂 doar în descrieri.** Pe ecran, paharele sunt desenate și se ciocnesc.

## Cadrele

| Timp | Cadru |
| --- | --- |
| 0,0–3,3 s | „Câte poze o să faci în **seara asta**?” (vizibil din primul cadru). Contorul urcă, din ce în ce mai repede, de la 0 la 1.240 („POZE ÎN SEARA ASTA”). O foaie de contact cu 72 de miniaturi se umple, iar în spate explodează artificii desenate |
| 3,3–6,6 s | „Și câte o să mai găsești pe 2 ianuarie?” Artificiile se sting. Contorul coboară la **12** („POZE GĂSITE PE 2 IANUARIE”), iar miniaturile devin rame goale, punctate; rămân trei |
| 6,6–10,0 s | Două pahare desenate se ciocnesc. „La mulți ani!” + „Un cod QR pe masă și pozele invitaților ajung la tine.” + logo, `memories.avify.ro` |

## Texte de publicat

### TikTok

```
La mulți ani! 🥂 Câte poze ai făcut tu azi? #revelion #revelion2027 #petrecere #PozeleInvitatilor
```

### Instagram

```
În seara asta faci sute de poze. Pe 2 ianuarie o să le cauți prin toate conversațiile și grupurile.

La mulți ani, de la Memories! 🥂 Dacă mai ai o petrecere diseară, un cod QR pe masă adună pozele invitaților într-un singur loc. Evenimentul îl creezi gratuit și îl activezi înainte de petrecere; linkul e în bio.

#revelion #revelion2027 #petrecere #craciun #PozeleInvitatilor #MemoriesRO
```

### Facebook

```
La mulți ani! 🥂 Ai petrecere diseară? Un cod QR pe masă și pozele invitaților ajung la tine, într-un singur loc. Evenimentul îl creezi gratuit și îl activezi înainte de petrecere: https://memories.avify.ro/?utm_source=facebook&utm_medium=social&utm_campaign=q1-2027-lansare&utm_content=p08

#revelion #PozeleInvitatilor
```

Linkuri UTM pentru bio, în ziua postării:

- TikTok: `https://memories.avify.ro/?utm_source=tiktok&utm_medium=social&utm_campaign=q1-2027-lansare&utm_content=p08`
- Instagram: `https://memories.avify.ro/?utm_source=instagram&utm_medium=social&utm_campaign=q1-2027-lansare&utm_content=p08`

## La publicare

1. Încarcă `P08.mp4` pe toate trei platformele.
2. **Sunetul** se adaugă în aplicație, din TikTok Commercial Music Library / Meta Sound Collection:
   - festiv, scurt;
   - ideal cu un „clinchet” la 7,1 s, când se ating paharele.
3. Coperta: `P08_coperta.jpg`. Întrebarea și contorul sunt în zona sigură 4:5.
4. Lipește descrierea. Pe Instagram, activează „Partajează și în feed”.
5. Eticheta AI **nu** e necesară: grafică desenată.
6. Programează, apoi trece în `calendar.json` `url_publicare` și starea `programat` / `publicat`.
7. Pe 31 decembrie, cine întreabă „mai merge pentru diseară?” primește răspunsul din `07` §1: îl creezi acum, îl activezi și pui codul pe masă. După activare, cartonașul gata de tipărit e în pagina evenimentului («Fă cartonașul pentru mese»); pentru diseară se tipărește acasă, nu prin Krafted.

## Controlul calității (`06` §4)

**Conținut**
- [x] Singura afirmație despre produs e F2: cod QR pe masă, iar pozele invitaților ajung la organizator.
- [x] Cifrele contorului sunt prezentate ca întrebare, nu ca statistică.
- [x] Fără „toate pozele”, fără „rezolvă tot”, fără numere inventate în descrieri.
- [x] Activarea e spusă în textele IG și FB.
- [x] Nicio promisiune din `01` §5. Fără prețuri, fără coduri de reducere.
- [x] `{{LINK}}` e înlocuit pe Facebook.

**Limbă**
- [x] Diacritice cu virgulă; fonturile încarcă latin-ext (verificat în script). Separatorul de mii e românesc: 1.240.

**Vizual și sunet**
- [x] Paleta și fonturile brandului. Un singur accent per cadru:
  - „seara asta”;
  - „12”;
  - punctul din logo.
  - Artificiile și miniaturile sunt în tonurile hârtiei.
- [x] Textul stă în zona sigură:
  - întrebarea între y 250 și 650;
  - grila se termină la y 1500, finalul la y 1480;
  - x între 80 și 960.
- [x] Coperta verificată: întrebarea, „1.240” și grila plină.
- [x] Video-ul nu are voce, iar tot mesajul e scris pe ecran.
- [ ] **Sunetul se adaugă la publicare**, din biblioteca comercială.
- [x] Fără persoane, fără filigran, fără stock, fără conținut generat cu AI.

**Publicare**
- [x] Descrieri, hashtaguri (TikTok 4, Instagram 6, Facebook 2) și link UTM pe platformă.
- [x] Copertă pregătită.
- [ ] Ora și linkul din bio se setează la programare.
