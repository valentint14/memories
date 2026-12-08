# Prestatorul este un PFA: ce se schimbă și ce rămâne de făcut

Starea la 2026-12-08. **Nu este consultanță juridică sau fiscală**: punctele de mai jos sunt cele pe
care le cere de obicei legislația din România pentru un PFA care vinde un serviciu online unor
consumatori; confirmă-le cu contabilul și, la nevoie, cu un jurist.

## 1. Ce s-a schimbat în aplicație

- **Documente legale `2026-12-08`** (`apps/web/content/legal/{terms,privacy}/`): prestatorul și
  operatorul datelor sunt „o persoană fizică autorizată (PFA)”; clauză de continuitate dacă mai târziu
  activitatea trece într-o societate; mențiunea TVA pe factură; contabilul și ANAF ca destinatari ai
  datelor de facturare. Înregistrate în `supabase/migrations/20261208000100_legal_pfa.sql`; la
  următoarea folosire, organizatorii trebuie să le accepte din nou.
- **Păstrarea datelor de facturare: 5 ani, nu 3** după expirarea evenimentului, apoi anonimizare
  (`anonymize_expired_events`). Documentele justificative contabile se păstrează 5 ani; 3 ani era
  sub termenul legal. Confirmă termenul cu contabilul.
- **Datele PFA în aplicație**: se setează doar în `web.env` pe server (`BUSINESS_*`, vezi
  `deploy/web.env.example`); apar în subsol și în capul paginilor legale. Nu se comit în repository.

## 2. Date de completat în `web.env` (din certificatul de înregistrare)

| Variabilă | Ce pui |
| --- | --- |
| `BUSINESS_NAME` | denumirea exactă, de forma „NUME PRENUME PFA” |
| `BUSINESS_TAX_ID` | CUI/CIF; cu prefixul `RO` doar dacă ești plătitor de TVA |
| `BUSINESS_REGISTRATION_NO` | numărul din Registrul Comerțului (`F40/…/anul`) |
| `BUSINESS_ADDRESS` | sediul profesional din certificat |
| `BUSINESS_EMAIL` | adresa de contact (primește cereri GDPR, de rambursare, sesizări) |

Sediul unui PFA este public în Registrul Comerțului; dacă e domiciliul tău, ia în calcul un sediu
profesional separat (spațiu de închiriat/domiciliere), ca adresa afișată să nu fie cea personală.

## 3. În afara codului

1. **Stripe**: contul trebuie să corespundă PFA-ului (tip de afacere „persoană fizică / întreprindere
   individuală”, datele și IBAN-ul PFA). Un cont deschis pe alt nume sau pentru altă entitate nu se
   potrivește cu factura emisă. Verifică și descrierea de pe extrasul cardului.
2. **Facturare**: factura se emite din numele PFA, cu seria și numărul tale, către datele introduse la
   plată; cere contabilului dacă trebuie transmisă prin e-Factura (RO e-Factura/SPV) și în ce termen.
   Textul spune că factura se emite separat de chitanța Stripe.
3. **TVA**: sub plafonul de scutire poți fi neplătitor; la depășire te înregistrezi. Dacă devii plătitor,
   actualizează `BUSINESS_TAX_ID` (prefix `RO`) și verifică dacă prețurile afișate rămân cele finale.
4. **Fiscal**: sistem real sau normă de venit, contribuții (CAS/CASS) și declarația unică se stabilesc cu
   contabilul. Păstrează chitanțele, extrasele Stripe și facturile 5 ani.
5. **Codul CAEN**: activitatea (servicii online de găzduire și prelucrare de fișiere) trebuie să fie în
   obiectul de activitate al PFA; dacă nu e, o adaugi la ONRC. Codul potrivit îl alegi cu contabilul.
6. **Consumatori (ANPC)**: informațiile obligatorii sunt în termeni și în subsol (identitate, contact,
   retragere, SAL). Verifică periodic linkul către ANPC/SAL; platforma europeană ODR s-a închis în 2025.
7. **GDPR**: operatorul este PFA-ul. Ține o evidență simplă a prelucrărilor (ce date, de ce, cât timp,
   la ce procesator: Supabase, Oracle Cloud, Resend, Stripe, Cloudflare, Sentry) și acorduri de
   prelucrare (DPA) cu procesatorii, de obicei acceptate din panoul fiecărui furnizor.
8. **Răspundere**: un PFA răspunde cu tot patrimoniul personal. Clauza de limitare din termeni (secțiunea
   10) ajută doar în limitele legii; pentru un risc mai mare, ia în calcul o asigurare sau o societate
   (clauza de continuitate din secțiunea 12 a termenilor permite trecerea).
9. **Evenimente create de tine pentru clienți** (termenii, secțiunea 4.2): înainte să creezi evenimentul,
   stabilește în scris (email) prețul, perioada de păstrare și limitele și cere clientului consumator
   să confirme expres că vrea ca serviciul să înceapă imediat și că pierde dreptul de retragere odată
   ce evenimentul e activ. Păstrează emailul ca dovadă; fără el, așteaptă cele 14 zile. Apoi emiți
   factura și o trimiți pe email; plata se face prin transfer. Aplicația nu înregistrează încasarea.
10. **Marca „Memories by AVIFY”**: dacă numele aparține altei persoane sau firme, ai nevoie de acordul
   titularului sau de o înregistrare la OSIM pe numele tău; termenii (7.2) spun că denumirea aparține
   prestatorului.
