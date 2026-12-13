import "server-only";
import { defaultGuestDesign, type GuestCardDesign } from "../card/guest-card";
import { formatDate } from "../i18n";
import { cardDesignSchema } from "../validation/card";
import { adminSupabase } from "../supabase/admin";
import { EVENT_TOKEN } from "./token";

export type GuestEventState = "open" | "not_started" | "ended" | "not_found" | "not_activated" | "suspended";

export interface GuestEvent {
  state: GuestEventState;
  eventId: string | null;
  name: string | null;
  eventDate: string | null;
  uploadStartsAt: string | null;
  uploadEndsAt: string | null;
  purgeAt: string | null;
  maxPhotoBytes: number;
  maxVideoBytes: number;
  maxFilesPerGuest: number;
}

/** Starea paginii de upload pentru un token public (FR-020); tokenurile invalide → not_found. */
export async function resolveGuestEvent(token: string): Promise<GuestEvent> {
  const notFound: GuestEvent = {
    state: "not_found",
    eventId: null,
    name: null,
    eventDate: null,
    uploadStartsAt: null,
    uploadEndsAt: null,
    purgeAt: null,
    maxPhotoBytes: 0,
    maxVideoBytes: 0,
    maxFilesPerGuest: 0,
  };
  if (!EVENT_TOKEN.test(token)) return notFound;
  const supabase = adminSupabase();
  const { data, error } = await supabase.rpc("resolve_event_for_guest", { p_token: token });
  const resolved = data?.[0];
  if (error || !resolved || resolved.state === "not_found") return notFound;
  const { data: limits } = await supabase
    .from("events")
    .select("event_date, upload_ends_at, purge_at, max_photo_bytes, max_video_bytes, max_files_per_guest")
    .eq("id", resolved.event_id)
    .single();
  return {
    state: resolved.state as GuestEventState,
    eventId: resolved.event_id,
    name: resolved.name,
    eventDate: limits?.event_date ?? null,
    uploadStartsAt: resolved.upload_starts_at,
    uploadEndsAt: limits?.upload_ends_at ?? null,
    purgeAt: limits?.purge_at ?? null,
    maxPhotoBytes: limits?.max_photo_bytes ?? 0,
    maxVideoBytes: limits?.max_video_bytes ?? 0,
    maxFilesPerGuest: limits?.max_files_per_guest ?? 0,
  };
}

/**
 * Numele salvat al sesiunii din cookie, pentru precompletarea câmpului după reîncărcare: altfel
 * un fișier încărcat cu câmpul gol ar șterge numele de pe fișierele sesiunii.
 */
export async function guestSessionName(eventId: string, sessionId: string | undefined): Promise<string> {
  if (sessionId === undefined || !/^[0-9a-f-]{36}$/i.test(sessionId)) return "";
  const { data } = await adminSupabase()
    .from("guest_sessions")
    .select("display_name")
    .eq("id", sessionId)
    .eq("event_id", eventId)
    .maybeSingle();
  return data?.display_name ?? "";
}

/**
 * Designul cartonașului salvat pentru pagina invitaților (006: FR-020); fără design salvat, varianta
 * Clasic cu numele și data evenimentului.
 */
export async function guestCardDesign(eventId: string | null, name: string, eventDate: string | null): Promise<GuestCardDesign> {
  const fallback = defaultGuestDesign(name, eventDate === null ? "" : formatDate(eventDate));
  if (eventId === null) return fallback;
  const { data } = await adminSupabase().from("event_card_designs").select("design, background").eq("event_id", eventId).maybeSingle();
  const parsed = cardDesignSchema.safeParse(data?.design);
  if (!data || !parsed.success) return fallback;
  return { design: parsed.data, background: data.background === "crem" ? "crem" : "alb" };
}
