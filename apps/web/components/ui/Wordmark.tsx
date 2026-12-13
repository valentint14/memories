import Link from "next/link";
import { ui } from "@/lib/ui";
import { Logomark } from "./Logomark";

/**
 * Taie textul la înălțimea majusculelor și la linia de bază, ca centrarea pe verticală (în bara
 * de navigare) să se facă după litere, nu după spațiul gol al rândului.
 */
export const capTrim = "[text-box:trim-both_cap_alphabetic]";

/**
 * Marca: semnul și numele produsului, cules în Newsreader; pe pagina invitatului nu e link. `trim` îl centrează
 * optic într-un rând flex (bara de sus), aliniat cu butoanele de lângă el.
 */
export function Wordmark({
  href = "/",
  className = "text-2xl",
  trim = false,
  kicker,
}: {
  href?: string | null;
  className?: string;
  trim?: boolean;
  /** Eticheta zonei (ex. „Administrare”), pe aceeași linie de bază cu numele. */
  kicker?: string | undefined;
}) {
  const name = (
    <span className={`font-serif tracking-tight ${trim ? `block leading-none ${capTrim}` : ""} ${className}`}>Memories</span>
  );
  // Rând flex (nu inline-flex) în bară: altfel linia de text a părintelui adaugă spațiu sub el și semnul pare ridicat.
  const text = (
    <span className={`${trim ? "flex" : "inline-flex"} items-center gap-2.5`}>
      <Logomark />
      {kicker === undefined ? (
        name
      ) : (
        <span className="flex items-baseline gap-3">
          {name}
          <span className={`${ui.kicker} ${trim ? `${capTrim} block` : ""} text-accent`}>{kicker}</span>
        </span>
      )}
    </span>
  );
  if (href === null) return text;
  return (
    <Link href={href} className={`no-underline ${trim ? "block" : ""}`}>
      {text}
    </Link>
  );
}
