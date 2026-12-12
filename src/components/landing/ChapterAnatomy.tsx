"use client";

import { useState } from "react";
import { BookOpen, Box, Sigma } from "lucide-react";

interface AnatomyStage {
  id: string;
  index: string;
  label: string;
  eyebrow: string;
  title: string;
  summary: string;
  layers: { label: string; detail: string }[];
  isDarkPreview?: boolean;
}

const STAGES: readonly AnatomyStage[] = [
  {
    id: "reading",
    index: "01",
    label: "Bilingual Reading",
    eyebrow: "STAGE 01 · EDITORIAL PROSE",
    title: "Long-form lessons built for English & Bengali study",
    summary:
      "Each topic begins in a distraction-free 68-character reading column with Newsreader headings, Hind Siliguri Bengali support, a 2px scroll progress bar, and Light or Dark Studio themes.",
    layers: [
      {
        label: "TYPOGRAPHY STACK",
        detail: "Newsreader + Plus Jakarta Sans + Hind Siliguri (1.25 / 1.82)",
      },
      {
        label: "NAVIGATION",
        detail: "Ordered course syllabus, reading-time estimate, prev/next flow",
      },
      {
        label: "COMPLETION SYNC",
        detail: "One-click Mark Completed saved to per-course student progress",
      },
    ],
  },
  {
    id: "katex",
    index: "02",
    label: "KaTeX & Visuals",
    eyebrow: "STAGE 02 · MATHEMATICAL RIGOR",
    title: "Typeset derivations, structured tables, and diagrams",
    summary:
      "Author lessons in GitHub-Flavored Markdown paired with inline and block KaTeX equations, code blocks, and optimized figures hosted on card-free object storage.",
    layers: [
      {
        label: "EQUATION ENGINE",
        detail: "remark-math + rehype-katex with mobile horizontal scroll wrap",
      },
      {
        label: "MEDIA DELIVERY",
        detail: "Immutable object storage figures with responsive max-width fit",
      },
      {
        label: "CODE & TABLES",
        detail: "Copyable syntax blocks and overflow-safe comparison tables",
      },
    ],
  },
  {
    id: "lab",
    index: "03",
    label: "Sandboxed 3D Lab",
    eyebrow: "STAGE 03 · CINEMA CARBON RUNNER",
    title: "Step from theory directly into a 100dvh 3D laboratory",
    summary:
      "At the end of the chapter, a high-contrast Cinema Carbon portal launches the topic's versioned HTML5/Three.js simulation inside an isolated sandboxed iframe.",
    layers: [
      {
        label: "ORIGIN ISOLATION",
        detail: "Opaque-origin sandbox + strict HTTP Content Security Policy",
      },
      {
        label: "RUNNER CONTROLS",
        detail: "Back to Lesson, instant simulation Reset, and Fullscreen HUD",
      },
      {
        label: "VERSIONING",
        detail: "Versioned .html assets (v{timestamp}.html) with pre-flight lint",
      },
    ],
    isDarkPreview: true,
  },
];

export function ChapterAnatomy() {
  const [activeIndex, setActiveIndex] = useState(0);
  const stage = STAGES[activeIndex] ?? STAGES[0]!;

  return (
    <div className="space-y-6">
      {/* 3-Tab Architectural Switcher with Sliding Active Indicator */}
      <div
        role="tablist"
        aria-label="Chapter anatomy stages"
        className="relative grid grid-cols-1 gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-1.5 sm:grid-cols-3 sm:gap-0"
      >
        {/* Sliding Active Background Pill (sm+) */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] sm:block"
          style={{
            position: "absolute",
            top: "6px",
            bottom: "6px",
            left: "6px",
            width: "calc((100% - 12px) / 3)",
            transform: `translate3d(${activeIndex * 100}%, 0, 0)`,
          }}
        />

        {STAGES.map((item, idx) => {
          const isActive = idx === activeIndex;
          const Icon =
            idx === 0 ? BookOpen : idx === 1 ? Sigma : Box;

          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveIndex(idx)}
              className={`relative z-10 flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-150 sm:justify-start sm:px-4 ${
                isActive
                  ? "bg-[var(--bg-surface)] text-[var(--ink-primary)] sm:bg-transparent"
                  : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              }`}
            >
              <span className="font-mono text-[10px] text-[var(--accent-primary)]">
                {item.index}
              </span>
              <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.6} />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Animated Crossfade Structural Blueprint Panel */}
      <div
        key={stage.id}
        role="tabpanel"
        className={`panel-crossfade rounded-2xl border p-6 sm:p-9 ${
          stage.isDarkPreview
            ? "border-[#1E2636] bg-[#0B111E] text-[#F8FAFC] dark:border-white/15"
            : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)]"
        }`}
      >
        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          <div className="space-y-3 lg:col-span-6">
            <p
              className={`font-mono text-[11px] uppercase tracking-[0.14em] ${
                stage.isDarkPreview
                  ? "text-[#60A5FA]"
                  : "text-[var(--accent-primary)]"
              }`}
            >
              {stage.eyebrow}
            </p>
            <h3
              className={`font-display text-2xl font-medium leading-[1.25] tracking-tight sm:text-3xl ${
                stage.isDarkPreview
                  ? "text-white"
                  : "text-[var(--ink-primary)]"
              }`}
            >
              {stage.title}
            </h3>
            <p
              className={`text-sm leading-relaxed ${
                stage.isDarkPreview
                  ? "text-[#C2CAD6]"
                  : "text-[var(--ink-secondary)]"
              }`}
            >
              {stage.summary}
            </p>
          </div>

          <div
            className={`divide-y rounded-xl border lg:col-span-6 ${
              stage.isDarkPreview
                ? "divide-white/10 border-white/10 bg-[#080D17]"
                : "divide-[var(--border-hairline)] border-[var(--border-hairline)] bg-[var(--bg-canvas)]"
            }`}
          >
            {stage.layers.map((layer) => (
              <div key={layer.label} className="space-y-1 px-4 py-3.5 sm:px-5">
                <p
                  className={`font-mono text-[10px] font-semibold uppercase tracking-wider ${
                    stage.isDarkPreview
                      ? "text-[#94A3B8]"
                      : "text-[var(--ink-muted)]"
                  }`}
                >
                  {layer.label}
                </p>
                <p
                  className={`text-xs leading-relaxed sm:text-sm ${
                    stage.isDarkPreview
                      ? "text-[#F8FAFC]"
                      : "text-[var(--ink-primary)]"
                  }`}
                >
                  {layer.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
