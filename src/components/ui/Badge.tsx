import type { ReactNode } from "react";

export type BadgeTone =
  | "neutral"
  | "emerald"
  | "ochre"
  | "cobalt"
  | "crimson"
  | "cinema";

interface BadgeProps {
  tone?: BadgeTone;
  className?: string;
  children: ReactNode;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral:
    "bg-[var(--bg-subtle)] text-[var(--ink-secondary)] border-[var(--border-hairline)]",
  emerald:
    "bg-[#0F766E]/10 text-[#0F766E] border-[#0F766E]/25 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-400/30",
  ochre:
    "bg-[#B45309]/10 text-[#B45309] border-[#B45309]/25 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-400/30",
  cobalt:
    "bg-[#1D4ED8]/10 text-[#1D4ED8] border-[#1D4ED8]/25 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-400/30",
  crimson:
    "bg-[#BE123C]/10 text-[#BE123C] border-[#BE123C]/25 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-400/30",
  cinema:
    "bg-[#0B0F17] text-[#F8FAFC] border-[#1E2636] dark:border-[#3B4963]",
};

export function Badge({
  tone = "neutral",
  className = "",
  children,
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
