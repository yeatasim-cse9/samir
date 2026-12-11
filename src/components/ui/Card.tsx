import type { HTMLAttributes, ReactNode } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
  tone?: "paper" | "muted" | "cinema";
  children: ReactNode;
}

const TONE_CLASSES: Record<NonNullable<CardProps["tone"]>, string> = {
  paper:
    "bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--ink-primary)]",
  muted:
    "bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-[var(--ink-primary)]",
  cinema: "bg-[#0B0F17] border border-[#1E2636] text-[#F8FAFC]",
};

export function Card({
  interactive = false,
  tone = "paper",
  className = "",
  children,
  ...props
}: CardProps) {
  const interactiveCls = interactive
    ? "transition-colors duration-150 ease-[cubic-bezier(0.2,0,0,1)] hover:border-[var(--ink-primary)]"
    : "";

  return (
    <div
      className={`rounded-xl ${TONE_CLASSES[tone]} ${interactiveCls} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
