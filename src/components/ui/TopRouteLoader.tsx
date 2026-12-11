"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

export function TopRouteLoader() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const routeKey = `${pathname}?${searchParams.toString()}`;

  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);

  const activeRef = useRef(false);
  const trickleTimerRef = useRef<number | null>(null);
  const hideTimerRef = useRef<number | null>(null);
  const safetyTimerRef = useRef<number | null>(null);
  const prevRouteRef = useRef(routeKey);

  function clearTimers() {
    if (trickleTimerRef.current !== null) {
      window.clearInterval(trickleTimerRef.current);
      trickleTimerRef.current = null;
    }
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    if (safetyTimerRef.current !== null) {
      window.clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
  }

  useEffect(() => {
    function startNavigation() {
      clearTimers();
      activeRef.current = true;
      setVisible(true);
      setProgress(22);

      trickleTimerRef.current = window.setInterval(() => {
        setProgress((prev) => {
          if (prev >= 86) return prev;
          const step = Math.max(2, (86 - prev) * 0.22);
          return Math.min(86, prev + step);
        });
      }, 180);

      // Safety fallback if navigation is aborted/cancelled
      safetyTimerRef.current = window.setTimeout(() => {
        clearTimers();
        activeRef.current = false;
        setProgress(100);
        hideTimerRef.current = window.setTimeout(() => {
          setVisible(false);
          setProgress(0);
        }, 200);
      }, 10000);
    }

    function handleDocumentClick(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target;
      if (!(target instanceof Element)) return;

      const anchor = target.closest("a");
      if (!anchor) return;
      if (anchor.hasAttribute("download")) return;

      const targetAttr = anchor.getAttribute("target");
      if (targetAttr && targetAttr !== "_self") return;

      const rawHref = anchor.getAttribute("href");
      if (
        !rawHref ||
        rawHref.startsWith("#") ||
        rawHref.startsWith("mailto:") ||
        rawHref.startsWith("tel:") ||
        rawHref.startsWith("javascript:")
      ) {
        return;
      }

      try {
        const nextUrl = new URL(anchor.href, window.location.href);
        if (nextUrl.origin !== window.location.origin) return;
        const currentKey = `${window.location.pathname}${window.location.search}`;
        const nextKey = `${nextUrl.pathname}${nextUrl.search}`;
        if (currentKey === nextKey) return;

        startNavigation();
      } catch {
        // Ignore malformed URLs
      }
    }

    document.addEventListener("click", handleDocumentClick, true);
    return () => {
      document.removeEventListener("click", handleDocumentClick, true);
      clearTimers();
    };
  }, []);

  useEffect(() => {
    if (prevRouteRef.current === routeKey) {
      return;
    }
    prevRouteRef.current = routeKey;

    if (!activeRef.current) {
      return;
    }

    clearTimers();
    activeRef.current = false;

    const completeTimer = window.setTimeout(() => {
      setProgress(100);
    }, 0);

    hideTimerRef.current = window.setTimeout(() => {
      setVisible(false);
      setProgress(0);
    }, 220);

    return () => {
      window.clearTimeout(completeTimer);
    };
  }, [routeKey]);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed top-0 right-0 left-0 z-[60] h-[2px] transition-opacity duration-200 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      <div
        className="h-full bg-[var(--accent-primary)] transition-[width] duration-200 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}
