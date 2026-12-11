import type { ButtonHTMLAttributes, ReactNode } from "react";

export type ButtonVariant = "primary" | "ink" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] border border-transparent hover:bg-[var(--accent-primary-hover)]",
  ink: "bg-[var(--ink-primary)] text-[var(--bg-canvas)] border border-transparent hover:opacity-90",
  secondary:
    "bg-[var(--bg-surface)] text-[var(--ink-primary)] border border-[var(--border-hairline)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)]",
  ghost:
    "bg-transparent text-[var(--ink-secondary)] border border-transparent hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]",
  danger:
    "bg-[var(--bg-surface)] text-[var(--status-crimson)] border border-[var(--border-hairline)] hover:border-[var(--status-crimson)]/45 hover:bg-[#BE123C]/8 dark:hover:bg-rose-500/15",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "min-h-[44px] sm:min-h-0 sm:h-8 px-3 text-xs rounded-lg gap-1.5",
  md: "min-h-[44px] sm:min-h-0 sm:h-10 px-4 text-sm rounded-lg gap-2",
  lg: "min-h-[44px] h-11 px-5 text-sm rounded-lg gap-2",
};

export function buttonClasses(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
  className = "",
): string {
  return `inline-flex items-center justify-center font-medium transition-all duration-150 ease-[cubic-bezier(0.2,0,0,1)] active:scale-[0.985] disabled:pointer-events-none disabled:opacity-45 cursor-pointer ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`;
}

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  type = "button",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClasses(variant, size, className)}
      {...props}
    >
      {children}
    </button>
  );
}
