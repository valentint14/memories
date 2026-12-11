"use client";

import { useActionState, useState } from "react";
import { applyDiscountForm, startPaymentForm, type DiscountState } from "@/lib/actions/payments";
import type { FormState } from "@/lib/actions/self-service";
import { formatDate, formatMoney, t, tp } from "@/lib/i18n";
import type { ActivationOption } from "@/lib/organizer/activation";
import { ui } from "@/lib/ui";
import { SheetActions } from "../ui/SheetActions";
import { WithdrawalWaiver } from "../ui/WithdrawalWaiver";
import { CheckIcon, CloseIcon } from "../ui/icons";

/** Spațiul fix dintre sumă și monedă devine unul obișnuit: pe ecranele înguste, „RON” trece pe rândul următor. */
function breakable(money: string): string {
  return money.replace(/\u00a0/g, " ");
}

/**
 * Alegerea perioadei de păstrare și plata activării (003: FR-001, FR-002), cu un cod de reducere
 * opțional (005: FR-007). Formular nativ: fără JavaScript, „Aplică” trimite formularul la
 * `applyDiscountForm`, iar plata ia suma opțiunii alese din câmpul ascuns `amount_{id}` (redusă,
 * dacă e aplicat un cod) și redirecționează spre Stripe Checkout (CSP `form-action`, research R10).
 */
export function PayActivationForm({ eventId, options }: { eventId: string; options: ActivationOption[] }) {
  const [state, action, pending] = useActionState<FormState, FormData>(startPaymentForm, { status: "idle" });
  const [discount, applyAction, applying] = useActionState<DiscountState, FormData>(applyDiscountForm, { status: "idle" });
  const applied = discount.status === "applied" ? discount : null;
  const shown = applied?.options ?? options;
  const preselected = shown.find((o) => o.included)?.id ?? shown[0]?.id;
  const discountMinor = shown.find((o) => o.id === preselected)?.discountMinor ?? 0;
  // Codul schimbat după „Aplică” readuce butonul la neutru, până la următoarea aplicare.
  const [editedFor, setEditedFor] = useState<DiscountState | null>(null);
  const tone = editedFor === discount ? "idle" : discount.status;

  return (
    <form action={action} className={ui.sheetForm}>
      <input type="hidden" name="eventId" value={eventId} />
      <input type="hidden" name="purpose" value="activation" />
      {/* Selectorul de perioade și, sub el, data opțiunii alese. Fără JavaScript: fiecare perioadă
          și caseta ei stau într-un grup `contents`, iar caseta apare doar când radioul din grup e
          bifat (`group-has-checked`); `order-1` o duce sub toate perioadele, pe un rând întreg. */}
      <fieldset className="flex flex-wrap pt-px pl-px">
        <legend className={`${ui.label} mb-3 w-full border-b border-ink pb-2`}>{t("activation.chooseRetention")}</legend>
        {shown.map((o) => (
          <div key={o.id} className="group contents">
            <label className="-mt-px -ml-px flex min-h-18 min-w-20 flex-1 cursor-pointer flex-col items-center justify-center border border-ink px-1 py-2 text-center has-checked:bg-ink has-checked:text-paper has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink">
              <input
                type="radio"
                name="optionId"
                value={o.id}
                defaultChecked={o.id === preselected}
                required
                aria-describedby={`option-${o.id}-until`}
                className="sr-only"
              />
              <input type="hidden" name={`amount_${o.id}`} value={o.amountMinor} />
              <span className="font-medium">
                {tp("plural.months", o.months)}
                {o.included && <span className="sr-only"> {t("activation.optionIncluded")}</span>}
              </span>
              <span className={`${ui.data} text-sm`}>{breakable(formatMoney(o.amountMinor))}</span>
              {o.discountMinor > 0 && (
                <>
                  <span className="sr-only">({t("activation.discount.fullPrice")}</span>
                  <s className={`${ui.data} text-xs opacity-75`}>{breakable(formatMoney(o.fullAmountMinor))}</s>
                  <span className="sr-only">)</span>
                </>
              )}
            </label>
            <div
              id={`option-${o.id}-until`}
              className="order-1 mt-3 hidden w-full rounded-xs border border-rule bg-paper px-4 py-3 group-has-checked:block"
            >
              <p className={ui.hint}>{t("activation.optionUntil")}</p>
              <p className="font-serif text-2xl leading-tight">{formatDate(o.uploadLastDay)}</p>
              {o.included && <p className={`${ui.hint} mt-1`}>{t("activation.optionIncludedNote")}</p>}
            </div>
          </div>
        ))}
      </fieldset>

      {/* Codul de reducere: câmpul și „Aplică”. Rezultatul îl arată doar butonul: verde („Aplicat”,
          cu bifă) sau roșu (cu „×”); motivul refuzului și reducerea se anunță cititoarelor de ecran.
          Câmpul golit și „Aplică” elimină codul. */}
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`discount-${eventId}`} className={ui.label}>
          {t("activation.discount.label")}
        </label>
        <div className="flex gap-2">
          <input
            id={`discount-${eventId}`}
            name="discountCode"
            defaultValue={applied?.code ?? (discount.status === "error" ? discount.code : "")}
            key={applied?.code ?? "none"}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            onChange={() => {
              setEditedFor(discount);
            }}
            aria-invalid={tone === "error"}
            aria-describedby={`discount-${eventId}-status`}
            // `w-0`: fără lățimea implicită a câmpului (~20 de caractere), care ar lărgi coloana pe telefon.
            className={`${ui.input} ${ui.data} w-0 min-w-0 flex-1 uppercase`}
          />
          <button
            type="submit"
            formAction={applyAction}
            formNoValidate
            disabled={applying}
            // Lățime fixă: câmpul nu se mută când textul devine „Aplicat”.
            className={`${tone === "applied" ? ui.buttonSuccess : tone === "error" ? ui.buttonDanger : ui.buttonSecondary} min-w-32`}
          >
            {tone === "applied" && <CheckIcon />}
            {tone === "error" && <CloseIcon className="size-4" />}
            {t(tone === "applied" ? "activation.discount.appliedShort" : "activation.discount.apply")}
          </button>
        </div>
        <div id={`discount-${eventId}-status`} className="sr-only">
          {discount.status === "error" && <p role="alert">{t(`errors.${discount.error}`)}</p>}
          {applied !== null && <p role="status">{t("activation.discount.applied", { code: applied.code, amount: formatMoney(discountMinor) })}</p>}
        </div>
      </div>

      <WithdrawalWaiver id={`waiver-${eventId}`} label="payment.withdrawalWaiver" />

      <SheetActions
        status={
          state.status === "error" && (
            <p role="alert" className={ui.fieldError}>
              {t(`errors.${state.error}`)}
            </p>
          )
        }
      >
        <button type="submit" disabled={pending || shown.length === 0} className={ui.buttonPrimary}>
          {pending ? t("activation.paying") : t("activation.pay")}
        </button>
      </SheetActions>
    </form>
  );
}
