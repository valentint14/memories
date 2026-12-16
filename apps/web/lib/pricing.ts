import "server-only";
import * as Sentry from "@sentry/nextjs";
import { serverSupabase } from "./supabase/server";

export interface PublicPricingOption {
  months: number;
  /** Prețul total al pachetului cu această opțiune de păstrare (ca la activare). */
  amountMinor: number;
}

export interface PublicPricing {
  /** Opțiunile active, de la cea mai scurtă la cea mai lungă. */
  options: PublicPricingOption[];
  maxFilesPerGuest: number;
  maxPhotoBytes: number;
  maxVideoBytes: number;
}

/**
 * Prețurile pentru vizitatori (secțiunea „Prețul” de pe pagina principală), din aceleași setări ca
 * activarea (`/admin/package`, `/admin/retention`). `null` dacă nu e nicio opțiune activă: atunci
 * secțiunea nu apare, în loc să arate un preț gol.
 *
 * Prețurile sunt un plus pentru vizitator, nu condiția paginii: dacă funcția lipsește (migrarea
 * nu e aplicată încă pe server) sau baza nu răspunde, eroarea ajunge în Sentry, iar pagina
 * principală se afișează fără secțiunea de prețuri în loc să cadă.
 */
export async function publicPricing(): Promise<PublicPricing | null> {
  const result = await (await serverSupabase()).rpc("public_pricing").then(
    (r) => r,
    (error: unknown) => {
      Sentry.captureException(error);
      return null;
    },
  );
  if (!result) return null;
  const { data, error } = result;
  if (error) {
    Sentry.captureException(new Error(`public_pricing: ${error.code} ${error.message}`));
    return null;
  }
  const first = data[0];
  if (!first) return null;
  return {
    options: data.map((o) => ({ months: o.months, amountMinor: o.amount_minor })),
    maxFilesPerGuest: first.max_files_per_guest,
    maxPhotoBytes: first.max_photo_bytes,
    maxVideoBytes: first.max_video_bytes,
  };
}
