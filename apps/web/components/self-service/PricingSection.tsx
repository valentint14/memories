import { ViewTracker } from "@/components/analytics/ViewTracker";
import { formatBytes, formatLei, t, tp, type MessageKey } from "@/lib/i18n";
import type { PublicPricing } from "@/lib/pricing";
import { ui } from "@/lib/ui";

/** Ancora secțiunii: linkul „Prețuri” din antet și linkurile din postări (`/#pret`). */
export const PRICING_ANCHOR = "pret";

const INCLUDED: MessageKey[] = ["home.pricing.gallery", "home.pricing.originals", "home.pricing.card", "home.pricing.extend"];

/**
 * Secțiunea „Prețul” de pe pagina principală: opțiunile de păstrare cu prețul total, ce include
 * pachetul la orice opțiune și faptul că plata vine abia la activare. Cifrele vin din setările
 * administratorului (`lib/pricing.ts`), deci sunt mereu cele de la plată.
 */
export function PricingSection({ pricing, formAnchor }: { pricing: PublicPricing; formAnchor: string }) {
  const included = [
    t("home.pricing.files", {
      files: tp("plural.files", pricing.maxFilesPerGuest),
      photo: formatBytes(pricing.maxPhotoBytes),
      video: formatBytes(pricing.maxVideoBytes),
    }),
    ...INCLUDED.map((key) => t(key)),
  ];

  return (
    <section id={PRICING_ANCHOR} aria-labelledby="pret-title" className="flex scroll-mt-20 flex-col gap-6">
      <ViewTracker targetId={PRICING_ANCHOR} event="preturi-vazute" />
      <div className="flex flex-col gap-3">
        <p className={`${ui.kicker} text-accent`}>{t("home.pricing.kicker")}</p>
        <h2 id="pret-title" className="font-serif text-3xl leading-tight text-balance sm:text-4xl">
          {t("home.pricing.title")}
        </h2>
        <p className="max-w-2xl text-lg leading-relaxed">{t("home.pricing.intro")}</p>
      </div>

      <div className={ui.sheet}>
        {/* Opțiunile: pe ecrane late, coloane egale despărțite de o linie; pe telefon, rânduri compacte,
            cu prețul în dreapta. */}
        <ul aria-label={t("home.pricing.options")} className="grid grid-cols-1 sm:auto-cols-fr sm:grid-flow-col">
          {pricing.options.map((o) => (
            <li
              key={o.months}
              className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 border-b border-rule p-4 last:border-b-0 sm:flex sm:flex-col sm:items-start sm:gap-2 sm:border-b-0 sm:border-l sm:p-5 sm:first:border-l-0"
            >
              <span className={`${ui.kicker} text-ink-muted`}>{tp("plural.months", o.months)}</span>
              <span className={`${ui.data} row-span-2 text-3xl leading-none sm:text-4xl`}>{formatLei(o.amountMinor)}</span>
              <span className={ui.hint}>{t("home.pricing.optionNote", { months: tp("plural.months", o.months) })}</span>
            </li>
          ))}
        </ul>

        <div className="flex flex-col gap-3 border-t border-rule p-5">
          <h3 className={`${ui.kicker} text-ink-muted`}>{t("home.pricing.includedTitle")}</h3>
          <ul className="grid gap-x-8 gap-y-3 md:grid-cols-2">
            {included.map((text) => (
              <li key={text} className="flex gap-3 leading-relaxed">
                <span aria-hidden="true" className="text-ink-muted">
                  —
                </span>
                <span>{text}</span>
              </li>
            ))}
          </ul>
          <p className={ui.hint}>{t("home.pricing.print")}</p>
        </div>

        <div className="flex flex-col gap-4 border-t border-rule p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="leading-relaxed">{t("home.pricing.free")}</p>
          <a
            href={`#${formAnchor}`}
            data-umami-event="cta-creeaza"
            data-umami-event-loc="preturi"
            className={`${ui.buttonSecondary} shrink-0`}
          >
            {t("home.pricing.create")}
          </a>
        </div>
      </div>
    </section>
  );
}

/** Rândul de sub formularul de creare: plata vine la activare, de la cel mai mic preț. */
export function PricingHint({ pricing }: { pricing: PublicPricing }) {
  const from = Math.min(...pricing.options.map((o) => o.amountMinor));
  return (
    <p className={ui.hint}>
      {t("home.pricing.fromHint", { price: formatLei(from) })}{" "}
      <a href={`#${PRICING_ANCHOR}`} className={ui.link}>
        {t("home.pricing.see")}
      </a>
    </p>
  );
}
