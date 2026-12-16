/**
 * Ce din vizită ajunge în statistici. Funcțiile de aici rulează de două ori: în browser
 * (`beforeSend` al tracker-ului) și pe server (`/stats/api/send`), care e bariera care contează:
 * orice trimitere în afara listei de pagini publice sau cu alți parametri decât `utm_*` e oprită
 * sau curățată înainte de a ajunge la Umami. Fără `server-only`: le folosește și browserul.
 */

/** Singurele pagini măsurate. Paginile invitaților (`/e/…`), organizatorilor și administratorilor n-au ce căuta aici. */
export const TRACKED_PATHS: readonly string[] = ["/", "/privacy", "/terms", "/login"];

/** Singurii parametri din adresă care rămân: cei care spun din ce postare a venit vizitatorul. */
export const UTM_PARAMS = ["utm_source", "utm_medium", "utm_campaign", "utm_content"] as const;

/** Litere, cifre și `._-~+: `; fără `@`, `/` sau `=` (un email sau un token nu trece drept valoare UTM). */
const SAFE_UTM_VALUE = /^[\p{L}\p{N}._\-~+: ]{1,100}$/u;

const PLACEHOLDER_ORIGIN = "https://placeholder.invalid";

/** `/terms/` și `/terms` sunt aceeași pagină. */
function normalizePath(path: string): string {
  return path.length > 1 ? path.replace(/\/+$/, "") : path;
}

export function isTrackedPath(path: string): boolean {
  return TRACKED_PATHS.includes(normalizePath(path));
}

/** Adresa curățată (cale + parametrii `utm_*` valizi, fără `#`) sau `null` dacă pagina nu se măsoară. */
export function scrubUrl(raw: unknown): string | null {
  if (typeof raw !== "string" || raw === "" || raw.length > 2048) return null;
  let url: URL;
  try {
    url = new URL(raw, PLACEHOLDER_ORIGIN);
  } catch {
    return null;
  }
  if (!isTrackedPath(url.pathname)) return null;
  const kept = new URLSearchParams();
  for (const name of UTM_PARAMS) {
    const value = url.searchParams.get(name);
    if (value !== null && SAFE_UTM_VALUE.test(value)) kept.set(name, value);
  }
  const path = normalizePath(url.pathname);
  const query = kept.toString();
  return query === "" ? path : `${path}?${query}`;
}

/**
 * Referrerul: de pe alt site rămâne doar originea (platforma de unde a venit vizitatorul, fără cale
 * și fără parametri); dintr-o pagină a site-ului rămâne doar dacă pagina e măsurată, ca cale.
 */
export function scrubReferrer(raw: unknown): string {
  if (typeof raw !== "string" || raw === "" || raw.length > 2048) return "";
  let url: URL;
  try {
    url = new URL(raw, PLACEHOLDER_ORIGIN);
  } catch {
    return "";
  }
  if (url.origin === PLACEHOLDER_ORIGIN) return isTrackedPath(url.pathname) ? url.pathname : "";
  if (url.protocol !== "https:" && url.protocol !== "http:") return "";
  return `${url.origin}/`;
}

/** Câmpurile pe care le acceptăm de la browser; restul (`ip`, `userAgent`, `id`, `salt`…) nu trec. */
const ALLOWED_FIELDS = ["website", "screen", "language", "title", "hostname", "url", "referrer", "name", "data"] as const;

const MAX_STRING = 300;
const MAX_DATA_KEYS = 10;

function cleanData(data: unknown): Record<string, string | number | boolean> | undefined {
  if (typeof data !== "object" || data === null || Array.isArray(data)) return undefined;
  const out: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(data).slice(0, MAX_DATA_KEYS)) {
    if (typeof value === "string") out[key.slice(0, 50)] = value.slice(0, MAX_STRING);
    else if (typeof value === "number" && Number.isFinite(value)) out[key.slice(0, 50)] = value;
    else if (typeof value === "boolean") out[key.slice(0, 50)] = value;
  }
  return out;
}

/**
 * Încărcătura curățată a unui eveniment de vizită sau a unui eveniment propriu, sau `null` dacă
 * nu trebuie trimisă (pagină nemăsurată, alt tip de eveniment, formă neașteptată).
 */
export function scrubPayload(type: unknown, payload: unknown): Record<string, unknown> | null {
  if (type !== "event" || typeof payload !== "object" || payload === null) return null;
  const input = payload as Record<string, unknown>;
  const url = scrubUrl(input.url);
  if (url === null) return null;
  const out: Record<string, unknown> = {};
  for (const field of ALLOWED_FIELDS) {
    const value = input[field];
    if (value === undefined || value === null) continue;
    if (field === "data") {
      const data = cleanData(value);
      if (data !== undefined) out.data = data;
    } else if (typeof value === "string") {
      out[field] = value.slice(0, MAX_STRING);
    }
  }
  out.url = url;
  out.referrer = scrubReferrer(input.referrer);
  return out;
}

/** Intervalele pentru timpul petrecut pe pagină: se citesc ușor în Umami, spre deosebire de secunde exacte. */
export function durationBucket(seconds: number): string {
  if (seconds < 10) return "0-10";
  if (seconds < 30) return "10-30";
  if (seconds < 60) return "30-60";
  if (seconds < 180) return "60-180";
  return "180+";
}
