"use client";

import Link from "next/link";
import { useActionState } from "react";
import { stopRemindersForm, type StopRemindersState } from "@/lib/actions/reminders";
import { t } from "@/lib/i18n";
import { ui } from "@/lib/ui";
import { SheetActions } from "../ui/SheetActions";

/** Butonul de oprire a mementourilor: tokenul din link se folosește doar la apăsare (002: FR-019d). */
export function StopRemindersButton({ token }: { token: string }) {
  const [state, action, pending] = useActionState<StopRemindersState, FormData>(stopRemindersForm, { status: "idle" });

  if (state.status === "stopped") {
    return (
      <div className="flex flex-col gap-4">
        <p role="status" className={ui.notice}>
          {t("reminders.stopped")}
        </p>
        <p className="leading-relaxed text-ink-muted">{t("reminders.deletionNotice")}</p>
      </div>
    );
  }

  if (state.status === "invalid") {
    return (
      <SheetActions
        status={
          <p role="alert" className={ui.alert}>
            {t("reminders.invalid")}
          </p>
        }
      >
        <Link href="/" className={ui.buttonSecondary}>
          {t("reminders.home")}
        </Link>
      </SheetActions>
    );
  }

  return (
    <form action={action} className={ui.sheetForm}>
      <input type="hidden" name="token" value={token} />
      <SheetActions
        status={
          state.status === "error" ? (
            <p role="alert" className={ui.alert}>
              {t("reminders.error")}
            </p>
          ) : undefined
        }
      >
        <button type="submit" disabled={pending} className={ui.buttonPrimary}>
          {t("reminders.submit")}
        </button>
      </SheetActions>
    </form>
  );
}
