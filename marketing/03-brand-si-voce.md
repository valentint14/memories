# 03 — Brandul și vocea

## 1. Personalitatea

Memories vorbește ca **un prieten bun, organizat, care a mai fost la o sută de nunți**: cald, calm,
concret, puțin ironic cu haosul de după petrecere, niciodată condescendent cu invitații „netehnici”.

| Suntem | Nu suntem |
| --- | --- |
| calzi, apropiați | siropoși, patetici |
| concreți („scanează, alege, gata”) | tehnici („upload TUS reluabil”) |
| amuzanți despre situații | ironici cu oameni (bunici, mătuși, invitați) |
| încrezători | lăudăroși („cel mai bun”, „singurul”, „revoluționar”) |
| sinceri despre limite | evazivi (dacă nu facem ceva, spunem) |

## 2. Reguli de scris (română)

1. **Diacritice corecte, mereu**: ă, â, î, ș, ț (cu virgulă, nu cu sedilă: ș/ț, nu ş/ţ).
2. **Ghilimele românești**: „așa”. Apostroful nu se folosește în română standard.
3. **Tutuim** publicul (tu/voi), ca pe site. Pentru firme (P4) și parteneri (P5) în mesaje directe:
   „dumneavoastră” doar dacă interlocutorul o folosește primul.
4. Propoziții scurte. Un verb pe propoziție când se poate. Fără jargon englezesc când există
   cuvânt românesc: „încarcă” (nu „uploadează”), „link” e acceptat, „QR” e acceptat.
5. Numerele: „299 lei” (nu „299 RON”, nu „299lei”); „50 de fișiere”, „20 de invitați” (cu „de” de la
   20 în sus); separatorul de mii e punctul: „1.800 de poze”.
6. Emoji: maximum 2 pe descriere, niciodată în titlul pe ecran. Preferate: 📸 🤍 ✨ 📲 🥂.
   Evitate: 🔥 💯 😂 în exces, steaguri.
7. Fără MAJUSCULE pe propoziții întregi. Fără „!!!”.
8. Cuvinte de folosit: *amintiri, invitați, într-un singur loc, toate, originalele, scanează,
   fără aplicație, fără cont, doar tu, a doua zi*.
9. Cuvinte de evitat: *revoluționar, unic, garantat, 100%, nelimitat* (cu excepția F6 aprobat),
   *gratuit* fără precizarea „creezi gratuit, plătești la activare”, *cloud*, *upload*, *platformă*.
10. Nu promitem emoții în locul oamenilor („veți plânge”); descriem momente („dansul de la 3
    dimineața, din 40 de unghiuri”).

## 3. Identitatea vizuală — „Foaie de contact”

Limbajul vizual al aplicației se numește **„Foaie de contact”** (contact sheet de film foto):
hârtie caldă, cerneală, numerotare de cadre, un singur accent teracotă, colțuri drepte. Social media
continuă exact același limbaj, ca trecerea din reclamă în site să pară o singură experiență.

### Paleta (din `apps/web/app/globals.css`)

| Nume | Hex | Folosire |
| --- | --- | --- |
| Hârtie | `#f3eee4` | fundal principal |
| Hârtie ridicată | `#fbf8f2` | carduri, casete |
| Cerneală | `#1b1a17` | text, contururi, fundal închis |
| Cerneală estompată | `#5e584e` | text secundar |
| Linie | `#d6cebf` | separatoare, chenare fine |
| Accent (teracotă) | `#b4441f` | **un singur element per cadru**: numărul, cuvântul-cheie, punctul |
| Succes | `#2f5d3a` | bife „✓ încărcat” |

Contrast: textul pe hârtie e mereu cerneală; textul alb doar pe cerneală. Nu folosi accentul ca
fundal pentru text lung.

### Fonturile

