"use server";

import { adminSupabase } from "../supabase/admin";
import { isReminderToken } from "../validation/reminders";

export type StopRemindersState = { status: "idle" | "stopped" | "invalid" | "error" };

/**
 * Oprirea mementourilor de activare din linkul din email (002: FR-019d). Ca la confirmare, doar
 * apăsarea butonului oprește mementourile: scanerele de email care deschid linkul văd doar pagina.
 */
export async function stopRemindersForm(_prev: StopRemindersState, formData: FormData): Promise<StopRemindersState> {
  const token = formData.get("token");
  if (!isReminderToken(token)) return { status: "invalid" };
  const { data, error } = await adminSupabase().rpc("stop_activation_reminders", { p_token: token });
  if (error) return { status: "error" };
  return { status: data ? "stopped" : "invalid" };
}
