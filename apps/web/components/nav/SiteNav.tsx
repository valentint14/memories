"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button, Dialog, DialogTrigger, Modal, ModalOverlay, Popover } from "react-aria-components";
import { signOut } from "@/lib/actions/auth";
import { t } from "@/lib/i18n";
import { ui } from "@/lib/ui";
import { ChevronDownIcon, CloseIcon, MenuIcon } from "../ui/icons";
import { Wordmark } from "../ui/Wordmark";
import { ADMIN_HOME } from "./links";

export interface NavLink {
  href: string;
  label: string;
  /** Un număr lângă link (ex. comenzile de tipărit) și textul lui pentru cititoarele de ecran. */
  count?: { value: number; label: string } | undefined;
}

/** Numărul de lângă un link: vizibil în teracotă, citit ca text întreg. */
function LinkCount({ count }: { count: NavLink["count"] }) {
  if (count === undefined || count.value === 0) return null;
  return (
    <>
      <span aria-hidden="true" className={`${ui.data} text-xs text-accent`}>
        {count.value}
      </span>
      <span className="sr-only">{`, ${count.label}`}</span>
    </>
  );
}

/** Linkul paginii curente: cel mai lung href care se potrivește („/events/new” bate „/events”). */
function activeHref(links: NavLink[], pathname: string): string | null {
  const matches = links.filter((l) => pathname === l.href || pathname.startsWith(`${l.href}/`));
  return matches.sort((a, b) => b.href.length - a.href.length)[0]?.href ?? null;
}

/** Linkurile din bară, pe ecrane late: pagina curentă în cerneală, subliniată în teracotă. */
export function NavLinks({ links, label }: { links: NavLink[]; label: string }) {
  const active = activeHref(links, usePathname());
  return (
    <nav aria-label={label} className="hidden items-center gap-7 md:flex">
      {links.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          aria-current={l.href === active ? "page" : undefined}
          className={`inline-flex min-h-11 items-center text-sm font-medium underline-offset-[10px] ${
            l.href === active ? "text-ink underline decoration-accent decoration-2" : "text-ink-muted no-underline hover:text-ink"
          }`}
        >
          {l.label}
        </Link>
      ))}
    </nav>
  );
}

/**
 * A doua bandă a barei din administrare, pe ecrane late: o filă pentru fiecare pagină, cea curentă
 * în cerneală, cu linie teracotă dedesubt. Pe ecrane înguste banda se derulează orizontal.
 */
export function NavTabs({ links, label }: { links: NavLink[]; label: string }) {
  const active = activeHref(links, usePathname());
  return (
    <nav aria-label={label} className="flex gap-8 overflow-x-auto">
      {links.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          aria-current={l.href === active ? "page" : undefined}
          className={`inline-flex min-h-11 shrink-0 items-center gap-1.5 border-b-2 pt-0.5 text-sm font-medium whitespace-nowrap no-underline ${
            l.href === active ? "border-accent text-ink" : "border-transparent text-ink-muted hover:text-ink"
          }`}
        >
          {l.label}
          <LinkCount count={l.count} />
        </Link>
      ))}
    </nav>
  );
}

/** Meniul „Cont” din bara de sus, pe ecrane late: emailul și „Ieși din cont”. */
export function AccountMenu({ email }: { email: string | null }) {
  return (
    <DialogTrigger>
      <Button className={`${ui.buttonSecondaryCompact} px-3.5`}>
        {t("nav.account")}
        <ChevronDownIcon className="size-3.5" />
      </Button>
      <Popover placement="bottom end" offset={8} className="w-72 rounded-xs border border-ink bg-paper-raised shadow-dialog">
        <Dialog aria-label={t("nav.account")} className="flex flex-col outline-none">
          {email !== null && <p className="border-b border-rule px-4 py-3 text-sm break-all text-ink-muted">{email}</p>}
          <div className="p-3">
            <SignOutButton className={`${ui.buttonSecondaryCompact} w-full`} />
          </div>
        </Dialog>
      </Popover>
    </DialogTrigger>
  );
}

/** „Ieși din cont”: formular simplu către acțiunea de server. */
export function SignOutButton({ className }: { className: string }) {
  return (
    <form action={signOut}>
      <button type="submit" className={className}>
        {t("nav.signOut")}
      </button>
    </form>
  );
}

