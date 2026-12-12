import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BrandLogo, ThemeToggle } from "@/components/ui";

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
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
      {/* Left Form Surface */}
      <main className="flex flex-col justify-between bg-[var(--bg-surface)] px-4 py-6 sm:px-10 sm:py-8 lg:col-span-6 lg:border-r lg:border-[var(--border-hairline)]">
        <div className="flex items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center sm:min-h-0"
          >
            <BrandLogo variant="mark" />
          </Link>

          <ThemeToggle />
        </div>

        <div className="auth-enter mx-auto my-10 w-full max-w-sm sm:my-12">
          <div className="mb-7 space-y-2">
            <h1 className="font-display text-3xl font-medium leading-[1.25] tracking-tight text-[var(--ink-primary)] sm:text-[34px]">
              {title}
            </h1>
            <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
              {subtitle}
            </p>
          </div>

          {children}

          {footer && (
            <div className="mt-7 border-t border-[var(--border-hairline)] pt-5 text-center text-sm text-[var(--ink-secondary)]">
              {footer}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-[var(--border-hairline)] pt-4">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-medium text-[var(--ink-muted)] transition-colors duration-150 hover:text-[var(--ink-primary)] sm:min-h-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.6} />
            <span>Back to home</span>
          </Link>
        </div>
      </main>

      {/* Right Desktop Architectural Carbon Panel */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#0B111E] p-12 text-[#F8FAFC] lg:col-span-6 lg:flex">
        {/* Living Inline Topographic Contour Background */}
        <svg
          viewBox="0 0 600 720"
          fill="none"
          aria-hidden="true"
          className="topo-svg-drift pointer-events-none absolute -inset-4 h-[calc(100%+32px)] w-[calc(100%+32px)] opacity-[0.22]"
          preserveAspectRatio="xMidYMid slice"
        >
          <path
            pathLength={100}
            d="M-40 130 C90 70, 210 190, 340 120 C470 50, 560 150, 650 96"
            stroke="#60A5FA"
            strokeWidth="1"
            className="topo-contour-path"
            style={{ animationDelay: "0ms" }}
          />
          <path
            pathLength={100}
            d="M-40 210 C100 146, 220 264, 348 196 C476 128, 564 220, 650 174"
            stroke="#94A3B8"
            strokeWidth="0.9"
            className="topo-contour-path"
            style={{ animationDelay: "120ms" }}
          />
          <path
            pathLength={100}
            d="M-40 296 C110 232, 232 346, 356 278 C480 210, 566 300, 650 256"
            stroke="#60A5FA"
            strokeWidth="0.9"
            className="topo-contour-path"
            style={{ animationDelay: "240ms" }}
          />
          <path
            pathLength={100}
            d="M-40 384 C118 320, 238 432, 362 366 C486 300, 570 386, 650 342"
            stroke="#94A3B8"
            strokeWidth="0.85"
            className="topo-contour-path"
            style={{ animationDelay: "360ms" }}
          />
          <path
            pathLength={100}
            d="M-40 472 C120 412, 244 522, 368 456 C492 390, 574 472, 650 432"
            stroke="#60A5FA"
            strokeWidth="0.85"
            className="topo-contour-path"
            style={{ animationDelay: "480ms" }}
          />
          <path
            pathLength={100}
            d="M-40 562 C126 504, 250 610, 374 548 C498 486, 578 562, 650 524"
            stroke="#94A3B8"
            strokeWidth="0.8"
            className="topo-contour-path"
            style={{ animationDelay: "600ms" }}
          />
          <circle
            cx="300"
            cy="350"
            r="175"
            stroke="#38BDF8"
            strokeOpacity="0.28"
            strokeWidth="0.85"
            strokeDasharray="3 6"
          />
        </svg>

        <div className="relative z-10 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.16em] text-[#8E99AB]">
          <span>PANGEA ATLAS</span>
          <span>STEM &amp; 3D LABS</span>
        </div>

        <div className="relative z-10 mx-auto flex max-w-md flex-col items-center text-center">
          <div className="overflow-hidden rounded-2xl bg-[#0B111E] ring-1 ring-white/10">
            <Image
              src="/brand/pangea-atlas-logo.jpg"
              alt="Pangea Atlas"
              width={208}
              height={208}
              className="h-52 w-52 object-contain"
            />
          </div>

          <p className="mt-7 text-base leading-relaxed text-[#C2CAD6]">
            Structured courses, bilingual lessons, and interactive 3D
            simulations.
          </p>
        </div>

        <div className="relative z-10 border-t border-white/10 pt-5">
          <p className="text-center font-mono text-[11px] uppercase tracking-[0.18em] text-[#94A3B8]">
            COURSES &middot; 3D LABS &middot; PROGRESS
          </p>
        </div>
      </aside>
    </div>
  );
}
