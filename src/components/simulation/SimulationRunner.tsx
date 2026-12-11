"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Maximize2, Minimize2, RotateCcw } from "lucide-react";
import { BrandLogo } from "@/components/ui";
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
  const [loadedKey, setLoadedKey] = useState<number | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const isLoaded = loadedKey === resetKey;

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
      className="flex h-[100dvh] w-full flex-col bg-[#0B0F17] pb-[env(safe-area-inset-bottom)] text-[#F8FAFC]"
    >
      {/* Ultra-slim 44px desktop / 44px+ mobile touch Cinema Lab HUD */}
      <header className="flex min-h-12 shrink-0 items-center justify-between gap-2 border-b border-white/10 bg-[#0B0F17] px-3 py-1 sm:h-11 sm:min-h-0 sm:gap-3 sm:px-4 sm:py-0">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          {onClose ? (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-white/15 bg-white/5 px-3 text-xs font-medium text-[#F8FAFC] transition-colors duration-150 hover:bg-white/10 sm:min-h-0 sm:h-7 sm:px-2.5"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.6} />
              <span>Close Preview</span>
            </button>
          ) : (
            <Link
              href={backHref ?? "/dashboard"}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-md border border-white/15 bg-white/5 px-3 text-xs font-medium text-[#F8FAFC] transition-colors duration-150 hover:bg-white/10 sm:min-h-0 sm:h-7 sm:px-2.5"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.6} />
              <span>Back to Lesson</span>
            </Link>
          )}

          <div className="hidden h-3.5 w-px bg-white/15 sm:block" />

          <h1 className="truncate text-xs font-medium tracking-wide text-[#E2E8F0]">
            {title}
          </h1>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={handleReset}
            title="Reset simulation"
            className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-md border border-white/15 bg-white/5 px-2.5 text-xs font-medium text-[#E2E8F0] transition-colors duration-150 hover:bg-white/10 sm:min-h-0 sm:min-w-0 sm:h-7"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.6} />
            <span className="hidden sm:inline">Reset</span>
          </button>
          <button
            type="button"
            onClick={handleToggleFullscreen}
            title={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
            className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-md bg-white px-2.5 text-xs font-medium text-[#0B0F17] transition-colors duration-150 hover:bg-slate-200 sm:min-h-0 sm:min-w-0 sm:h-7"
          >
            {isFullscreen ? (
              <Minimize2 className="h-3.5 w-3.5" strokeWidth={1.6} />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" strokeWidth={1.6} />
            )}
            <span className="hidden sm:inline">
              {isFullscreen ? "Exit" : "Fullscreen"}
            </span>
          </button>
        </div>
      </header>

      {/* Relative Cinema Viewport + Fade-Out Dark Loader (zero white flash) */}
      <div className="relative flex-1 bg-[#0B0F17]">
        {!isLoaded && (
          <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-[#0B0F17] text-center transition-opacity duration-200">
            <BrandLogo variant="full" size="sm" />
            <div className="flex items-center gap-2.5">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/20 border-t-white" />
              <p className="font-mono text-[11px] uppercase tracking-widest text-[#94A3B8]">
                Initializing Pangea Atlas lab...
              </p>
            </div>
          </div>
        )}

        {/* Strictly sandboxed iframe per ADR-011 & ADR-012: never dangerouslySetInnerHTML, never allow-same-origin */}
        <iframe
          key={resetKey}
          ref={iframeRef}
          src={iframeSrc}
          title={title}
          onLoad={() => setLoadedKey(resetKey)}
          sandbox="allow-scripts allow-pointer-lock allow-forms"
          allow="fullscreen"
          referrerPolicy="no-referrer"
          className="h-full w-full border-0 bg-[#0B0F17]"
        />
      </div>
    </div>
  );
}
