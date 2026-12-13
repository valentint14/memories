import type { CSSProperties } from "react";
import { confettiPieces, guestCorners, guestMotifSvg, type GuestCardDesign } from "@/lib/card/guest-card";
import { t } from "@/lib/i18n";
import { ui } from "@/lib/ui";
import "@/lib/card/guest-card.css";

const PIECES = confettiPieces();
const STEPS = ["guest.card.step1", "guest.card.step2", "guest.card.step3"] as const;

/**
 * Capul paginii invitaților, ca un cartonaș (006: FR-020–FR-023): data, numele, textul și ilustrația
 * din designul salvat de organizator, pe hârtia aleasă. Fără hook-uri: îl folosesc și pagina
 * invitatului (server), și previzualizarea din editorul cartonașului (`as="div"`, titlul ca paragraf).
 */
export function GuestCard({ card, open, preview = false }: { card: GuestCardDesign; open: boolean; preview?: boolean }) {
  const d = card.design;
  const seniors = d.variant === "varstnici";
  const Title = preview ? "p" : "h1";
  return (
    <div
      data-testid="guest-card"
      data-variant={d.variant}
      className={`gc-card gc-${card.background} flex flex-col items-center rounded-xs border border-rule px-6 pb-6 pt-9 text-center`}
    >
      {guestCorners(d).map((svg, k) => (
        <span key={k} className={`gc-corner gc-corner-${String(k)}`} aria-hidden="true" dangerouslySetInnerHTML={{ __html: svg }} />
      ))}
      {d.variant === "amuzant" && (
        <>
          <div className="gc-confetti" aria-hidden="true">
            {PIECES.map((p, k) => (
              <i
                key={k}
                className={p.accent ? "gc-accent" : undefined}
                style={{ left: `${String(p.left)}%`, animationDelay: `${String(p.delay)}s`, "--fall": `${String(p.fall)}px`, "--turn": `${String(p.turn)}deg` } as CSSProperties}
              />
            ))}
          </div>
          <p className="gc-stamp mb-3 border-2 border-ink px-2.5 py-1 font-mono text-xs tracking-[0.14em]">{t("guest.card.stamp")}</p>
        </>
      )}
      {d.date.trim() !== "" && (
        <p className={`font-mono tracking-[0.14em] text-accent uppercase ${seniors ? "text-base" : "text-xs"}`}>{d.date.trim()}</p>
      )}
      <Title className={`${ui.pageTitle} mt-1.5 break-words`}>{d.name}</Title>
      {seniors ? (
        open && (
          <ol className="mt-6 flex w-full flex-col gap-3 text-left">
            {STEPS.map((key, k) => (
              <li key={key} className="grid grid-cols-[2.5rem_1fr] items-center text-xl leading-snug">
                <span className="flex size-8 items-center justify-center border-2 border-ink font-mono text-lg">{k + 1}</span>
                {t(key)}
              </li>
            ))}
          </ol>
        )
      ) : (
        <>
          {d.text.trim() !== "" && <p className="mt-3 max-w-xs text-lg leading-snug text-balance">{d.text.trim()}</p>}
          <div className="mt-4 w-full" dangerouslySetInnerHTML={{ __html: guestMotifSvg(d) }} />
          {open && <p className="mt-3 max-w-xs text-sm leading-relaxed text-ink-muted">{t("guest.intro")}</p>}
        </>
      )}
    </div>
  );
}
