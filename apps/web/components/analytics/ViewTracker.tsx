"use client";

import { useEffect } from "react";
import { track, type AnalyticsEvent } from "@/lib/analytics/track";

/** Trimite evenimentul o singură dată, când elementul cu id-ul dat apare pe ecran. Nu desenează nimic. */
export function ViewTracker({ targetId, event }: { targetId: string; event: AnalyticsEvent }) {
  useEffect(() => {
    const target = document.getElementById(targetId);
    if (target === null) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        track(event);
        observer.disconnect();
      },
      { threshold: 0.25 },
    );
    observer.observe(target);
    return () => {
      observer.disconnect();
    };
  }, [targetId, event]);
  return null;
}
