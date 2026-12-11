"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  isAllowedSimulationOrigin,
  resolveSimulationIframeSrc,
  simulationBridgeEventSchema,
  type SimulationBridgeEvent,
} from "@/lib/simulation/bridge";

export interface SimulationRunnerProps {
  title: string;
  publicUrl?: string;
  courseId?: string;
  topicId?: string;
  version?: number;
  preferDirectCdn?: boolean;
  backHref?: string;
  onClose?: () => void;
  onComplete?: (
    event: Extract<SimulationBridgeEvent, { type: "SIM_COMPLETE" }>,
  ) => void;
  onTelemetry?: (
    event: Extract<SimulationBridgeEvent, { type: "SIM_TELEMETRY" }>,
  ) => void;
}

export function SimulationRunner({
  title,
  publicUrl,
  courseId,
  topicId,
  version,
  preferDirectCdn,
  backHref,
  onClose,
  onComplete,
  onTelemetry,
}: SimulationRunnerProps) {
  const iframeSrc = resolveSimulationIframeSrc({
    courseId,
    topicId,
    version,
    publicUrl,
    preferDirectCdn,
  });
  const containerRef = useRef<HTMLDivElement | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [resetKey, setResetKey] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    function handleFullscreenChange() {
      setIsFullscreen(Boolean(document.fullscreenElement));
    }

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, []);

  useEffect(() => {
    function handleMessage(event: MessageEvent) {
      const iframeWindow = iframeRef.current?.contentWindow;
      if (!iframeWindow || event.source !== iframeWindow) {
        return;
      }

      // Sandboxed iframes without allow-same-origin emit origin === "null";
      // event.source === iframeWindow guarantees sender identity, and explicit
      // origins must match the configured storage origin or simulation asset origin.
      if (
        event.origin !== "null" &&
        !isAllowedSimulationOrigin(event.origin, iframeSrc)
      ) {
        return;
      }

      const parsed = simulationBridgeEventSchema.safeParse(event.data);
      if (!parsed.success) {
        return;
      }

      if (parsed.data.type === "SIM_COMPLETE") {
        onComplete?.(parsed.data);
      } else if (parsed.data.type === "SIM_TELEMETRY") {
        onTelemetry?.(parsed.data);
      }
    }

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [onComplete, onTelemetry, iframeSrc]);

  function handleReset() {
    setResetKey((prev) => prev + 1);
  }

  async function handleToggleFullscreen() {
    const container = containerRef.current;
    if (!container) return;

    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (typeof container.requestFullscreen === "function") {
        await container.requestFullscreen();
      }
    } catch {
      // Gracefully ignore browsers that restrict Fullscreen API (e.g., iOS Safari)
    }
  }

  return (
    <div
      ref={containerRef}
      className="flex h-[100dvh] w-full flex-col bg-slate-950 text-slate-100"
    >
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900/90 px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-3">
          {onClose ? (
            <button
              type="button"
              onClick={onClose}
              className="shrink-0 rounded-md border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-100 transition hover:bg-slate-700"
            >
              &larr; Close Preview
            </button>
          ) : (
            <Link
              href={backHref ?? "/dashboard"}
              className="shrink-0 rounded-md border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-100 transition hover:bg-slate-700"
            >
              &larr; Back to Lesson
            </Link>
          )}
          <h1 className="truncate text-sm font-semibold text-slate-100">
            {title}
          </h1>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="rounded-md border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-100 transition hover:bg-slate-700"
          >
            Reset Simulation
          </button>
          <button
            type="button"
            onClick={handleToggleFullscreen}
            className="rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-indigo-500"
          >
            {isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
          </button>
        </div>
      </header>

      {/* Strictly sandboxed iframe per ADR-011 & ADR-012: never dangerouslySetInnerHTML, never allow-same-origin */}
      <iframe
        key={resetKey}
        ref={iframeRef}
        src={iframeSrc}
        title={title}
        sandbox="allow-scripts allow-pointer-lock allow-forms"
        allow="fullscreen"
        referrerPolicy="no-referrer"
        className="h-full w-full flex-1 border-0"
      />
    </div>
  );
}
