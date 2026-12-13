"use client";

import { t, tp } from "@/lib/i18n";
import { CheckIcon } from "../ui/icons";

const HEART = '<svg viewBox="0 0 16 16"><path d="M8 14 C3 10 1 7.5 1 5 a3.5 3.5 0 0 1 7-1 a3.5 3.5 0 0 1 7 1 c0 2.5-2 5-7 9z"/></svg>';
const HEARTS = [
  { left: 12, delay: 0, accent: true },
  { left: 30, delay: 0.25, accent: false },
  { left: 52, delay: 0.1, accent: true },
  { left: 70, delay: 0.4, accent: false },
  { left: 86, delay: 0.2, accent: true },
];

/**
 * Confirmarea finală: câte fișiere s-au încărcat și câte nu (FR-015), cu mulțumirea pe numele
 * invitatului și câteva inimi care se ridică o dată (006/FR-023).
 */
export function UploadSummary({ done, failed, name = "" }: { done: number; failed: number; name?: string }) {
  return (
    <div role="status" className="relative mt-auto flex flex-col gap-1 border-t border-rule pt-4">
      {done > 0 && (
        <div className="gc-hearts" aria-hidden="true">
          {HEARTS.map((h) => (
            <span
              key={h.left}
              className={h.accent ? "fill-accent" : "fill-ink"}
              style={{ left: `${String(h.left)}%`, animationDelay: `${String(h.delay)}s` }}
              dangerouslySetInnerHTML={{ __html: HEART }}
            />
          ))}
        </div>
      )}
      {done > 0 && (
        <p className="font-serif text-xl leading-tight text-accent italic">
          {name === "" ? t("guest.thanks") : t("guest.thanksName", { name })}
        </p>
      )}
      <p className="flex items-center gap-2 font-serif text-2xl leading-tight">
        <CheckIcon className="size-5 shrink-0 text-success" />
        {tp("plural.filesUploaded", done)}
      </p>
      {failed > 0 && <p className="text-danger">{tp("plural.filesFailed", failed)}</p>}
    </div>
  );
}
