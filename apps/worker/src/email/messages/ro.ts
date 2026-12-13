/**
 * Textele emailurilor în română (constituția VIII): șabloanele nu conțin texte, doar structură.
 * Un viitor `en.ts` trebuie să satisfacă `EmailMessages`.
 */
import { PRINT_DELIVERY_WORKING_DAYS } from "@memories/shared";

export const ro = {
  product: "Memories",
  greeting: "Bună ziua,",
  ignore: "Dacă nu tu ai cerut acest email, îl poți ignora.",
  validity: "Codul și linkul sunt valabile 15 minute și pot fi folosite o singură dată.",
  codeLabel: "Codul tău",
  confirmation: {
    subject: (code: string) => `Confirmă evenimentul tău Memories — cod ${code}`,
    intro: (eventName: string) => `Ai cerut crearea evenimentului „${eventName}” în Memories.`,
    action: "Pentru confirmare, introdu codul de mai jos în pagina deschisă sau apasă pe link:",
    button: "Confirmă evenimentul",
  },
  login: {
    subject: (code: string) => `Codul tău de autentificare Memories: ${code}`,
    intro: "Ai cerut autentificarea în contul tău Memories.",
    action: "Introdu codul de mai jos în pagina deschisă sau apasă pe link:",
    button: "Intră în cont",
  },
  activationRequest: {
    subject: (eventName: string) => `Cerere de activare: ${eventName}`,
    intro: "Un organizator a cerut activarea pachetului complet.",
    event: "Eveniment",
    date: "Data evenimentului",
    organizer: "Organizator",
    requestedAt: "Cerere trimisă la",
    open: "Deschide evenimentul în administrare",
  },
  unactivatedNotice: {
    subject: (eventName: string, date: string) => `Evenimentul „${eventName}” se șterge pe ${date}`,
    intro: (eventName: string, date: string) =>
      `Evenimentul „${eventName}” nu a fost încă activat și va fi șters automat pe ${date}, împreună cu codul QR.`,
    howTo: (price: string) =>
      `Pentru a-l păstra și a permite invitaților să încarce fișiere, activează-l plătind online pachetul complet (${price}) din pagina evenimentului.`,
    open: "Deschide pagina evenimentului",
  },
  activationReminder: {
    afterCreation: {
      subject: (eventName: string) => `Evenimentul „${eventName}” așteaptă activarea`,
      intro: (eventName: string, date: string) =>
        `Ai creat evenimentul „${eventName}” pentru ${date}. Mai ai un singur pas: activarea.`,
      why: "Codul QR al evenimentului funcționează doar după activare: atunci invitații îl scanează și încarcă pozele și filmările direct din telefon, fără aplicație și fără cont.",
    },
    beforeEvent: {
      subject: (eventName: string, date: string) => `„${eventName}” e pe ${date}: activează-l la timp`,
      intro: (eventName: string, date: string) => `Evenimentul „${eventName}” e pe ${date} și nu e încă activat.`,
      why: `Fără activare, invitații care scanează codul QR nu pot încărca poze. După activare poți comanda și cartonașe tipărite cu codul QR, livrate prin curier în ${String(PRINT_DELIVERY_WORKING_DAYS)} zile lucrătoare de la plată, așa că merită să activezi din timp.`,
    },
    howTo: (price: string) => `Activarea se face din pagina evenimentului, plătind online pachetul complet (${price}).`,
    open: "Activează evenimentul",
    stop: "Nu mai vrei mementouri pentru acest eveniment? Le poți opri aici",
  },
  paymentConfirmation: {
    subject: (eventName: string) => `Plata pentru „${eventName}” a fost primită`,
    introActivation: (eventName: string, amount: string, date: string) =>
      `Am primit plata de ${amount} pentru evenimentul „${eventName}”, pe ${date}. Evenimentul este activ.`,
    introExtension: (eventName: string, amount: string, date: string) =>
      `Am primit plata de ${amount} pentru prelungirea păstrării fișierelor evenimentului „${eventName}”, pe ${date}.`,
    retention: (months: string, purgeDate: string) => `Perioada de păstrare: ${months}. Fișierele se șterg automat pe ${purgeDate}.`,
    guestsCanUpload: "Invitații pot încărca de acum pozele și filmările, scanând codul QR sau deschizând linkul evenimentului.",
    receipt: "Chitanța plății vine separat, pe email, de la procesatorul de plăți Stripe.",
    open: "Deschide pagina evenimentului",
  },
  clientEventNotice: {
    subject: (eventName: string) => `Evenimentul „${eventName}” a fost creat pentru tine`,
    intro: (eventName: string, eventDate: string) => `Am creat pentru tine evenimentul „${eventName}”, din ${eventDate}, în Memories. Evenimentul este activ.`,
    window: (starts: string, ends: string) => `Invitații pot încărca pozele și filmările între ${starts} și ${ends}, scanând codul QR sau deschizând linkul evenimentului.`,
    retention: (purgeDate: string) => `Fișierele se păstrează până pe ${purgeDate} și se șterg automat atunci. Până la acea dată le poți descărca din pagina evenimentului.`,
    access: "Te autentifici fără parolă, cu un cod trimis pe această adresă de email. Din pagina evenimentului descarci codul QR pe care îl dai invitaților.",
    terms: "La prima autentificare ți se cere să citești și să accepți termenii și condițiile și politica de confidențialitate.",
    termsLink: "Termeni și condiții",
    privacyLink: "Politica de confidențialitate",
    open: "Deschide evenimentul",
  },
  printOrder: {
    subjectPaid: (eventName: string) => `Comanda de cartonașe pentru „${eventName}” a fost primită`,
    subjectShipped: (eventName: string) => `Cartonașele pentru „${eventName}” au plecat spre tine`,
    paid: (quantity: number, amount: string) =>
      `Am primit comanda ta de ${String(quantity)} cartonașe cu codul QR al evenimentului și plata de ${amount}. Krafted by AVIFY le tipărește pe carton gros și ți le trimite prin curier la adresa de mai jos, în ${String(PRINT_DELIVERY_WORKING_DAYS)} zile lucrătoare de la plată.`,
    shipped: "Cartonașele tale au plecat spre tine prin curier. Curierul te sună înainte de livrare.",
    tracking: (awb: string) => `Numărul de urmărire (AWB): ${awb}`,
    details: "Comanda",
    format: "Mărimea",
    background: "Fundal",
    quantity: "Cartonașe",
    shipTo: "Livrare la",
    receipt: "Chitanța plății vine separat, pe email, de la procesatorul de plăți Stripe.",
    open: "Deschide pagina cartonașului",
    adminSubject: (kind: "paid" | "refund_due" | "dispute", eventName: string) =>
      kind === "paid" ? `Comandă Krafted de tipărit: ${eventName}` : `Comandă Krafted de verificat: ${eventName}`,
    adminIntro: {
      paid: `O comandă nouă de cartonașe a fost plătită. Descarcă PDF-ul de tipar din administrare, tipărește, împachetează și trimite, apoi marchează comanda ca expediată. Clientului i-am promis livrarea în ${String(PRINT_DELIVERY_WORKING_DAYS)} zile lucrătoare de la plată.`,
      refund_due:
        "A sosit plata unei comenzi de cartonașe care nu mai poate fi preluată (evenimentul are deja o comandă plătită, nu mai e activ sau a fost șters). Rambursează plata din contul Stripe.",
      dispute: "Organizatorul a contestat la bancă plata unei comenzi de cartonașe. Răspunde contestației din contul Stripe.",
    },
    phone: "Telefon",
    organizer: "Organizator",
    amount: "Suma",
    reference: "Referința Stripe",
    adminOpen: "Deschide comenzile în administrare",
  },
  adminPaymentNotice: {
    subject: (eventName: string) => `Plată de verificat: ${eventName}`,
    reasons: {
      EVENT_NOT_AWAITING: "A sosit o plată de activare pentru un eveniment care nu mai era în așteptarea activării (activat manual, suspendat sau expirat între timp).",
      DUPLICATE_PAYMENT: "A sosit a doua plată reușită pentru activarea aceluiași eveniment.",
      EVENT_DELETED: "A sosit o plată pentru un eveniment care fusese deja șters.",
      EXTENSION_NOT_POSSIBLE: "A sosit o plată pentru o prelungire a păstrării care nu mai este posibilă (eveniment expirat, suspendat sau cu o perioadă deja egală sau mai lungă).",
      DISPUTE: "Organizatorul a contestat plata la bancă.",
      RETENTION_MANUAL:
        "Plata prelungirii a fost rambursată, dar păstrarea nu a putut fi readusă automat (a fost schimbată între timp sau data de dinainte e prea aproape).",
    },
    actionRefund: "Ce ai de făcut: rambursează plata din contul Stripe (Payments › plata › Refund).",
    actionRetention: "Ce ai de făcut: ajustează păstrarea din fișa evenimentului, din editarea evenimentului.",
    actionDispute:
      "Ce ai de făcut: răspunde contestației din contul Stripe. Dacă evenimentul era activ, a fost suspendat automat; reactivează-l din administrare după rezolvarea disputei.",
    event: "Eveniment",
    organizer: "Organizator",
    amount: "Suma",
    paidAt: "Plătită la",
    reference: "Referința Stripe",
    open: "Deschide evenimentul în administrare",
    deleted: "(eveniment șters)",
  },
};

export type EmailMessages = typeof ro;
