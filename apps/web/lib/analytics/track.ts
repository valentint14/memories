/**
 * Evenimentele proprii din pagină. Fără `UMAMI_WEBSITE_ID` tracker-ul nu se încarcă, iar apelurile
 * nu fac nimic (local, în CI și la teste). Niciun eveniment nu poartă date personale.
 */

type EventData = Record<string, string | number | boolean>;
type Payload = Record<string, unknown>;

declare global {
  interface Window {
    /** Tracker-ul Umami; `track` primește un nume de eveniment sau o funcție care schimbă încărcătura vizitei. */
    umami?: { track: (event: string | ((payload: Payload) => Payload), data?: EventData) => unknown };
    __memoriesBeforeSend?: (type: string, payload: Payload) => Payload | null;
  }
}

export type AnalyticsEvent =
  | "video-pornit"
  | "video-terminat"
  | "preturi-vazute"
  | "formular-trimis"
  | "timp-pe-pagina";

export function track(name: AnalyticsEvent, data?: EventData): void {
  if (typeof window === "undefined") return;
  window.umami?.track(name, data);
}
