import { serverEnv } from "@/lib/server-env";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const UPSTREAM_TIMEOUT_MS = 3000;

/** Scriptul tracker-ului, servit de pe domeniul propriu: browserul nu cere nimic de la Umami sau de la un terț. */
export async function GET(): Promise<Response> {
  const upstream = serverEnv.umamiInternalUrl;
  if (upstream === null || serverEnv.umamiWebsiteId === null) return new Response(null, { status: 404 });
  try {
    const response = await fetch(new URL("/script.js", upstream), { signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS) });
    if (!response.ok) return new Response(null, { status: 502 });
    return new Response(await response.text(), {
      headers: {
        "content-type": "text/javascript; charset=utf-8",
        // Se schimbă doar la actualizarea Umami: o oră în cache, apoi revalidare în fundal.
        "cache-control": "public, max-age=3600, stale-while-revalidate=86400",
      },
    });
  } catch {
    return new Response(null, { status: 502 });
  }
}
