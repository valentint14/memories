import { headers } from "next/headers";
import { serverEnv } from "@/lib/server-env";
import { AnalyticsLoader } from "./AnalyticsLoader";

/**
 * Statisticile de vizitare (Umami, pe serverul propriu). Se pune doar pe paginile publice: `/`,
 * `/privacy`, `/terms`, `/login`. Paginile invitaților, ale organizatorilor și ale administratorilor
 * nu o conțin, deci nu încarcă niciun script de măsurare. Fără `UMAMI_WEBSITE_ID` și
 * `UMAMI_INTERNAL_URL` (local, CI, o instalare fără Umami) nu randează nimic.
 */
export async function Analytics() {
  const websiteId = serverEnv.umamiWebsiteId;
  if (websiteId === null || serverEnv.umamiInternalUrl === null) return null;
  const nonce = (await headers()).get("x-nonce") ?? "";
  return <AnalyticsLoader websiteId={websiteId} domain={new URL(serverEnv.appUrl).hostname} nonce={nonce} />;
}
