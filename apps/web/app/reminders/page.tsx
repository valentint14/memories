import type { Metadata } from "next";
import Link from "next/link";
import { StopRemindersButton } from "@/components/reminders/StopRemindersButton";
import { AuthPage, authIntro } from "@/components/ui/AuthPage";
import { Sheet } from "@/components/ui/Sheet";
import { SheetActions } from "@/components/ui/SheetActions";
import { t } from "@/lib/i18n";
import { adminSupabase } from "@/lib/supabase/admin";
import { ui } from "@/lib/ui";
import { isReminderToken } from "@/lib/validation/reminders";

export const metadata: Metadata = { title: "Mementouri" };

/**
 * Pagina deschisă din linkul „oprește mementourile” (002: FR-019d). Deschiderea nu oprește nimic:
 * unele programe de email deschid singure linkurile; oprirea cere apăsarea butonului.
 */
export default async function RemindersPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  const preview = isReminderToken(token)
    ? (await adminSupabase().rpc("activation_reminders_preview", { p_token: token })).data?.[0]
    : undefined;

  return (
    <AuthPage title={t("reminders.title")} intro={<p className={authIntro}>{t("reminders.intro")}</p>}>
      {preview === undefined || !isReminderToken(token) ? (
        <Sheet id="reminders-invalid-title" title={t("reminders.sheet.invalid")} danger>
          <p role="alert" className="leading-relaxed">
            {t("reminders.invalid")}
          </p>
          <SheetActions>
            <Link href="/" className={ui.buttonSecondary}>
              {t("reminders.home")}
            </Link>
          </SheetActions>
        </Sheet>
      ) : (
        <Sheet id="reminders-event-title" title={t("reminders.sheet.event")}>
          <p className="font-serif text-2xl leading-tight">{preview.event_name}</p>
          {preview.stopped ? (
            <div className="flex flex-col gap-4">
              <p role="status" className={ui.notice}>
                {t("reminders.stopped")}
              </p>
              <p className="leading-relaxed text-ink-muted">{t("reminders.deletionNotice")}</p>
            </div>
          ) : (
            <StopRemindersButton token={token} />
          )}
        </Sheet>
      )}
    </AuthPage>
  );
}
