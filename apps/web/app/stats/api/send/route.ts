import { scrubPayload } from "@/lib/analytics/scrub";
import { ipFromHeaders } from "@/lib/security/ip-hash";
import { serverEnv } from "@/lib/server-env";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** O vizită sau un eveniment are câteva sute de octeți; peste limită nu e de la tracker. */
const MAX_BODY_BYTES = 8192;
const UPSTREAM_TIMEOUT_MS = 3000;

const empty = (status: number) => new Response(null, { status });

/**
 * Colectorul de statistici: trece vizitele de la browser la Umami (rețeaua internă), prin domeniul
 * propriu. Browserul nu vorbește niciodată cu Umami direct (CSP rămâne `'self'`), iar aici se aplică
 * regulile de confidențialitate (`lib/analytics/scrub.ts`): doar paginile publice, doar parametrii
 * `utm_*`, doar câmpurile cunoscute. Umami primește IP-ul și browserul din antete, nu din corp.
 * Orice problemă (Umami oprit, încărcătură nepotrivită) se termină fără eroare vizibilă în pagină.
 */
export async function POST(request: Request): Promise<Response> {
  const upstream = serverEnv.umamiInternalUrl;
  const websiteId = serverEnv.umamiWebsiteId;
  if (upstream === null || websiteId === null) return empty(404);

  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) return empty(413);
  const text = await request.text();
  if (text.length > MAX_BODY_BYTES) return empty(413);

  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return empty(400);
  }
  const { type, payload } = (typeof body === "object" && body !== null ? body : {}) as { type?: unknown; payload?: unknown };
  const clean = scrubPayload(type, payload);
  if (clean === null || clean.website !== websiteId) return empty(204);

  const headers = new Headers({ "content-type": "application/json" });
  const userAgent = request.headers.get("user-agent");
  if (userAgent !== null) headers.set("user-agent", userAgent);
  const ip = ipFromHeaders(request.headers);
  if (ip !== null) headers.set("x-forwarded-for", ip);
  // Țara o știe Cloudflare; Umami n-are altă sursă, iar baza de locații nu e inclusă în imagine.
  const country = request.headers.get("cf-ipcountry");
  if (country !== null) headers.set("cf-ipcountry", country);
  const cache = request.headers.get("x-umami-cache");
  if (cache !== null) headers.set("x-umami-cache", cache);

  try {
    const response = await fetch(new URL("/api/send", upstream), {
      method: "POST",
      headers,
      body: JSON.stringify({ type: "event", payload: clean }),
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
    return new Response(await response.text(), {
      status: response.status,
      headers: { "content-type": response.headers.get("content-type") ?? "application/json", "cache-control": "no-store" },
    });
  } catch {
    return empty(204);
  }
}
