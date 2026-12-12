# Planul de marketing Memories — Facebook, Instagram, TikTok

Acest director este **manualul complet pentru agentul AI** care execută marketingul pe rețelele
sociale: strategia, vocea brandului, regulile, calendarul postărilor (3 pe săptămână, pe toate trei
platformele) și procedurile de lucru de zi cu zi. Este scris ca agentul să poată lucra singur,
cu oprire la om doar în punctele marcate explicit **[APROBARE OM]**.

Perioada acoperită în detaliu: **14 decembrie 2026 – 14 martie 2027** (13 săptămâni, 39 de
postări). După săptămâna 13, agentul continuă cu cadrul anual din
[`02-strategie.md`](02-strategie.md#9-calendarul-anual-după-săptămâna-13) și cu regulile de
generare din [`06-manual-operare-agent.md`](06-manual-operare-agent.md#8-generarea-postărilor-noi-după-săptămâna-13).

## Ordinea de citire (obligatorie la fiecare sesiune nouă a agentului)

| # | Fișier | Ce conține | Când îl folosești |
| --- | --- | --- | --- |
| 1 | [`01-analiza-produs.md`](01-analiza-produs.md) | Ce face aplicația, **faptele verificate** (singurele afirmații permise), prețuri, ce NU promitem, punctele slabe de conversie | Înainte de orice text care descrie produsul |
| 2 | [`02-strategie.md`](02-strategie.md) | Obiective, public țintă (persona), poziționare, pâlnia, fazele, KPI, buget, reclame plătite, parteneriate, coduri de reducere, calendarul anual | Planificare, decizii, raport lunar |
| 3 | [`03-brand-si-voce.md`](03-brand-si-voce.md) | Tonul, vocabularul, identitatea vizuală (culori, fonturi, logo), reguli de design | La fiecare text și la fiecare imagine/video |
| 4 | [`04-piloni-formate-hookuri.md`](04-piloni-formate-hookuri.md) | Pilonii de conținut, formatele pe platformă, banca de hook-uri, CTA-uri, hashtaguri, serii recurente | La scrierea postărilor |
| 5 | [`05-calendar.md`](05-calendar.md) | Cele 39 de postări, fiecare cu script, texte pe ecran, descrieri pe platformă, hashtaguri, materiale necesare | Producția săptămânală |
| 6 | [`calendar.json`](calendar.json) / [`calendar.csv`](calendar.csv) | Aceleași postări, în format de date (sursa de adevăr pentru programare) | Programarea automată, raportare |
| 7 | [`06-manual-operare-agent.md`](06-manual-operare-agent.md) | Ritmul săptămânal, fluxul de producție, controlul calității, comunitatea, analiza, escaladarea, conformitatea legală | Zilnic |
| 8 | [`07-sabloane.md`](07-sabloane.md) | Răspunsuri gata scrise, prompturi pentru imagini/video AI, șabloane de raport, brief pentru parteneri | La nevoie |

`calendar.json` este **sursa de adevăr** pentru postări. `05-calendar.md` și `calendar.csv` se
generează din el cu:

```bash
python3 marketing/tools/genereaza_calendar.py
```

Agentul modifică postările doar în `calendar.json` și rulează scriptul după fiecare modificare.

## Variabile de completat de proprietar înainte de start

Agentul nu inventează aceste valori; până sunt completate, postările care le folosesc rămân
în starea `blocat` ([`06-manual-operare-agent.md`](06-manual-operare-agent.md#2-starea-unei-postări)).

| Variabilă | Exemplu | Folosită în |
| --- | --- | --- |
| `{{SITE_URL}}` | **completat: `https://memories.avify.ro`** | toate linkurile |
| `{{TIKTOK}}` / `{{INSTAGRAM}}` / `{{FACEBOOK}}` | `@memories.ro` | bio, mențiuni încrucișate |
| `{{EMAIL_CONTACT}}` | adresa din subsolul site-ului | răspunsuri B2B |
| `{{COD_SEZON}}` | `NUNTA27` | postările 33, 39 (generat în `/admin/discounts`) |
| `{{COD_TIKTOK}}`, `{{COD_INSTAGRAM}}`, `{{COD_FACEBOOK}}` | `TT10`, `IG10`, `FB10` | atribuirea pe platformă |
| `{{POVESTE_FONDATOR}}` | 3–5 propoziții, de la proprietar | postarea 16 |
| `{{LINK_SABLON}}` | **completat: `https://memories.avify.ro/sabloane`** (activ după deploy; fișierele în `apps/web/public/sabloane/`) | postarea 7 (răspunsul la «QR»), postarea 17 |
| `{{BUGET_LUNAR_RECLAME}}` | `0` / `2000` / `5000` lei | [`02-strategie.md`](02-strategie.md#7-reclame-plătite) |

## Rezumatul planului într-un paragraf

Memories rezolvă o problemă pe care o are aproape fiecare organizator de eveniment din România:
pozele și filmările invitaților rămân împrăștiate în zeci de telefoane și grupuri de WhatsApp.
Planul construiește în 13 săptămâni un public de **cupluri logodite care își organizează nunta în
2027**, cu publicuri secundare (părinți la botez, majorate și aniversări, evenimente de firmă) și
un canal B2B (wedding planneri, locații, fotografi). Conținutul urmează 6 piloni (problema, cum
funcționează, idei pentru eveniment, încredere, povești reale, divertisment), merge pe toate trei
platformele cu adaptări native și împinge spre un singur gest: **„Creează evenimentul gratuit și
descarcă codul QR; plătești doar când îl activezi.”** Fazele: Lansare (săpt. 1–4), Educație și
dovadă (săpt. 5–9), Conversie pentru sezonul nunților (săpt. 10–13).
