"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { track } from "@/lib/analytics/track";
import { t } from "@/lib/i18n";
import { ui } from "@/lib/ui";

// Fișierele din public/demo se generează cu uneltele din repo-ul memories-media (tools/media/demo).
const DEMO = "/demo/memories-demo";
// Versiunea video-ului (data randării): browserele țin fișierele din /demo o zi în cache, iar un
// video nou are aceleași nume, deci adresa nouă îl aduce pe loc. Se schimbă la fiecare video nou.
const VERSION = "?v=2026-12-13";

/**
 * Video-ul de prezentare de pe pagina principală. Până la apăsare se descarcă doar imaginea de
 * previzualizare, ca să nu încetinească pagina: sursele video apar abia la apăsare (Safari nu
 * respectă întotdeauna preload="none"). Butonul e un link spre fișier: fără JavaScript, browserul
 * îl deschide în playerul lui; cu JavaScript, video-ul pornește pe loc, cu sunet, iar controalele
 * native apar doar de atunci.
 */
export function DemoVideo() {
  const video = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);

  function start() {
    // Sursele trebuie să fie în pagină înainte de play(), care rămâne în gestul utilizatorului (iOS).
    flushSync(() => {
      setStarted(true);
    });
    const el = video.current;
    if (el === null) return;
    el.load();
    el.focus();
    // Dacă browserul refuză redarea, controalele native rămân la îndemână.
    el.play().catch(() => {});
    track("video-pornit");
  }

  return (
    <figure className="flex min-w-0 flex-col gap-3">
      <div className="relative aspect-video overflow-hidden rounded-xs border border-ink bg-ink">
        <video
          ref={video}
          className="block size-full"
          poster={`${DEMO}-poster.jpg${VERSION}`}
          preload="none"
          playsInline
          controls={started}
          onEnded={() => {
            track("video-terminat");
          }}
          aria-label={t("home.demo.video")}
        >
          {started && <source src={`${DEMO}-720.mp4${VERSION}`} type="video/mp4" media="(max-width: 639px)" />}
          {started && <source src={`${DEMO}-1080.mp4${VERSION}`} type="video/mp4" />}
          <track kind="captions" src={`${DEMO}.ro.vtt${VERSION}`} srcLang="ro" label={t("home.demo.captions")} />
        </video>
        {!started && (
          // Fundalul stă pe un strat separat: hover-ul butonului (semitransparent) cade peste hârtie, nu peste imagine.
          <div className="absolute bottom-3 left-3 rounded-xs bg-paper-raised whitespace-nowrap sm:bottom-4 sm:left-4">
            <a
              href={`${DEMO}-1080.mp4${VERSION}`}
              onClick={(e) => {
                e.preventDefault();
                start();
              }}
              className={ui.buttonSecondaryCompact}
            >
              <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 fill-current">
                <path d="M3.5 1.5v13l11-6.5z" />
              </svg>
              {t("home.demo.play")}
              <span aria-hidden="true" className={`${ui.data} text-ink-muted`}>
                {t("home.demo.duration")}
              </span>
              <span className="sr-only">({t("home.demo.durationLabel")})</span>
            </a>
          </div>
        )}
      </div>
      <figcaption className={ui.hint}>{t("home.demo.caption")}</figcaption>
    </figure>
  );
}
