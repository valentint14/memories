# Plan de implementare: statistici despre vizitatori

**Data:** 2026-12-16 · **Stare:** etapa 0 făcută (#94); etapa 1 implementată (vezi „Abateri față de plan” la sfârșit); etapa 2 neîncepută

**Scopul:** să știm de unde vin vizitatorii site-ului, cât stau, ce citesc și cât de mulți ajung să creeze un eveniment și să plătească. Totul fără cookie-uri de analiză și fără date despre invitați.

**Întrebările la care trebuie să răspundă:**

1. Câți oameni intră pe site, pe zile, și de pe ce platformă (TikTok, Instagram, Facebook, Google, direct)?
2. Ce postare i-a adus (`utm_content=p00`, `p00-story` și celelalte)?
3. Cât stau pe site și pe fiecare pagină? Câți pleacă imediat?
4. Câți pornesc videoclipul, ajung la prețuri, apasă „Creează evenimentul” sau trimit formularul?
5. Din fiecare sursă: câte evenimente se creează, câte se plătesc și cu ce venit?

Primele patru întrebări le acoperă **Umami** (etapa 1). A cincea o acoperă **sursa salvată la crearea evenimentului** (etapa 2), pentru că doar baza de date știe ce s-a plătit.

---

## Etapa 0 (opțională, recomandată înainte): pagina principală nu mai cade din cauza prețurilor

Pagina principală a căzut după PR #93 pentru că migrarea `public_pricing` nu fusese aplicată. Propun un PR mic care previne repetarea:

- `apps/web/lib/pricing.ts`: dacă funcția `public_pricing` dă eroare, eroarea se trimite la Sentry și se întoarce `null`. Pagina se afișează fără secțiunea de prețuri și fără indiciul din formular (ambele tratează deja `null`).
- Test unitar: un client fals care întoarce eroare → `publicPricing()` dă `null` și raportează o singură dată.
- **Efort:** ~1 oră.

---

## Etapa 1 — PR 1: traficul (Umami, găzduit pe server)

### 1.1 De ce Umami

Am verificat în sursa Umami v3.5.1 (2 decembrie 2026):

- **Imaginea pentru serverul Oracle:** `ghcr.io/umami-software/umami:postgresql-latest` are variantă `linux/arm64`, deci rulează pe procesorul Ampere.
- **Nu scrie nimic pe dispozitiv:**
  - nu pune cookie-uri;
  - nu scrie în `localStorage` (doar citește `umami.disabled`, opțiunea de a nu fi numărat).
- **Identificarea vizitatorului:** un hash din IP, browser și o „sare” secretă. Cu `SALT_ROTATION=daily` sarea se schimbă zilnic, deci același om nu poate fi urmărit de la o zi la alta.
- **IP-ul real în spatele Cloudflare:** Umami citește antetul `cf-connecting-ip`. Prin `CLIENT_IP_HEADER` se poate alege explicit antetul.
- **Rapoarte gata făcute:**
  - surse, UTM, „Attribution”;
  - pâlnii („Funnels”), obiective („Goals”), parcursuri („Journeys”);
  - evenimente cu proprietăți.
- **Ce nu vom porni:** „Replays” și „Heatmaps” ar înregistra ecranul vizitatorului (scriptul separat `recorder.js`). Nu îl încărcăm.

**Atenție la „timpul pe pagină”:** Umami raportează nativ **durata vizitei** (de la primul la ultimul eveniment al vizitei), nu timpul pe fiecare pagină. În `getPageviewExpandedMetrics` câmpul `totaltime` per pagină e `0`. Timpul pe pagină îl măsurăm noi, cu un eveniment propriu (vezi 1.5).

### 1.2 Pe server: două servicii noi în `deploy/docker-compose.yml`

```yaml
  umami:
    image: ghcr.io/umami-software/umami:postgresql-v3.5.1   # versiune fixată, ca la cloudflared
    env_file: umami.env            # DATABASE_URL, APP_SECRET (openssl rand -hex 32)
    environment:
      SALT_ROTATION: daily
      CLIENT_IP_HEADER: cf-connecting-ip
      DISABLE_TELEMETRY: "1"
      DISABLE_UPDATES: "1"
    depends_on: { umami-db: { condition: service_healthy } }
    mem_limit: 768m
    restart: unless-stopped
    healthcheck: curl http://localhost:3000/api/heartbeat

  umami-db:
    image: postgres:17-alpine      # baza Umami, separată de Supabase
    env_file: umami-db.env
    volumes: [umami-db-data:/var/lib/postgresql/data]
    mem_limit: 512m
    restart: unless-stopped
```

- **Memorie:** instanța are 12 GB, iar limitele țin Umami departe de `web` și `worker` (procesarea video).
- **Porturi:** niciunul public. Umami e accesibil doar din rețeaua internă docker și prin tunel.
- **Eticheta imaginii:** de verificat pe ghcr dacă există `postgresql-v3.5.1`. Dacă nu, fixăm digestul.
- **Dependabot:** `.github/dependabot.yml` urmărește deja `deploy/docker-compose.yml`; verificăm că prinde și imaginile noi.

### 1.3 Panoul de statistici: `memories-stats.avify.ro`

- **Tunel:** în Cloudflare Zero Trust › Tunnels › tunelul existent, se adaugă un „public hostname” `memories-stats.avify.ro` → `http://umami:3000`. Se face din interfață; compose-ul nu se schimbă.
- **Acces:** recomand **Cloudflare Access** pe acest hostname (gratuit până la 50 de utilizatori), cu cod pe email doar pentru adresa ta. Panoul nu mai e expus public nici dacă parola Umami ar fi slabă.
- **La prima pornire:**
  - schimbi parola implicită `admin`/`umami`;
  - creezi site-ul „Memories” și notezi `website-id`.

### 1.4 Colectarea trece prin domeniul nostru, nu prin `stats.`

Scriptul și trimiterea datelor trec prin `memories.avify.ro`, prin două rute ale aplicației:

| Ruta în `apps/web` | Ce face |
|---|---|
| `GET /stats/script.js` | Ia `script.js` de la `UMAMI_INTERNAL_URL` (`http://umami:3000`) și îl servește cu cache de o zi. |
| `POST /stats/api/send` | Trimite corpul cererii la Umami. Transmite doar `user-agent` și `cf-connecting-ip`, fără cookie-uri sau alte antete. Limită de mărime pe corp. |

**De ce rute proprii și nu `rewrites` în `next.config`:**

- adresa internă se citește la rulare, nu la build (imaginea e construită în CI);
- controlăm exact ce antete pleacă spre Umami;
- se pot testa unitar.

**Ce câștigăm:**

- CSP-ul nu primește o origine nouă: scriptul și conexiunea sunt `'self'`;
- panoul `stats.` poate rămâne închis cu Access;
- blocantele de reclame care țintesc domenii de analytics nu pierd date.

**Tracker-ul îndreptat spre aceste rute:** `data-host-url="/stats"`, deci tracker-ul trimite la `/stats/api/send`.

**`apps/web/proxy.ts`:** `matcher` exclude `/stats/` (nu e nevoie de nonce, CSP sau sesiune Supabase pe aceste rute).

### 1.5 În aplicație: componenta `Analytics`

**Fișier nou:** `apps/web/components/analytics/Analytics.tsx`, componentă server.

- Se afișează doar dacă `UMAMI_WEBSITE_ID` e setat. Local, în CI și la e2e nu se încarcă nimic.
- Se include **doar** în paginile publice: `/` (`app/page.tsx`), `/privacy`, `/terms`, `/login`.
- **Nu** se include în layout-ul rădăcină. Paginile invitaților (`/e/*`), organizatorilor (`/events/*`), admin (`/admin/*`), `/auth/*` și `/reminders/*` nu încarcă scriptul deloc.
- **Scriptul:** `<script defer src="/stats/script.js" nonce={nonce} data-website-id=… data-host-url="/stats" data-domains="memories.avify.ro" data-exclude-hash="true" data-do-not-track="true" data-before-send="memoriesBeforeSend">`.
  - `data-domains`: nu se numără vizitele de pe `localhost` sau din previzualizări.
  - `data-do-not-track`: respectă „Do Not Track” din browser.
- **Funcția `memoriesBeforeSend`:** definită într-un script inline cu nonce, scrisă în `apps/web/lib/analytics/scrub.ts` și testată unitar. Rolul ei:
  1. **Lista albă de căi.** Dacă URL-ul nu e `/`, `/privacy`, `/terms` sau `/login`, oprește trimiterea. Next navighează fără reîncărcare, iar scriptul încărcat pe `/` ar urmări altfel și pagina următoare.
  2. **Parametrii din URL.** Păstrează doar `utm_source`, `utm_medium`, `utm_campaign` și `utm_content`, care alimentează rapoartele UTM. Șterge restul (`next`, coduri, tokenuri).
  3. **Referrerul.** Dacă e de pe propriul site și nu e o cale din lista albă, îl șterge. Altfel îl lasă (din alte site-uri vine oricum doar originea, cu `strict-origin-when-cross-origin`).
- **Evenimente proprii:** helper `track(name, data)` în `apps/web/lib/analytics/track.ts`. Nu face nimic dacă `window.umami` lipsește.

| Eveniment | Unde | Proprietăți |
|---|---|---|
| `video-pornit` | `DemoVideo.tsx`, primul `play` | — |
| `video-terminat` | `DemoVideo.tsx`, `ended` | — |
| `preturi-vazute` | `PricingSection.tsx`, IntersectionObserver ≥ 50%, o dată pe pagină | — |
| `cta-creeaza` | butoanele spre `#creeaza` (atribut `data-umami-event`) | `loc`: `hero` / `preturi` / `antet` |
| `link-preturi` | „Prețuri” din antet | — |
| `formular-trimis` | `CreateEventForm`, starea devine `success` | — (fără email sau nume) |
| `timp-pe-pagina` | la `pagehide` / `visibilitychange: hidden` | `pagina`; `secunde` în intervale: `0-10`, `10-30`, `30-60`, `60-180`, `180+` |

**Timpul pe pagină:**

- numără doar timpul cu tabul vizibil;
- se trimite o singură dată per pagină, cu `fetch(..., { keepalive: true })`, care este și metoda tracker-ului.
- Intervalele (nu secunde exacte) fac raportul ușor de citit în Umami › Events › proprietăți.

**Pâlnia din Umami** (configurată în panou, nu în cod):

- vizită pe `/` → `preturi-vazute` → `cta-creeaza` → `formular-trimis`;
- ce urmează (confirmare și plată) intră în etapa 2.

### 1.6 CSP

`apps/web/lib/security/csp.ts` nu se schimbă: scriptul vine de pe `'self'` cu nonce, iar trimiterea merge la `'self'`.

Test nou în `csp.test.ts`: politica nu conține nicio origine de analytics. Așa, o integrare externă viitoare va fi o decizie conștientă.

### 1.7 Confidențialitate și documente

**`apps/web/lib/legal.ts` și politica de confidențialitate**, secțiune nouă „Statistici de vizitare”:

- **Ce se măsoară:** paginile publice vizitate, sursa vizitei, tipul de dispozitiv și browserul, țara, durata.
- **Ce nu se măsoară:**
  - paginile invitaților și ale organizatorilor;
  - conținutul formularelor;
  - fără cookie-uri, fără date pe dispozitiv.
- **Identificare:** IP-ul nu se păstrează; se folosește un hash cu sare schimbată zilnic.
- **Temeiul:** interes legitim (îmbunătățirea site-ului și a comunicării).
- **Unde stau datele:** pe serverul propriu, fără terți.
- **Retenția:** 12 luni.
- **Opoziția:** dreptul de opoziție, plus „Do Not Track” respectat.
- **Versiune nouă** a documentului, prin migrarea obișnuită pentru versiunile legale.
  - Schimbarea nu adaugă o prelucrare care să ceară reacceptare. Decizia o iei tu; dacă vrei reacceptare, se folosește mecanismul existent.

**`docs/audit-conformitate.md`:**

- se actualizează punctul de la rândul 148 („nu există analytics”) și punctul 14 (consimțământ), cu motivarea pentru lipsa bannerului;
- **recomandare:** o verificare juridică scurtă. Scriptul citește rezoluția ecranului și limba (art. 5(3) ePrivacy). Practica autorităților (de exemplu CNIL) scutește măsurarea audienței făcută așa. ANSPDCP nu are un ghid explicit.

**Retenția de 12 luni:**

- Umami nu șterge singur datele vechi;
- un job lunar pe server (`deploy/umami-retention.sh`, rulat din cron) șterge din `website_event`, `event_data` și `session` rândurile mai vechi de 12 luni.

### 1.8 Operare: `docs/livrare-server-propriu.md`, secțiune nouă

- Pornirea: `umami.env` și `umami-db.env`, `docker compose up -d umami umami-db`.
- Hostname-ul `stats.` în tunel și Cloudflare Access.
- Variabilele noi în `web.env`: `UMAMI_WEBSITE_ID` și `UMAMI_INTERNAL_URL=http://umami:3000`.
- **Backup:** `pg_dump` al bazei Umami în același loc cu celelalte backupuri. Pierderea ei nu afectează aplicația, doar istoricul statisticilor.
- **Oprire de urgență:** ștergi `UMAMI_WEBSITE_ID` din `web.env` și repornești `web`. Scriptul dispare de pe site fără un deploy nou.

### 1.9 Teste

**Unitare:**

- `scrub.ts`:
  - căile din afara listei albe sunt blocate;
  - parametrii non-UTM sunt șterși;
  - referrerii interni cu token sunt șterși;
  - `/e/ABC` nu trece niciodată.
- Rutele `/stats/*`:
  - transmit doar antetele permise;
  - resping corpurile prea mari;
  - răspund `204` dacă Umami nu e configurat.
- Intervalele pentru `timp-pe-pagina`.

**E2E**, cu un Umami fals: o rută de test care înregistrează ce primește, pornită cu `UMAMI_WEBSITE_ID` setat într-un proiect Playwright separat.

- `/` trimite o vizită cu `utm_*` păstrat și cu `next`/`code` șterși;
- `/e/<token>` și `/events/<id>` nu încarcă `script.js` și nu trimit nimic, inclusiv după o navigare client din `/`;
- nicio cerere nu conține tokenul invitatului;
- evenimentele `preturi-vazute` și `cta-creeaza` ajung la Umami;
- fără `UMAMI_WEBSITE_ID`, pagina nu conține niciun `<script>` de statistici.

**Accesibilitate și CSP:** testele existente rulează neschimbate. Pe e2e scriptul nu e încărcat.

### 1.10 Efort și acceptare

**Efort:** ~1,5–2 zile de lucru în cod. Pe server și în Cloudflare: ~30 de minute, pașii tăi de mai jos.

**Acceptare:**

- În Umami apar vizitele zilei, cu sursele (TikTok, Instagram, Facebook, direct) și cu `utm_content` pe postări.
- Apar durata medie a vizitei, rata de plecare imediată și evenimentele din tabelul de mai sus.
- Pe `/e/*`, `/events/*` și `/admin/*` nu se încarcă niciun script de statistici. Testul e2e garantează asta.
- Nu se pune niciun cookie sau valoare în `localStorage`. Testul verifică `document.cookie` și `localStorage` după vizită.

---

## Etapa 2 — PR 2: sursa evenimentelor create (venit pe sursă)

### 2.1 Datele

**Migrare nouă:** tabelul `event_acquisition`, separat de `events`, ca politicile RLS ale evenimentelor să nu se schimbe.

```sql
create table public.event_acquisition (
  event_id      uuid primary key references public.events(id) on delete cascade,
  utm_source    text check (char_length(utm_source)   <= 100),
  utm_medium    text check (char_length(utm_medium)   <= 100),
  utm_campaign  text check (char_length(utm_campaign) <= 100),
  utm_content   text check (char_length(utm_content)  <= 100),
  referrer_host text check (char_length(referrer_host) <= 253),
  created_at    timestamptz not null default now()
);
alter table public.event_acquisition enable row level security;  -- fără politici: doar service_role
```

- **Fără căi complete, fără IP:** din referrer păstrăm doar domeniul (`www.tiktok.com`).
- **Ștergerea:** rândul dispare împreună cu evenimentul (`on delete cascade`), deci ștergerea contului sau a evenimentului acoperă și sursa.
- **Scrierea:** prin funcția `record_event_acquisition(p_event_id, …)`, `security definer`, executabilă doar de `service_role`. Funcțiile de creare existente (`request_self_service_event`, `create_event_as_organizer`) rămân neschimbate, deci nu le schimbăm semnătura.

### 2.2 De unde vine sursa (fără stocare pe dispozitiv)

**Pe server, în `app/page.tsx`:**

- se citesc `searchParams` (`utm_*`) și antetul `referer` al cererii;
- se curăță (lungime, caractere permise, doar domeniul din referrer);
- se trimit formularului ca câmpuri ascunse.
- Nu se folosește `sessionStorage` sau cookie, deci nu e nevoie de consimțământ.

**În acțiuni:** `requestEventCreationForm` și `createEventForm` (cu `apps/web/lib/acquisition.ts`), după crearea reușită, validează din nou câmpurile și apelează `record_event_acquisition` cu `adminSupabase()`.

- Dacă înregistrarea sursei eșuează, crearea evenimentului **nu** eșuează: eroarea doar se raportează la Sentry.

**Limita asumată:** sursa se păstrează doar dacă formularul e trimis din pagina pe care s-a intrat. Cine intră de pe TikTok, citește `/privacy` și revine pe `/` pierde UTM-ul. Organizatorii care creează un eveniment din `/events/new` după login nu au sursă.

- Umami vede totuși vizita inițială.
- Codurile de reducere per platformă (funcția 005) rămân o a doua metodă de atribuire.

### 2.3 Pagina „Surse” în admin

**Pagina:** `app/admin/(liste)/surse/page.tsx`, cu link în meniul admin.

- **Perioada:** filtru, implicit 30 de zile.
- **Tabelul** se grupează după `utm_source` › `utm_campaign` › `utm_content`, sau după referrer când nu există UTM. Coloane:
  - **Create:** evenimente înregistrate;
  - **Confirmate:** cu emailul confirmat;
  - **Plătite:** activate;
  - **Venit:** suma plăților reușite, minus rambursări, în lei;
  - **Conversie:** plătite / create.
- **Calculul** se face într-o funcție SQL `admin_acquisition_report(p_from, p_to)`, doar pentru `service_role`, testată pe baza de test. Agregarea folosește tabelele de plăți existente (003) și rambursările (004).
- **Design:** aceeași „foaie de contact” ca celelalte liste admin (`ui.sheet`, `ui.data`).

### 2.4 Teste

**DB:**

- `record_event_acquisition` respinge apelurile `anon` și `authenticated`;
- respinge valorile prea lungi;
- ștergerea evenimentului șterge sursa;
- raportul numără corect create, confirmate, plătite și venitul, inclusiv o rambursare.

**Unitare:** curățarea UTM și a referrerului (`acquisition.ts`).

**E2E:**

- creare din `/?utm_source=tiktok&utm_content=p00` → pagina „Surse” arată 1 eveniment pe `tiktok / p00`;
- creare fără UTM → rândul „direct”.

### 2.5 După merge

**Imediat după merge:** pe server, din `main`, rulezi `corepack pnpm exec supabase db push` (`docs/livrare-server-propriu.md` §8 pt 7). Fără pasul acesta, crearea de evenimente funcționează, dar sursa nu se salvează (eroarea ajunge în Sentry).

### 2.6 Efort și acceptare

**Efort:** ~1,5 zile.

**Acceptare:** pentru fiecare postare cu link UTM vezi în admin câte evenimente a adus și cât s-a încasat din ele.

---

## Pașii tăi (nu se pot face din cod)

| Când | Pas |
|---|---|
| Înainte de PR 1 | Decizi: Cloudflare Access pe `stats.` (recomandat) și 12 luni de retenție. |
| După merge PR 1 | Pe server:<ol><li>creezi `umami.env` (`DATABASE_URL`, `APP_SECRET`) și `umami-db.env`;</li><li>`docker compose pull && docker compose up -d`.</li></ol> |
| | În Cloudflare: hostname-ul `memories-stats.avify.ro` → `http://umami:3000` și politica Access. |
| | În Umami:<ol><li>schimbi parola `admin`;</li><li>creezi site-ul și copiezi `website-id` în `web.env` ca `UMAMI_WEBSITE_ID`;</li><li>`docker compose up -d web`.</li></ol> |
| | Configurezi pâlnia și obiectivele din 1.5 (îți dau pașii exact). |
| După merge PR 2 | `supabase db push` din `main`. |
| Permanent | Toate linkurile din postări și bio cu UTM (`utm_source=tiktok&utm_medium=social&utm_content=p00`). Șabloanele din memories-media le au deja. |

## Riscuri

| Risc | Ce facem |
|---|---|
| Scriptul ajunge pe o pagină cu token (`/e/*`). | Trei bariere: componenta e doar pe paginile publice, `beforeSend` are listă albă de căi, `Referrer-Policy: no-referrer` pe `/e/*`. Plus testul e2e. |
| Umami cade sau e lent. | Scriptul e `defer`, iar ruta `/stats/api/send` răspunde imediat cu eroare. Site-ul nu e afectat. Oprire rapidă: ștergi `UMAMI_WEBSITE_ID`. |
| Memoria serverului. | `mem_limit` pe ambele servicii; urmărim `docker stats` în prima săptămână. |
| Număr subestimat de vizite. | „Do Not Track” și unele blocante reduc numărul. Nu e o problemă: cifrele sunt pentru tendințe, iar venitul pe sursă din etapa 2 nu depinde de Umami. |
| Interpretarea juridică (ePrivacy). | Verificare juridică scurtă înainte de lansare. Dacă e nevoie, se adaugă un comutator de opoziție pe pagina de confidențialitate (setează `umami.disabled`, recunoscut deja de tracker). |

## Ordinea propusă

1. **Etapa 0**, PR mic: protecția prețurilor.
2. **Etapa 1**, PR 1: traficul. Apoi pașii tăi de pe server și din Cloudflare; o săptămână de date.
3. **Etapa 2**, PR 2: sursa și venitul pe sursă.

**Total:** ~3,5–4 zile de lucru în cod, în trei PR-uri independente.

---

## Abateri față de plan (etapa 1, implementată)

- **Panoul:** `memories-stats.avify.ro`, nu `stats.memories.avify.ro`. Certificatul gratuit Cloudflare acoperă un singur nivel de subdomeniu.
- **Profil compose:** serviciile `umami` și `umami-db` sunt în profilul `stats` (`COMPOSE_PROFILES=stats` în `deploy/.env`). Așa `update.sh` și `docker compose up -d` nu le ating până nu le activezi, iar lipsa fișierelor lor nu strică actualizarea.
- **Imaginea Umami:** `postgresql-latest`, fixată cu digest. Registrul GitHub nu are etichete de versiune peste `postgresql-3.0.0`, iar `3.0.0` nu e sigur că cunoaște `SALT_ROTATION`. Versiunea exactă a digestului se vede în panou, la _Settings_; verifică-o la prima pornire.
- **Filtrul de confidențialitate** rulează și pe server (`app/stats/api/send`), nu doar în browser: serverul oprește orice vizită din afara celor patru pagini publice, păstrează doar câmpurile cunoscute (nu `ip` sau `userAgent`) și trimite spre Umami doar parametrii `utm_*`.
- **Evenimente:**
  - `video-pornit`, `video-terminat`, `preturi-vazute`, `link-preturi` (linkul „Prețuri” din antet), `cta-creeaza` cu `loc=preturi` (butonul din secțiunea de prețuri; pagina nu are alt buton spre formular), `timp-pe-pagina`;
  - `formular-trimis` se trimite la fiecare încercare de trimitere a formularului (inclusiv cele respinse de validare), pentru că trimiterea reușită se termină cu o redirecționare spre altă pagină. Numărul real de evenimente create vine din etapa 2.
- **Timp pe pagină:** se trimite o dată per pagină, la prima ieșire din tab (sau la schimbarea paginii); dacă vizitatorul revine în tab, nu se mai trimite a doua oară.
- **Politica de confidențialitate** `2026-12-16` (migrarea `20261216000100_legal_stats.sql`): versiune nouă, deci organizatorii o reacceptă la următoarea folosire.
