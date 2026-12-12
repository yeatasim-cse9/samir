"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { ArrowRight, BookOpen, Box } from "lucide-react";

type ViewportMode = "theory" | "lab";

/**
 * Interactive Hero product viewport contrasting Pangea Atlas's two core modes:
 * 01 Theory View (warm-paper bilingual English + Bengali + math specimen)
 * 02 3D Lab View (pointer-reactive isometric topographic wireframe on #0B0F17)
 */
export function HeroLabViewport() {
  const [mode, setMode] = useState<ViewportMode>("lab");
  const stageRef = useRef<HTMLDivElement | null>(null);
  const azimuthRef = useRef<HTMLSpanElement | null>(null);
  const elevationRef = useRef<HTMLSpanElement | null>(null);
  const reducedMotionRef = useRef(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      reducedMotionRef.current = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
    }
  }, []);

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (mode !== "lab" || reducedMotionRef.current) return;
    const stage = stageRef.current;
    if (!stage) return;

    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2; // -1 .. 1
    const ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2; // -1 .. 1

    const rotateY = (nx * 9).toFixed(2);
    const rotateX = (-ny * 7).toFixed(2);
    stage.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;

    if (azimuthRef.current) {
      const az = Math.round(42 + nx * 18);
      azimuthRef.current.textContent = `${String(az).padStart(3, "0")}°`;
    }
    if (elevationRef.current) {
      const el = Math.round(28 - ny * 12);
      elevationRef.current.textContent = `${el >= 0 ? "+" : ""}${el}°`;
    }
  }

  function handlePointerLeave() {
    const stage = stageRef.current;
    if (stage) {
      stage.style.transform =
        "perspective(900px) rotateX(0deg) rotateY(0deg)";
    }
    if (azimuthRef.current) {
      azimuthRef.current.textContent = "042°";
    }
    if (elevationRef.current) {
      elevationRef.current.textContent = "+28°";
    }
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-black/15 bg-[var(--cinema-bg)] text-[#F8FAFC] dark:border-white/15">
      {/* Top Architectural Tab Bar */}
      <div
        role="tablist"
        aria-label="Preview mode"
        className="flex items-center justify-between border-b border-[var(--cinema-border)] bg-[#080C13] px-3 py-2 sm:px-4"
      >
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "theory"}
            onClick={() => setMode("theory")}
            className={`inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-[11px] tracking-wider transition-colors duration-150 sm:min-h-[34px] ${
              mode === "theory"
                ? "bg-[#FAF9F6] font-semibold text-[#111318]"
                : "text-[#94A3B8] hover:bg-white/5 hover:text-[#F8FAFC]"
            }`}
          >
            <BookOpen className="h-3 w-3 shrink-0" strokeWidth={1.6} />
            <span>01 Theory View</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={mode === "lab"}
            onClick={() => setMode("lab")}
            className={`inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-[11px] tracking-wider transition-colors duration-150 sm:min-h-[34px] ${
              mode === "lab"
                ? "bg-[#1E2636] font-semibold text-[#F8FAFC] ring-1 ring-[#60A5FA]/40"
                : "text-[#94A3B8] hover:bg-white/5 hover:text-[#F8FAFC]"
            }`}
          >
            <Box className="h-3 w-3 shrink-0 text-[#60A5FA]" strokeWidth={1.6} />
            <span>02 3D Lab View</span>
          </button>
        </div>

        <span className="hidden font-mono text-[10px] tracking-[0.14em] text-[#64748B] sm:inline">
          {mode === "lab" ? "SANDBOX" : "68CH"}
        </span>
      </div>

      {/* Viewport Stage */}
      {mode === "lab" ? (
        <div
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          className="relative flex min-h-[310px] flex-col justify-between overflow-hidden bg-[var(--cinema-bg)] p-4 sm:min-h-[345px] sm:p-5"
        >
          {/* Telemetry Header */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] tracking-[0.14em] text-[#94A3B8]">
            <div className="flex items-center gap-3">
              <span>
                AZIMUTH{" "}
                <span ref={azimuthRef} className="tabular-nums text-[#F8FAFC]">
                  042°
                </span>
              </span>
              <span>
                ELEVATION{" "}
                <span
                  ref={elevationRef}
                  className="tabular-nums text-[#F8FAFC]"
                >
                  +28°
                </span>
              </span>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#34D399]/30 bg-[#34D399]/10 px-2.5 py-0.5 text-[10px] text-[#34D399]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#34D399]" />
              SANDBOX: ISOLATED
            </span>
          </div>

          {/* Pointer-Reactive Isometric Topographic Wireframe SVG */}
          <div
            ref={stageRef}
            className="relative my-2 flex flex-1 items-center justify-center transition-transform duration-200 ease-out will-change-transform"
          >
            <svg
              viewBox="0 0 420 230"
              fill="none"
              aria-label="Isometric topographic contour wireframe"
              className="h-auto w-full max-w-[390px]"
            >
              {/* Isometric Base Grid */}
              <g stroke="#1E293B" strokeWidth="0.9">
                <path d="M55 155 L210 85 L365 155 L210 215 Z" />
                <path d="M94 137 L249 172" />
                <path d="M132 120 L287 190" />
                <path d="M171 102 L326 172" />
                <path d="M94 172 L249 102" />
                <path d="M132 190 L287 120" />
                <path d="M171 200 L326 137" />
              </g>

              {/* Stacked Elevation Contour Wireframe Layers */}
              <g className="topo-svg-drift">
                <path
                  pathLength={100}
                  d="M78 148 C128 116, 174 128, 212 104 C252 80, 296 106, 342 142 C298 168, 248 182, 206 184 C156 186, 114 168, 78 148 Z"
                  stroke="#3B82F6"
                  strokeOpacity="0.45"
                  strokeWidth="1.1"
                  className="topo-contour-path"
                  style={{ animationDelay: "0ms" }}
                />
                <path
                  pathLength={100}
                  d="M104 134 C146 102, 182 108, 214 86 C248 64, 286 88, 318 122 C282 146, 242 158, 206 160 C166 162, 132 150, 104 134 Z"
                  stroke="#60A5FA"
                  strokeOpacity="0.65"
                  strokeWidth="1.15"
                  className="topo-contour-path"
                  style={{ animationDelay: "120ms" }}
                />
                <path
                  pathLength={100}
                  d="M130 116 C162 84, 190 88, 215 66 C242 46, 274 70, 294 102 C264 124, 232 134, 204 136 C172 138, 148 128, 130 116 Z"
                  stroke="#93C5FD"
                  strokeOpacity="0.82"
                  strokeWidth="1.2"
                  className="topo-contour-path"
                  style={{ animationDelay: "240ms" }}
                />
                <path
                  pathLength={100}
                  d="M158 94 C180 68, 198 66, 216 48 C236 32, 256 54, 268 80 C244 98, 222 108, 202 108 C182 108, 168 102, 158 94 Z"
                  stroke="#38BDF8"
                  strokeWidth="1.35"
                  className="topo-contour-path"
                  style={{ animationDelay: "360ms" }}
                />

                {/* Ridge Crest & Elevation Datum */}
                <path
                  d="M180 72 C196 52, 210 42, 218 34 C228 44, 240 58, 246 72"
                  stroke="#34D399"
                  strokeWidth="1.25"
                />
                <line
                  x1="216"
                  y1="34"
                  x2="216"
                  y2="148"
                  stroke="#34D399"
                  strokeOpacity="0.55"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
                <circle cx="216" cy="34" r="3" fill="#34D399" />
                <circle cx="216" cy="148" r="2.2" fill="#60A5FA" />
              </g>
            </svg>
          </div>

          <p className="relative z-10 text-center font-mono text-[10px] tracking-[0.12em] text-[#64748B]">
            MOVE CURSOR TO INSPECT ELEVATION MODEL
          </p>
        </div>
      ) : (
        <div className="flex min-h-[310px] flex-col justify-between bg-[var(--cinema-bg)] p-4 sm:min-h-[345px] sm:p-5">
          <div className="flex flex-1 flex-col justify-between rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-5 text-[#111318]">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#6B7280]">
                <span>EDITORIAL FORMAT SPECIMEN</span>
                <span>EN &middot; বাংলা</span>
              </div>

              <div className="space-y-1">
                <h2 className="font-display text-xl font-medium leading-[1.25] tracking-tight text-[#111318] sm:text-2xl">
                  Plate Boundary Kinematics
                </h2>
                <p className="text-sm font-medium leading-[1.4] text-[#4B525E]">
                  প্লেট সীমানার গতিবিদ্যা ও শিলা-চাপ বিশ্লেষণ
                </p>
              </div>

              <p className="text-xs leading-[1.7] text-[#4B525E]">
                Relative angular velocity across a rigid lithospheric plate
                governs convergence rates and basal shear stress along subduction
                zones:
              </p>

              {/* Clean Typeset Equation Specimen */}
              <div className="rounded-lg border border-[#E6E4DD] bg-white px-4 py-3 text-center font-serif text-base text-[#111318]">
                <span className="italic">v</span> ={" "}
                <span className="italic">&omega;</span> &times;{" "}
                <span className="italic">r</span>
                <span className="mx-3 text-[#CFCBC0]">|</span>
                <span className="italic">&tau;</span>
                <sub className="font-sans text-[11px]">s</sub> ={" "}
                <span className="italic">&mu;</span> &middot;{" "}
                <span className="italic">&sigma;</span>
                <sub className="font-sans text-[11px]">n</sub>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-[#E6E4DD] pt-3 font-mono text-[10px] uppercase tracking-[0.12em] text-[#6B7280]">
              <span>FIG. 01 &middot; CONVERGENT VECTOR FIELD</span>
              <span className="text-[#1D4ED8]">KATEX READY</span>
            </div>
          </div>
        </div>
      )}

      {/* Synced Bottom Pipeline Strip */}
      <div className="border-t border-[var(--cinema-border)] bg-[#080C13] px-4 py-3 sm:px-5">
        <div className="flex flex-wrap items-center justify-center gap-2 font-mono text-[10px] tracking-[0.14em] sm:justify-between sm:text-[11px]">
          <span
            className={`transition-colors duration-150 ${
              mode === "theory" ? "font-semibold text-[#60A5FA]" : "text-[#64748B]"
            }`}
          >
            LESSON
          </span>
          <ArrowRight
            className="h-3 w-3 shrink-0 text-[#475569]"
            strokeWidth={1.6}
            aria-hidden="true"
          />
          <span
            className={`transition-colors duration-150 ${
              mode === "lab" ? "font-semibold text-[#60A5FA]" : "text-[#64748B]"
            }`}
          >
            SANDBOXED 3D LAB
          </span>
          <ArrowRight
            className="h-3 w-3 shrink-0 text-[#475569]"
            strokeWidth={1.6}
            aria-hidden="true"
          />
          <span className="text-[#34D399]">PROGRESS</span>
        </div>
      </div>
    </div>
  );
}
