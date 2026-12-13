# Video-ul de prezentare de pe pagina principală

Generează `apps/web/public/demo/memories-demo-1080.mp4`, `memories-demo-720.mp4` și
`memories-demo-poster.jpg` (afișate de `apps/web/components/self-service/DemoVideo.tsx`) din
**interfața reală a aplicației**, înregistrată pe stiva locală. Când se schimbă designul, se rulează
din nou pașii de mai jos.

| Fișier | Ce face |
|---|---|
| `poze.mjs` | Desenează cele 12 „poze” ale evenimentului demonstrativ (ilustrații SVG → JPEG, fără oameni reali). |
| `inregistrare.mjs` | Parcurge aplicația ca organizator (desktop) și ca invitat (telefon) și scrie câte un clip MP4 pe scenă, plus `clipuri.json`, `cartonas.png`, `cartonas.json`. |
| `scena.html` | Scena 1920×1080: fundal, fereastra de browser, telefonul, titlurile, intro, plata, masa cu cartonașul, finalul. |
| `muzica.py` | Muzica (instrumentală, sintetizată, fără drepturi de autor de terți). Doar `numpy`. |
| `compune.mjs` | Montează scenele cadru cu cadru, cu camera care urmărește cursorul, adaugă muzica și exportă MP4-urile și posterul. |

## Pași

Necesare: Docker, Node (versiunea din `.nvmrc`), pnpm, ffmpeg cu libx264, Python 3 cu numpy.

```bash
# 1. Stiva locală (ca în CI)
pnpm install
pnpm db:start:ci
node scripts/ci-env.mjs --write                  # apps/web/.env.local și apps/worker/.env
node scripts/ci-env.mjs > /tmp/memories.env      # aceleași, ca KEY=VALUE
set -a; . /tmp/memories.env; set +a
export APP_URL=https://memories.avify.ro         # linkurile și QR-urile afișate sunt cele reale
export RATE_LIMIT_IP_PER_HOUR=100000
node apps/web/tests/e2e/support/stripe-fake.mjs & # Stripe fals pe 127.0.0.1:12111
(cd apps/worker && node --env-file=.env src/main.ts) &   # sau imaginea Docker din CI
pnpm --filter web build && pnpm --filter web exec next start --port 3100 &

# 2. Fonturile pentru scenă
npm i --prefix /tmp/demo/deps @fontsource/newsreader @fontsource/ibm-plex-sans @fontsource/ibm-plex-mono

# 3. Pozele, înregistrarea, compoziția
node marketing/tools/media/demo/poze.mjs --out /tmp/demo/poze
node marketing/tools/media/demo/inregistrare.mjs --site http://localhost:3100 \
  --poze /tmp/demo/poze --out /tmp/demo/clipuri
node marketing/tools/media/demo/compune.mjs --clipuri /tmp/demo/clipuri --poze /tmp/demo/poze \
  --deps /tmp/demo/deps --lucru /tmp/demo/lucru            # --out implicit: apps/web/public/demo
```

`compune.mjs --doar 9.5,27,53` scrie doar câteva cadre de control în `<lucru>/control`, util când
se ajustează încadrarea (`SCENE` din `compune.mjs`, `aranjeaza` din `scena.html`).

## De știut

- `inregistrare.mjs` modifică **doar baza locală**: setează păstrarea 1 / 3 / 6 luni la
  199 / 248 / 298 lei (prețurile de pe site din `marketing/01-analiza-produs.md` §4, nu cele din
  seed) și șterge la început evenimentele contului `ana.popescu@example.com`. Înainte de o nouă
  randare, verifică pe site că prețurile sunt aceleași; sunt afișate în video (pasul 3, plata, finalul).
- Codul QR din video e înlocuit în pagină cu unul spre `https://memories.avify.ro` (pagina
  principală), ca un QR scanat de pe ecran să nu ducă la un eveniment inexistent.
- După randare, actualizează durata în `apps/web/lib/i18n/messages/ro.ts` (`home.demo.duration`,
  `home.demo.durationLabel`), în `apps/web/tests/e2e/home-demo.spec.ts` și în
  `marketing/01-analiza-produs.md` (F23).
- Postarea P02 (`marketing/tools/media/p02`) e decupată din **prima** versiune a video-ului
  (commit `38d9677`), pe care o citește din git; nu depinde de versiunea curentă.
