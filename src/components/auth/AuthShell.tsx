import type { ReactNode } from "react";
import Link from "next/link";
import { BrandLogo, ThemeToggle } from "@/components/ui";

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}

export function GoogleColorIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: AuthShellProps) {
  return (
    <div className="grid min-h-screen bg-[var(--bg-canvas)] lg:grid-cols-12">
      {/* Left Form Pane */}
      <main className="flex flex-col justify-between bg-[var(--bg-surface)] px-6 py-8 sm:px-12 lg:col-span-6 lg:border-r lg:border-[var(--border-hairline)]">
        <div className="flex items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center sm:min-h-0"
          >
            <BrandLogo variant="mark" />
          </Link>

          <ThemeToggle />
        </div>

        <div className="mx-auto my-12 w-full max-w-sm">
          <div className="mb-7 space-y-2">
            <h1 className="font-display text-3xl font-medium leading-[1.25] tracking-tight text-[var(--ink-primary)]">
              {title}
            </h1>
            <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
              {subtitle}
            </p>
          </div>

          {children}

          <div className="mt-7 border-t border-[var(--border-hairline)] pt-5 text-center text-sm text-[var(--ink-secondary)]">
            {footer}
          </div>
        </div>

        <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
          GOOGLE &amp; EMAIL AUTH &middot; SPARK TIER
        </p>
      </main>

      {/* Right Architectural Dark Specimen Pane (Desktop) */}
      <aside className="hidden flex-col justify-between bg-[#0B0F17] p-12 text-[#F8FAFC] lg:col-span-6 lg:flex">
        <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.14em] text-[#8E99AB]">
          <span>EDITORIAL GALLERY</span>
          <span>CINEMA LAB THRESHOLD</span>
        </div>

        <div className="max-w-lg space-y-6">
          <BrandLogo variant="full" size="md" />
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#60A5FA]">
            PANGEA ATLAS &middot; READING + SIMULATING
          </p>
          <blockquote className="font-display text-3xl font-normal leading-[1.3] tracking-tight text-[#F8FAFC]">
            &ldquo;Equations explain what a system must obey. Manipulating the
            system in real time teaches why.&rdquo;
          </blockquote>
          <div className="grid grid-cols-3 gap-4 border-t border-[#1E2636] pt-6 font-mono text-xs text-[#94A3B8]">
            <div>
              <p className="text-[10px] text-[#8E99AB]">TYPOGRAPHY</p>
              <p className="mt-1 text-[#F8FAFC]">EN + বাংলা + KaTeX</p>
            </div>
            <div>
              <p className="text-[10px] text-[#8E99AB]">ISOLATION</p>
              <p className="mt-1 text-[#F8FAFC]">Opaque Sandbox</p>
            </div>
            <div>
              <p className="text-[10px] text-[#8E99AB]">PROGRESS</p>
              <p className="mt-1 text-[#F8FAFC]">Live Sync</p>
            </div>
          </div>
        </div>

        <p className="font-mono text-[11px] text-[#8E99AB]">
          PANGEA ATLAS &middot; INTERACTIVE EARTH &amp; SCIENCE LABS
        </p>
      </aside>
    </div>
  );
}
