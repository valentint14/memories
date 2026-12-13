import Link from "next/link";
import { connection } from "next/server";
import type { ReactNode } from "react";
import { ChevronRightIcon } from "@/components/ui/icons";
import { businessDetails } from "@/lib/business";
import { t } from "@/lib/i18n";
import { ui } from "@/lib/ui";

/**
 * Un link din subsol. Pe telefon e un rând pe toată lățimea, cu linie subțire dedesubt și săgeată
 * (ținta de atingere e tot rândul); de la `sm` în sus e un link subliniat pe o linie, ca înainte.
 */
const row =
  "flex min-h-12 items-center justify-between gap-3 border-b border-rule font-medium text-ink hover:text-ink-muted " +
  "sm:inline-flex sm:min-h-11 sm:justify-start sm:gap-0 sm:border-b-0 sm:underline sm:underline-offset-4";

function FooterLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className={row}>
      {children}
      <ChevronRightIcon className="size-4 shrink-0 text-ink-muted sm:hidden" />
    </Link>
  );
}

/**
 * Subsolul tuturor paginilor: documentele legale, contactul și datele prestatorului. Datele vin din
 * variabile de mediu citite la fiecare cerere (nu la build, când secretele serverului lipsesc).
 *
 * Pe telefon: lista de rânduri, apoi datele prestatorului pe etichete (nu un șir lung cu „·”, care
 * se rupe în mijlocul etichetelor). De la `sm` în sus: linkurile pe un rând și datele pe o linie.
 */
export async function SiteFooter() {
  await connection();
  const b = businessDetails();
  const identity = [
    b.name,
    b.taxId === null ? null : `${t("business.taxId")} ${b.taxId}`,
    b.registrationNo === null ? null : `${t("business.registrationNo")} ${b.registrationNo}`,
    b.address,
  ].filter((part): part is string => part !== null);
  // Perechile etichetă–valoare ale versiunii pentru telefon.
  const facts = [
    [t("business.taxId"), b.taxId],
    [t("business.registrationNo"), b.registrationNo],
  ].filter((fact): fact is [string, string] => fact[1] !== null);

  return (
    <footer aria-label={t("footer.label")} className="mt-auto border-t border-rule bg-paper print:hidden">
      <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 pb-8 pt-1 text-sm text-ink-muted sm:gap-3 sm:px-8 sm:py-6">
        <nav aria-label={t("footer.label")} className="flex flex-col sm:flex-row sm:flex-wrap sm:gap-x-6">
          <FooterLink href="/terms">{t("footer.terms")}</FooterLink>
          <FooterLink href="/privacy">{t("footer.privacy")}</FooterLink>
          <FooterLink href="/terms#retragere-si-rambursari">{t("footer.withdrawal")}</FooterLink>
          {b.email !== null && (
            <a href={`mailto:${b.email}`} className={`${row} min-w-0 py-2.5 sm:py-0`}>
              <span className="flex min-w-0 flex-col gap-0.5 sm:inline">
                <span className={`${ui.kicker} text-ink-muted sm:hidden`}>{t("footer.contact")}</span>
                <span className="hidden sm:inline">{t("footer.contact")}: </span>
                <span className="break-all sm:break-normal">{b.email}</span>
              </span>
            </a>
          )}
        </nav>

        {/* Telefon: numele, apoi datele pe etichete. */}
        {identity.length > 0 && (
          <div className="flex flex-col gap-4 sm:hidden">
            {b.name !== null && <p className="font-semibold leading-snug text-ink">{b.name}</p>}
            {facts.length > 0 && (
              <dl className="grid grid-cols-1 gap-x-4 gap-y-4 min-[360px]:grid-cols-2">
                {facts.map(([label, value]) => (
                  <div key={label} className="flex min-w-0 flex-col gap-0.5">
                    <dt className={`${ui.kicker} text-ink-muted`}>{label}</dt>
                    <dd className="break-words text-ink">{value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {b.address !== null && (
              <dl>
                <div className="flex flex-col gap-0.5">
                  <dt className={`${ui.kicker} text-ink-muted`}>{t("business.address")}</dt>
                  <dd className="leading-relaxed text-ink">{b.address}</dd>
                </div>
              </dl>
            )}
          </div>
        )}

        {/* Ecrane late: aceeași linie ca înainte. */}
        {identity.length > 0 && <p className="hidden leading-relaxed sm:block">{identity.join(" · ")}</p>}
      </div>
    </footer>
  );
}
