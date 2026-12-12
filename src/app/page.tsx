import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getServerSession } from "@/lib/auth/session";
import { TopographicSpecimen } from "@/components/landing/TopographicSpecimen";
import {
  HeaderCoursesLink,
  LiveCurriculumSection,
} from "@/components/landing/LiveCurriculumSection";
import { BrandLogo, buttonClasses, ThemeToggle } from "@/components/ui";

async function TopNavActions() {
  const session = await getServerSession();

  if (session) {
    return (
      <div className="flex items-center gap-2">
        {session.isAdmin && (
          <Link href="/admin" className={buttonClasses("secondary", "sm")}>
            <span className="hidden sm:inline">Admin Studio</span>
            <span className="sm:hidden">Admin</span>
          </Link>
        )}
        <Link href="/dashboard" className={buttonClasses("ink", "sm")}>
          <span>Dashboard</span>
          <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
        </Link>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Link
        href="/login"
        className={buttonClasses("ghost", "sm", "hidden sm:inline-flex")}
      >
        Sign in
      </Link>
      <Link href="/register" className={buttonClasses("primary", "sm")}>
        Get started
      </Link>
    </div>
  );
}

async function HeroActions() {
  const session = await getServerSession();

  if (session) {
    return (
      <div className="flex flex-wrap items-center gap-3">
        <Link href="/dashboard" className={buttonClasses("primary", "lg")}>
          <span>Go to Dashboard</span>
          <ArrowRight className="h-4 w-4" strokeWidth={1.6} />
        </Link>
        {session.isAdmin && (
          <Link href="/admin" className={buttonClasses("secondary", "lg")}>
            Open Admin Studio
          </Link>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Link href="/register" className={buttonClasses("ink", "lg")}>
        <span>Create account</span>
        <ArrowRight className="h-4 w-4" strokeWidth={1.6} />
      </Link>
      <Link href="/login" className={buttonClasses("secondary", "lg")}>
        Sign in
      </Link>
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      {/* 1. Minimalist Sticky Header */}
      <header className="sticky top-0 z-30 h-16 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/95 backdrop-blur-xs">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center sm:min-h-0"
          >
            <BrandLogo variant="mark" />
          </Link>

          <nav
            aria-label="Primary sections"
            className="hidden items-center gap-5 md:flex"
          >
            <a
              href="#how-it-works"
              className="rounded-md px-2.5 py-1.5 text-xs font-medium text-[var(--ink-secondary)] transition-colors duration-150 hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
            >
              How it works
            </a>
            <Suspense fallback={null}>
              <HeaderCoursesLink />
            </Suspense>
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Suspense
              fallback={
                <div className="flex items-center gap-2">
                  <Link
                    href="/login"
                    className={buttonClasses(
                      "ghost",
                      "sm",
                      "hidden sm:inline-flex",
                    )}
                  >
                    Sign in
                  </Link>
                  <Link
                    href="/register"
                    className={buttonClasses("primary", "sm")}
                  >
                    Get started
                  </Link>
                </div>
              }
            >
              <TopNavActions />
            </Suspense>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6">
        {/* 2. Above-the-Fold Asymmetric Swiss Hero */}
        <section className="grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:py-20">
          <div className="space-y-6 lg:col-span-7">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--ink-muted)]">
              PANGEA ATLAS &middot; INTERACTIVE SCIENCE &amp; 3D LABS
            </p>

            <h1 className="font-display text-4xl font-medium tracking-[-0.025em] leading-[1.12] text-[var(--ink-primary)] sm:text-5xl lg:text-[60px]">
              Read deep theory.
              <br />
              <span className="text-[var(--accent-primary)]">
                Step directly inside the 3D lab.
              </span>
            </h1>

            <p className="max-w-xl text-base leading-[1.7] text-[var(--ink-secondary)] sm:text-lg">
              Structured courses and bilingual lessons with KaTeX mathematics,
              each paired with a full-screen sandboxed HTML5 &amp; Three.js
              simulation.
            </p>

            <Suspense
              fallback={
                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href="/register"
                    className={buttonClasses("ink", "lg")}
                  >
                    <span>Create account</span>
                    <ArrowRight className="h-4 w-4" strokeWidth={1.6} />
                  </Link>
                  <Link
                    href="/login"
                    className={buttonClasses("secondary", "lg")}
                  >
                    Sign in
                  </Link>
                </div>
              }
            >
              <HeroActions />
            </Suspense>
          </div>

          <div className="lg:col-span-5">
            <TopographicSpecimen />
          </div>
        </section>

        {/* 3. How It Works — Architectural 3-Column Hairline Band */}
        <section
          id="how-it-works"
          className="scroll-mt-20 border-t border-[var(--border-hairline)] py-16 sm:py-20"
        >
          <div className="mb-10 space-y-2">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--ink-muted)]">
              ARCHITECTURE &amp; WORKFLOW
            </p>
            <h2 className="font-display text-3xl font-medium leading-[1.25] tracking-[-0.02em] text-[var(--ink-primary)] sm:text-4xl">
              How it works
            </h2>
          </div>

          <div className="grid divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)] md:grid-cols-3 md:divide-x md:divide-y-0">
            <div className="py-7 md:py-8 md:pr-8">
              <p className="font-mono text-xs font-medium text-[var(--accent-primary)]">
                01
              </p>
              <h3 className="mt-2.5 font-display text-xl font-medium leading-[1.25] text-[var(--ink-primary)]">
                Structured Courses &amp; Topics
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                Follow ordered modules with reading-time estimates and clear
                progress tracking.
              </p>
            </div>

            <div className="py-7 md:px-8 md:py-8">
              <p className="font-mono text-xs font-medium text-[var(--accent-primary)]">
                02
              </p>
              <h3 className="mt-2.5 font-display text-xl font-medium leading-[1.25] text-[var(--ink-primary)]">
                Editorial Reading &amp; KaTeX
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                Study distraction-free English and Bengali lessons with typeset
                equations, tables, and diagrams.
              </p>
            </div>

            <div className="py-7 md:py-8 md:pl-8">
              <p className="font-mono text-xs font-medium text-[var(--accent-primary)]">
                03
              </p>
              <h3 className="mt-2.5 font-display text-xl font-medium leading-[1.25] text-[var(--ink-primary)]">
                Full-Screen Sandboxed 3D Labs
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                Launch interactive WebGL and HTML5 simulations directly from the
                end of every lesson.
              </p>
            </div>
          </div>
        </section>

        {/* 4. Live Published Courses Showcase (Omitted cleanly when 0 published) */}
        <Suspense fallback={null}>
          <LiveCurriculumSection />
        </Suspense>
      </main>

      {/* 5. Closing Editorial CTA Band + Clean Footer */}
      <section className="border-t border-[var(--border-hairline)] bg-[var(--bg-subtle)]/45">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 px-4 py-12 sm:px-6 md:flex-row md:items-center">
          <div className="space-y-1.5">
            <h2 className="font-display text-2xl font-medium leading-[1.25] tracking-tight text-[var(--ink-primary)] sm:text-3xl">
              Begin reading and simulating.
            </h2>
            <p className="text-sm text-[var(--ink-secondary)]">
              Create an account with Google or email to enter published courses
              and isolated 3D labs.
            </p>
          </div>

          <Suspense
            fallback={
              <div className="flex flex-wrap items-center gap-3">
                <Link href="/register" className={buttonClasses("ink", "lg")}>
                  <span>Create account</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={1.6} />
                </Link>
                <Link
                  href="/login"
                  className={buttonClasses("secondary", "lg")}
                >
                  Sign in
                </Link>
              </div>
            }
          >
            <HeroActions />
          </Suspense>
        </div>
      </section>

      <footer className="border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-6 sm:px-6">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center sm:min-h-0"
          >
            <BrandLogo variant="mark" />
          </Link>

          <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--ink-secondary)] sm:gap-6">
            <a
              href="#how-it-works"
              className="inline-flex min-h-[44px] items-center transition-colors hover:text-[var(--ink-primary)] sm:min-h-0"
            >
              How it works
            </a>
            <Link
              href="/login"
              className="inline-flex min-h-[44px] items-center transition-colors hover:text-[var(--ink-primary)] sm:min-h-0"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="inline-flex min-h-[44px] items-center transition-colors hover:text-[var(--ink-primary)] sm:min-h-0"
            >
              Create account
            </Link>
            <span className="font-mono text-[11px] text-[var(--ink-muted)]">
              &copy; 2026 Pangea Atlas
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
