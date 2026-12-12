"use client";

import { useEffect, useRef, type ReactNode } from "react";

interface ScrollRevealProps {
  children?: ReactNode;
  variant?: "section" | "hairline";
  delayMs?: number;
  className?: string;
}

export function ScrollReveal({
  children,
  variant = "section",
  delayMs = 0,
  className = "",
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const attr = variant === "hairline" ? "revealLine" : "reveal";

    if (
      typeof window === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) {
      el.dataset[attr] = "visible";
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            el.dataset[attr] = "visible";
            observer.unobserve(el);
          }
        }
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -40px 0px",
      },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [variant]);

  if (variant === "hairline") {
    return (
      <div
        ref={ref}
        data-reveal-line="hidden"
        aria-hidden="true"
        className={`h-px w-full bg-[var(--border-hairline)] ${className}`}
      />
    );
  }

  return (
    <div
      ref={ref}
      data-reveal="hidden"
      style={delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={className}
    >
      {children}
    </div>
  );
}
