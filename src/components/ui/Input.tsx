import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react";

export const inputBaseClasses =
  "min-h-[44px] h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 text-base sm:text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] transition-colors duration-150 focus:border-[var(--accent-primary)] focus:outline-none disabled:bg-[var(--bg-subtle)] disabled:text-[var(--ink-muted)]";

export function Input({
  className = "",
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={`${inputBaseClasses} ${className}`} {...props} />;
}

export function Textarea({
  className = "",
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={`w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 text-base sm:text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] transition-colors duration-150 focus:border-[var(--accent-primary)] focus:outline-none ${className}`}
      {...props}
    />
  );
}
