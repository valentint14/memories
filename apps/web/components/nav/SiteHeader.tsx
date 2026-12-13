import { t, type MessageKey } from "@/lib/i18n";
import { serverSupabase } from "@/lib/supabase/server";
import { ui } from "@/lib/ui";
import { Wordmark } from "../ui/Wordmark";
import { ADMIN_HOME } from "./links";
import { countPrintOrdersToPrint } from "@/lib/admin/print-orders";
import { AccountMenu, MobileMenu, NavLinks, NavTabs, PublicAction, SignOutButton, type NavLink } from "./SiteNav";

/** Unde se află utilizatorul: fiecare zonă are linkurile ei. Pagina invitatului nu are bară. */
export type NavContext = "public" | "organizer" | "admin";

const LINKS: Record<Exclude<NavContext, "public">, { href: string; key: MessageKey }[]> = {
  organizer: [
    { href: "/events", key: "organizer.myEvents" },
    { href: "/events/new", key: "organizer.newEvent" },
  ],
  admin: [
    { href: "/admin/events", key: "admin.events" },
    { href: "/admin/retention", key: "admin.retention" },
    { href: "/admin/package", key: "admin.package.nav" },
    { href: "/admin/discounts", key: "admin.discounts.nav" },
    { href: "/admin/print-orders", key: "admin.print.nav" },
  ],
};

/**
 * Bara de navigare a aplicației, lipită sus. Pe ecrane late: numele produsului, linkurile zonei și
 * contul; în administrare, pe două benzi (marca și „Cont” sus, filele paginilor dedesubt), ca
 * paginile să aibă loc. Pe telefon, linkurile și contul stau în „Meniu”.
 *
 * `email` vine de la layout-urile care au citit deja utilizatorul; lipsa lui înseamnă că bara îl
 * citește singură (paginile publice).
 */
export async function SiteHeader({
  context,
  email,
  isAdmin,
}: {
  context: NavContext;
  email?: string | null;
  /** Layout-urile care știu deja dacă utilizatorul e administrator îl trimit; altfel bara întreabă singură. */
  isAdmin?: boolean;
}) {
  let current = email;
  if (current === undefined) {
    const { data } = await (await serverSupabase()).auth.getUser();
    current = data.user?.email ?? null;
  }
  // Administratorul ajunge din orice zonă la panou. „Platform admin” (nu și aal2): după autentificare, panoul îl duce la al doilea factor.
  let showAdminLink = false;
  if (context !== "admin" && current !== null) {
    showAdminLink = isAdmin ?? (await (await serverSupabase()).rpc("is_platform_admin_user")).data === true;
  }

  const inner = "mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4 sm:px-8";

  if (context === "public") {
    return (
      <header className="sticky top-0 z-40 border-b border-rule bg-paper">
        <div className={inner}>
          <Wordmark trim />
          <PublicAction signedIn={current !== null} adminLabel={showAdminLink ? t("nav.adminPanel") : null} />
        </div>
      </header>
    );
  }

  const links: NavLink[] = LINKS[context].map((l) => ({ href: l.href, label: t(l.key) }));
  if (showAdminLink) links.push({ href: ADMIN_HOME, label: t("nav.adminPanel") });
  const label = t(context === "admin" ? "admin.nav" : "organizer.nav");
  const home = links[0]?.href ?? "/";
  const kicker = context === "admin" ? t("admin.title") : undefined;

  if (context === "admin") {
    const toPrint = await countPrintOrdersToPrint();
    const print = links.find((l) => l.href === "/admin/print-orders");
    if (print && toPrint !== null && toPrint > 0) print.count = { value: toPrint, label: t("admin.print.navCount", { count: toPrint }) };
    return (
      <header className="sticky top-0 z-40 border-b border-rule bg-paper">
        <div className={inner}>
          <Wordmark href={home} trim kicker={kicker} />
          <div className="hidden md:block">
            <AccountMenu email={current} />
          </div>
          <MobileMenu links={links} label={label} email={current} wordmarkHref={home} kicker={kicker} compact />
        </div>
        <div className="hidden border-t border-rule bg-paper-raised md:block">
          <div className="mx-auto max-w-6xl px-4 sm:px-8">
            <NavTabs links={links} label={label} />
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-paper">
      <div className={inner}>
        <div className="flex min-w-0 items-center gap-10">
          <Wordmark href={home} trim kicker={kicker} />
          <NavLinks links={links} label={label} />
        </div>

        <div className="hidden min-w-0 items-center gap-5 md:flex">
          {/* Pe tabletă emailul nu încape lângă linkuri; apare de la 1024 px (și mereu în meniul de pe telefon). */}
          {current !== null && <span className="hidden max-w-56 truncate text-sm text-ink-muted lg:inline">{current}</span>}
          <SignOutButton className={ui.buttonSecondaryCompact} />
        </div>
        <MobileMenu links={links} label={label} email={current} wordmarkHref={home} kicker={kicker} />
      </div>
    </header>
  );
}