/** Acțiunea din dreapta pe paginile publice; pe paginile de autentificare nu apare nimic. */
export function PublicAction({ signedIn, adminLabel }: { signedIn: boolean; adminLabel: string | null }) {
  const pathname = usePathname();
  if (pathname.startsWith("/login") || pathname.startsWith("/auth")) return null;
  // „Prețuri” duce la secțiunea de pe pagina principală (`PricingSection`), de pe orice pagină publică.
  // Autentificat, pe telefon, antetul ar avea prea multe linkuri: acolo „Prețuri” apare doar de la `sm`.
  return (
    <div className="flex items-center gap-5 text-sm">
      <Link href="/#pret" data-umami-event="link-preturi" className={signedIn ? `${ui.link} hidden sm:inline` : ui.link}>
        {t("home.pricing.nav")}
      </Link>
      {signedIn ? (
        <>
          {adminLabel !== null && (
            <Link href={ADMIN_HOME} className={ui.link}>
              {adminLabel}
            </Link>
          )}
          <Link href="/events" className={ui.link}>
            {t("organizer.myEvents")}
          </Link>
        </>
      ) : (
        <p className="text-ink-muted">
          <span className="hidden sm:inline">{t("home.haveAccount")} </span>
          <Link href="/login" className={ui.link}>
            {t("home.login")}
          </Link>
        </p>
      )}
    </div>
  );
}

/**
 * Meniul de pe telefon: o foaie care coboară de sus, cu linkurile numerotate ca pașii de pe pagina
 * principală, și contul dedesubt. `compact` (administrarea, cu mai multe pagini): rânduri joase și
 * contul pe un singur rând, ca meniul să nu acopere tot ecranul.
 */
export function MobileMenu({
  links,
  label,
  email,
  wordmarkHref,
  kicker,
  compact = false,
}: {
  links: NavLink[];
  label: string;
  email: string | null;
  wordmarkHref: string;
  kicker?: string | undefined;
  compact?: boolean;
}) {
  const active = activeHref(links, usePathname());
  return (
    <DialogTrigger>
      <Button className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xs border border-ink px-3 text-sm font-medium text-ink md:hidden">
        <MenuIcon className="size-4" />
        {t("nav.menu")}
      </Button>
      <ModalOverlay isDismissable className="fixed inset-0 z-50 bg-ink/40">
        <Modal className="absolute inset-x-0 top-0 max-h-dvh overflow-y-auto border-b border-ink bg-paper">
          <Dialog aria-label={label} className="outline-none">
            {({ close }) => (
              <div className={`flex flex-col px-4 ${compact ? "pb-4" : "pb-6"}`}>
                <div className="flex h-16 items-center justify-between gap-4">
                  <Wordmark href={wordmarkHref} trim kicker={kicker} />
                  <Button
                    onPress={close}
                    aria-label={t("nav.closeMenu")}
                    className="inline-flex size-11 cursor-pointer items-center justify-center rounded-xs border border-ink text-ink"
                  >
                    <CloseIcon />
                  </Button>
                </div>

                <nav aria-label={label}>
                  <ol className="flex flex-col border-t border-ink">
                    {links.map((l, i) => (
                      <li key={l.href} className="border-b border-rule">
                        <Link
                          href={l.href}
                          onClick={close}
                          aria-current={l.href === active ? "page" : undefined}
                          className={`flex items-baseline no-underline ${compact ? "min-h-12 gap-4 py-3" : "min-h-16 gap-5 py-4"}`}
                        >
                          <span className={`${ui.data} ${compact ? "text-xs" : "text-sm"} ${l.href === active ? "text-accent" : "text-ink-muted"}`}>
                            {String(i + 1).padStart(2, "0")}
                          </span>
                          <span className={`font-serif leading-tight ${compact ? "text-xl" : "text-3xl"} ${l.href === active ? "text-ink" : "text-ink-muted"}`}>
                            {l.label}
                          </span>
                          <LinkCount count={l.count} />
                        </Link>
                      </li>
                    ))}
                  </ol>
                </nav>

                {email !== null && compact && (
                  <div className="mt-4 flex items-center justify-between gap-3">
                    <p className="min-w-0 truncate text-sm text-ink-muted">{email}</p>
                    <SignOutButton className={`${ui.buttonSecondaryCompact} shrink-0`} />
                  </div>
                )}
                {email !== null && !compact && (
                  <div className="mt-8 flex flex-col gap-3">
                    <p className={`${ui.kicker} text-ink-muted`}>{t("nav.account")}</p>
                    <p className="text-sm break-all">{email}</p>
                    <SignOutButton className={`${ui.buttonSecondary} w-full`} />
                  </div>
                )}
              </div>
            )}
          </Dialog>
        </Modal>
      </ModalOverlay>
    </DialogTrigger>
  );
}
