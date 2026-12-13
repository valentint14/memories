"use client";

import Link from "next/link";
import { useActionState } from "react";
import { acceptLegalDocumentsForm } from "@/lib/actions/organizer";
import type { FormState } from "@/lib/actions/self-service";
import { useFocusFirstError } from "@/lib/focus-first-error";
import { t, type MessageKey } from "@/lib/i18n";
import { ui } from "@/lib/ui";
import { Sheet } from "../ui/Sheet";
import { SheetActions } from "../ui/SheetActions";

/**
 * Ecranul din zona organizatorului pentru un client al cărui eveniment l-a creat administratorul:
 * acceptă termenii și politica (versiunile în vigoare) înainte să vadă evenimentul. Caseta e
 * nebifată implicit și obligatorie; acceptarea se salvează cu versiunea și momentul.
 */
export function AcceptTermsGate({ termsVersion, privacyVersion }: { termsVersion: string; privacyVersion: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(acceptLegalDocumentsForm, { status: "idle" });
  const fieldError = state.status === "error" ? state.fields?.accepted : undefined;
  const generalError = state.status === "error" && state.fields === undefined ? state.error : undefined;
  const formRef = useFocusFirstError<HTMLFormElement>(state.status === "error" ? state : null);

  return (
    <div className="flex flex-col gap-6">
      <Sheet id="terms-gate-title" title={t("organizer.terms.title")}>
        <form ref={formRef} action={action} noValidate className={ui.sheetForm}>
          <input type="hidden" name="termsVersion" value={termsVersion} />
          <input type="hidden" name="privacyVersion" value={privacyVersion} />
          <p className="leading-relaxed">{t("organizer.terms.intro")}</p>
          <div className="flex items-start gap-3">
            <input
              id="gate-accept"
              name="accepted"
              type="checkbox"
              required
              aria-invalid={fieldError !== undefined}
              aria-describedby="gate-accept-error"
              className={`${ui.checkbox} mt-0.5`}
            />
            <label htmlFor="gate-accept" className="leading-snug">
              {t("home.acceptBefore")}
              <Link href="/terms" target="_blank" className={ui.link}>
                {t("home.terms")}
              </Link>
              {t("home.acceptMiddle")}
              <Link href="/privacy" target="_blank" className={ui.link}>
                {t("home.privacy")}
              </Link>
            </label>
          </div>
          {fieldError !== undefined && (
            <p id="gate-accept-error" className={ui.fieldError}>
              {t(fieldError as MessageKey)}
            </p>
          )}
          <SheetActions
            status={
              generalError !== undefined && (
                <p role="alert" className={ui.fieldError}>
                  {t(`errors.${generalError}`)}
                </p>
              )
            }
          >
            <button type="submit" disabled={pending} className={ui.buttonPrimary}>
              {pending ? t("organizer.terms.submitting") : t("organizer.terms.submit")}
            </button>
          </SheetActions>
        </form>
      </Sheet>
    </div>
  );
}
