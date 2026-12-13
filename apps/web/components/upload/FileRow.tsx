"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { t, type MessageKey } from "@/lib/i18n";
import type { QueueItem } from "@/lib/upload/queue";
import { ui } from "@/lib/ui";
import { CheckIcon } from "../ui/icons";

const STATUS_STYLE: Record<QueueItem["status"], string> = {
  queued: "text-ink-muted",
  reserving: "text-ink-muted",
  uploading: "text-ink",
  paused: "text-ink",
  done: "text-success font-medium",
  rejected: "text-danger",
  failed: "text-danger",
};

const BAR_STYLE: Record<QueueItem["status"], string> = {
  queued: "bg-ink",
  reserving: "bg-ink",
  uploading: "bg-ink",
  paused: "bg-ink-muted",
  done: "bg-success",
  rejected: "bg-danger",
  failed: "bg-danger",
};

/** Tipurile pe care orice browser le poate afișa ca miniatură; HEIC și video primesc o etichetă. */
const PREVIEWABLE = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

/** Miniatura locală a fișierului ales (URL `blob:`, eliberat la demontare). */
function useThumbnail(file: File | undefined): string | null {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!file || !PREVIEWABLE.has(file.type)) return;
    const next = URL.createObjectURL(file);
    setUrl(next);
    return () => {
      URL.revokeObjectURL(next);
      setUrl(null);
    };
  }, [file]);
  return url;
}

function extensionOf(name: string): string {
  const ext = name.includes(".") ? (name.split(".").pop() ?? "") : "";
  return ext.slice(0, 5).toUpperCase();
}

/**
 * Un fișier trimis, ca un polaroid (006/FR-023): poza se „developează” pe măsură ce urcă, sub ea
 * numele, linia de progres și starea (FR-015). Fișierele refuzate sau eșuate ocupă tot rândul, ca
 * mesajul și „Reîncearcă” să se citească ușor.
 */
export function FileRow({ item, file, onRetry }: { item: QueueItem; file?: File; onRetry?: (id: string) => void }) {
  const thumbnail = useThumbnail(file);
  // O poză care nu se poate decoda (fișier stricat) primește eticheta, nu iconița de imagine lipsă.
  const [broken, setBroken] = useState(false);
  const percent = Math.round(item.progress * 100);
  const problem = item.status === "failed" || item.status === "rejected";
  const statusText =
    item.message !== undefined
      ? t(item.message.key as MessageKey, item.message.params)
      : item.status === "uploading"
        ? t("upload.status.uploading", { percent })
        : t(`upload.status.${item.status}`);
  const developed = item.status === "done" ? 1 : problem ? 0 : 0.15 + item.progress * 0.85;

  return (
    <li
      className={`gc-polaroid gc-frame flex gap-2.5 rounded-xs border border-rule p-2 ${problem ? "gc-flat col-span-2 flex-row items-start" : "flex-col"}`}
    >
      <div
        aria-hidden="true"
        className={`relative flex shrink-0 items-center justify-center overflow-hidden bg-paper-raised ${problem ? "size-16" : "aspect-square w-full"}`}
      >
        {thumbnail !== null && !broken ? (
          // Miniatură locală (blob:): nu trece prin optimizarea de imagini.
          <img
            src={thumbnail}
            alt=""
            onError={() => {
              setBroken(true);
            }}
            className="gc-polaroid-img size-full object-cover"
            style={{ "--developed": String(developed) } as CSSProperties}
          />
        ) : (
          <span className="font-mono text-sm tracking-[0.14em] text-ink-muted">
            {extensionOf(item.name)}
          </span>
        )}
        {item.status === "done" && (
          <span className="absolute right-1.5 bottom-1.5 flex size-6 items-center justify-center rounded-full bg-success text-paper">
            <CheckIcon className="size-3.5" />
          </span>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className={`${ui.data} truncate text-xs`}>{item.name}</span>
          {item.status === "failed" && onRetry && (
            <button
              type="button"
              onClick={() => {
                onRetry(item.id);
              }}
              className={`${ui.buttonText} min-w-11 shrink-0 text-sm`}
            >
              {t("upload.retry")}
            </button>
          )}
        </div>
        <div
          role="progressbar"
          aria-label={item.name}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          className="h-0.5 bg-rule"
        >
          <div
            className={`h-full transition-[width] ${BAR_STYLE[item.status]}`}
            style={{ width: `${String(item.status === "done" || problem ? 100 : percent)}%` }}
          />
        </div>
        <p className={`text-xs leading-snug ${STATUS_STYLE[item.status]}`}>{statusText}</p>
      </div>
    </li>
  );
}
