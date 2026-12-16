"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { durationBucket, isTrackedPath, scrubPayload } from "@/lib/analytics/scrub";

const SCRIPT_MARKER = "data-memories-stats";

/**
 * Încarcă tracker-ul de pe domeniul propriu (`/stats/script.js`) și măsoară timpul petrecut pe
 * pagină. Scriptul se adaugă din efect, după ce `beforeSend` e pus pe `window`: așa prima vizită
 * trece deja prin filtru. Tracker-ul nu pune cookie-uri și nu scrie nimic în `localStorage`.
 */
export function AnalyticsLoader({ websiteId, domain, nonce }: { websiteId: string; domain: string; nonce: string }) {
  const pathname = usePathname();

  useEffect(() => {
    if (document.querySelector(`script[${SCRIPT_MARKER}]`) !== null) return;
    window.__memoriesBeforeSend = (type, payload) => scrubPayload(type, payload);
    const script = document.createElement("script");
    script.src = "/stats/script.js";
    script.defer = true;
    script.nonce = nonce;
    script.setAttribute(SCRIPT_MARKER, "");
    script.dataset.websiteId = websiteId;
    // Colectorul e ruta noastră (`/stats/api/send`), nu Umami direct.
    script.dataset.hostUrl = "/stats";
    // Doar pe domeniul public (nu pe previzualizări), fără `#`, cu „Do Not Track” respectat.
    script.dataset.domains = domain;
    script.dataset.excludeHash = "true";
    script.dataset.doNotTrack = "true";
    script.dataset.beforeSend = "__memoriesBeforeSend";
    document.head.append(script);
  }, [websiteId, domain, nonce]);

  // Timpul pe pagină: doar cât tabul e vizibil, trimis o dată per pagină, în intervale (nu secunde exacte).
  useEffect(() => {
    if (!isTrackedPath(pathname)) return;
    let visibleMs = 0;
    let since: number | null = document.visibilityState === "visible" ? performance.now() : null;
    let sent = false;

    function flush() {
      if (since !== null) {
        visibleMs += performance.now() - since;
        since = null;
      }
      if (sent || visibleMs < 1000) return;
      sent = true;
      const interval = durationBucket(visibleMs / 1000);
      window.umami?.track((payload) => ({ ...payload, url: pathname, name: "timp-pe-pagina", data: { pagina: pathname, interval } }));
    }
    function onVisibility() {
      if (document.visibilityState === "hidden") flush();
      else since ??= performance.now();
    }

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", flush);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, [pathname]);

  return null;
}
