"use client";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";

type EventType = "PAGE_VIEW" | "PAGE_LEAVE" | "ASSESSMENT_START" | "OUTBOUND_CLICK";

export function sendEvent(type: EventType, data: { path?: string; label?: string; durationMs?: number; referrer?: string; utm?: Record<string, string | null> } = {}) {
  const path = data.path ?? window.location.pathname;
  const body = JSON.stringify({
    type,
    path,
    locale: path.startsWith("/en") ? "en" : "ar",
    referrer: data.referrer ?? null,
    label: data.label ?? null,
    durationMs: data.durationMs ?? null,
    ...data.utm,
  });
  if (navigator.sendBeacon) navigator.sendBeacon("/api/track", new Blob([body], { type: "application/json" }));
  else void fetch("/api/track", { method: "POST", body, keepalive: true, headers: { "Content-Type": "application/json" } });
}

/** Cookie-free page-view, time-on-page and outbound-click tracking. */
export function Tracker() {
  const pathname = usePathname();
  const search = useSearchParams();
  const start = useRef(Date.now());
  const first = useRef(true);

  useEffect(() => {
    start.current = Date.now();
    const utm = { utmSource: search.get("utm_source"), utmMedium: search.get("utm_medium"), utmCampaign: search.get("utm_campaign") };
    sendEvent("PAGE_VIEW", { path: pathname, referrer: first.current ? document.referrer : undefined, utm });
    first.current = false;
    let sent = false;
    const leave = () => {
      if (sent) return;
      sent = true;
      sendEvent("PAGE_LEAVE", { path: pathname, durationMs: Date.now() - start.current });
    };
    const onHide = () => { if (document.visibilityState === "hidden") leave(); };
    document.addEventListener("visibilitychange", onHide);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      leave();
    };
  }, [pathname, search]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest("a");
      if (!a?.href) return;
      try {
        const url = new URL(a.href);
        if (/^(mailto|tel):/.test(a.href) || url.host !== window.location.host) {
          sendEvent("OUTBOUND_CLICK", { label: /^(mailto|tel):/.test(a.href) ? a.href.split(":")[0] : url.hostname });
        }
      } catch { /* ignore malformed links */ }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
