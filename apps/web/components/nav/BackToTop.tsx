"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { t } from "@/lib/i18n";
import { ChevronUpIcon } from "../ui/icons";

/** Cât de mult trebuie derulată pagina ca butonul să apară; paginile aplicației sunt scurte, un ecran întreg ar fi prea mult. */
const SHOW_AFTER_PX = 300;

/**
 * Butonul „Sus”: apare după ce pagina a fost derulată puțin și o duce înapoi la început.
 * Pagina invitatului (`/e/…`) nu îl are: acolo stă fixată jos banda cu acțiunea de încărcare.
 */
export function BackToTop() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const update = () => {
      setVisible(window.scrollY > SHOW_AFTER_PX);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [pathname]);

  if (!visible || pathname.startsWith("/e/")) return null;

  return (
    <button
      type="button"
      aria-label={t("nav.backToTop")}
      onClick={() => {
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
      }}
      className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-30 inline-flex size-12 cursor-pointer items-center justify-center rounded-xs border border-ink bg-paper text-ink hover:bg-ink hover:text-paper-raised sm:right-8"
    >
      <ChevronUpIcon />
    </button>
  );
}