| Rol | Font | Unde |
| --- | --- | --- |
| Titluri | **Newsreader** (serif) | hook pe ecran, titluri de carusel |
| Text | **IBM Plex Sans** | descrieri pe slide, subtitrări |
| Date, cifre, numerotare | **IBM Plex Mono** | „01 / 02 / 03”, prețuri, ore, contoare |

Toate trei sunt gratuite (Google Fonts / IBM). Subtitrările video: Plex Sans, alb pe bandă de
cerneală 85% sau cerneală pe bandă de hârtie.

### Logo

- Simbolul: două pătrate decalate (ca două poze suprapuse) cu un punct teracotă.
- `brand/memories-logo.svg` pe fundal deschis, `brand/memories-logo-pe-fond-inchis.svg` pe fundal închis.
- Final de video: 1,0–1,5 s, logo centrat pe hârtie, sub el URL-ul în Plex Mono.
- Nu se deformează, nu se rotește, nu primește umbre sau gradiente.

### Motive grafice recurente

- **Numerotarea cadrelor** în Plex Mono (`01`, `02`, `03`) — ca pe pagina principală.
- **Rame de film / foaie de contact**: grilă de 3×4 miniaturi cu chenar fin `#d6cebf`.
- **Ștampila**: dreptunghi cu contur de 2 px, text mono majuscul mic („ÎNCĂRCAT”, „DOAR TU”).
- **Codul QR** real (al evenimentului de test), niciodată un QR fals care duce nicăieri.
- Fără gradiente, fără umbre (singura umbră permisă e cea de dialog), colțuri de maximum 2 px.

## 4. Fotografie și video

- Lumină caldă, naturală, de seară; mese de nuntă, mâini cu telefoane, carduri QR pe masă.
- **Oameni reali doar cu acord scris** ([`06` §9](06-manual-operare-agent.md#9-conformitate-legală-și-reguli-de-platformă)).
  Altfel: mâini, siluete, din spate, neclaritate artistică, sau stock licențiat.
- Imagini generate cu AI: permise pentru decoruri și B-roll, **etichetate** („Conținut generat cu
  AI” pe TikTok, eticheta AI pe Meta) și niciodată prezentate ca „poze reale de la un client”.
- Capturile de ecran ale aplicației: doar din evenimentul de test, cu nume de invitați fictive
  (ex. „Mătușa Lia”, „Vlad, colegul de bancă”), fără adrese de email reale.
- Telefonul în cadru: rama neutră, fără notificări personale vizibile.

## 5. Sunet

- Doar muzică din **TikTok Commercial Music Library** și **Meta Sound Collection** (contul e de
  business; melodiile populare fără licență comercială sunt interzise).
- Voce: vocea proprietarului (preferabil) sau voce sintetică română naturală, etichetată dacă
  imită o persoană reală (nu se imită niciodată).
- Toate video-urile au **subtitrări arse în imagine** (85% din oameni privesc fără sunet).

## 6. Șabloane vizuale

| Șablon | Dimensiune | Structură |
| --- | --- | --- |
| Video vertical | 1080×1920, 9:16 | hook în treimea de sus (y 250–650 px), fără text în ultimii 380 px (zona interfeței) și în dreapta 140 px |
| Carusel IG | 1080×1350, 4:5 | slide 1: titlu Newsreader 96–120 px + număr mono; slide-uri 2–n: număr mono accent, titlu 64 px, 1–3 rânduri Plex Sans 40 px; ultimul: CTA + logo |
| Mod foto TikTok | 1080×1920 | aceleași slide-uri, adaptate pe vertical |
| Album Facebook | 1080×1350 | aceleași slide-uri ca pe IG |
| Copertă Reel | 1080×1920, zona sigură 1080×1350 centrală | titlul postării, Newsreader, hârtie |
| Highlight IG | 1080×1920, cerc central 600 px | simbol sau pictogramă linie, cerneală pe hârtie |
| Story | 1080×1920 | ca video vertical; sticker de link în treimea de jos |

Regula unui singur accent: pe fiecare cadru, **un singur** element teracotă.
