import { Suspense } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Box,
  Layers,
  ShieldCheck,
  Sigma,
  UserCheck,
  Languages,
} from "lucide-react";
import { getServerSession } from "@/lib/auth/session";
import { ContactAdminForm } from "@/components/landing/ContactAdminForm";
import { DisciplineTicker } from "@/components/landing/DisciplineTicker";
import { HeroLabViewport } from "@/components/landing/HeroLabViewport";
import {
  HeaderCoursesLink,
  LiveCurriculumSection,
} from "@/components/landing/LiveCurriculumSection";
import { ScrollReveal } from "@/components/landing/ScrollReveal";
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
        {session.isAdmin ? (
          <Link href="/admin" className={buttonClasses("secondary", "lg")}>
            Open Admin Studio
          </Link>
        ) : (
          <a href="#experience" className={buttonClasses("secondary", "lg")}>
            See how it works
          </a>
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
      <a href="#experience" className={buttonClasses("secondary", "lg")}>
        See how it works
      </a>
    </div>
  );
}

async function ClosingActions() {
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
            Admin Studio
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
      {/* 1. Sticky Editorial Header (64px) */}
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
            className="hidden items-center gap-2 lg:flex"
          >
            <a
              href="#experience"
              className="rounded-md px-3 py-1.5 text-xs font-medium text-[var(--ink-secondary)] transition-colors duration-150 hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
            >
              Experience
            </a>
            <a
              href="#how-it-works"
              className="rounded-md px-3 py-1.5 text-xs font-medium text-[var(--ink-secondary)] transition-colors duration-150 hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
            >
              How it works
            </a>
            <Suspense fallback={null}>
              <HeaderCoursesLink />
            </Suspense>
            <a
              href="#contact"
              className="rounded-md px-3 py-1.5 text-xs font-medium text-[var(--ink-secondary)] transition-colors duration-150 hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
            >
              Contact
            </a>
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

      <main className="w-full flex-1">
        {/* 2. Asymmetric 12-Col Hero */}
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:py-20">
          <div className="space-y-6 lg:col-span-7">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--ink-muted)]">
              PANGEA ATLAS &middot; INTERACTIVE SCIENCE &amp; 3D LABS
            </p>

            <h1 className="font-display text-4xl font-medium leading-[1.08] tracking-[-0.028em] text-[var(--ink-primary)] sm:text-5xl lg:text-[62px]">
              <span className="block overflow-hidden pb-1">
                <span className="hero-mask-line">Read deep theory.</span>
              </span>
              <span className="block overflow-hidden pb-1">
                <span className="hero-mask-line hero-mask-delay-1 text-[var(--accent-primary)]">
                  Step directly inside the 3D lab.
                </span>
              </span>
            </h1>

            <p className="hero-mask-line hero-mask-delay-2 max-w-xl text-base leading-[1.7] text-[var(--ink-secondary)] sm:text-lg">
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
                  <a
                    href="#experience"
                    className={buttonClasses("secondary", "lg")}
                  >
                    See how it works
                  </a>
                </div>
              }
            >
              <HeroActions />
            </Suspense>
          </div>

          <div className="lg:col-span-5">
            <HeroLabViewport />
          </div>
        </section>

        {/* 3. Seamless Discipline Marquee Strip */}
        <DisciplineTicker />

        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          {/* 4. The Threshold Diptych (#experience) */}
          <section id="experience" className="scroll-mt-20 py-16 sm:py-20">
            <ScrollReveal>
              <div className="mb-10 max-w-2xl space-y-2">
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                  THE THRESHOLD DIPTYCH
                </p>
                <h2 className="font-display text-3xl font-medium leading-[1.25] tracking-[-0.02em] text-[var(--ink-primary)] sm:text-4xl">
                  Editorial paper for theory. Cinema dark for experimentation.
                </h2>
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <div className="flex flex-col justify-between rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-7 transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-[var(--border-strong)] sm:p-9">
                  <div className="space-y-4">
                    <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-[var(--ink-secondary)]">
                      <BookOpen className="h-3 w-3" strokeWidth={1.5} />
                      <span>SURFACE 01 &middot; EDITORIAL PAPER</span>
                    </div>
                    <h3 className="font-display text-2xl font-medium leading-[1.25] tracking-tight text-[var(--ink-primary)]">
                      Focused bilingual comprehension
                    </h3>
                    <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                      Chapters open in a calibrated 68-character reading column
                      with English and Bengali prose, typeset KaTeX derivations,
                      GFM data tables, a 2px reading bar, and seamless Light or
                      Dark Studio themes.
                    </p>
                  </div>

                  <ul className="mt-7 space-y-2.5 border-t border-[var(--border-hairline)] pt-5 font-mono text-xs text-[var(--ink-secondary)]">
                    <li>&bull; Newsreader + Hind Siliguri + KaTeX typography</li>
                    <li>&bull; Overflow-safe equations &amp; tables from 320px+</li>
                    <li>&bull; Topic-level completion toggle &amp; pacing</li>
                  </ul>
                </div>

                <div className="flex flex-col justify-between rounded-2xl border border-[#1E2636] bg-[var(--cinema-bg)] p-7 text-[#F8FAFC] transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-[#334155] dark:border-white/15 sm:p-9">
                  <div className="space-y-4">
                    <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-[#60A5FA]">
                      <Box className="h-3 w-3" strokeWidth={1.5} />
                      <span>SURFACE 02 &middot; CINEMA LAB</span>
                    </div>
                    <h3 className="font-display text-2xl font-medium leading-[1.25] tracking-tight text-white">
                      Full-viewport isolated 3D execution
                    </h3>
                    <p className="text-sm leading-relaxed text-[#C2CAD6]">
                      Clicking &ldquo;Enter the Simulation&rdquo; at the bottom
                      of a lesson transitions into a full-viewport 100dvh Cinema
                      Dark stage rendering HTML5 and Three.js labs inside a
                      strict sandboxed iframe.
                    </p>
                  </div>

                  <ul className="mt-7 space-y-2.5 border-t border-white/10 pt-5 font-mono text-xs text-[#94A3B8]">
                    <li>
                      &bull; sandbox=&quot;allow-scripts allow-pointer-lock
                      allow-forms&quot;
                    </li>
                    <li>&bull; Instant reset, fullscreen &amp; safe-area HUD</li>
                    <li>&bull; One-click return directly back to the lesson</li>
                  </ul>
                </div>
              </div>
            </ScrollReveal>
          </section>

          <ScrollReveal variant="hairline" />

          {/* 5. How It Works (#how-it-works) */}
          <section id="how-it-works" className="scroll-mt-20 py-16 sm:py-20">
            <ScrollReveal>
              <div className="mb-10 space-y-2">
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                  WORKFLOW
                </p>
                <h2 className="font-display text-3xl font-medium leading-[1.25] tracking-[-0.02em] text-[var(--ink-primary)] sm:text-4xl">
                  How it works
                </h2>
              </div>
            </ScrollReveal>

            <div className="grid divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)] md:grid-cols-3 md:divide-x md:divide-y-0">
              <ScrollReveal delayMs={0} className="py-7 md:py-8 md:pr-8">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-medium text-[var(--accent-primary)]">
                    01
                  </span>
                  <Layers
                    className="h-4 w-4 text-[var(--ink-muted)]"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                </div>
                <h3 className="mt-3 font-display text-xl font-medium leading-[1.25] text-[var(--ink-primary)]">
                  Choose a structured course
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                  Follow ordered chapters with estimated reading times, clear
                  summaries, and live course completion bars.
                </p>
              </ScrollReveal>

              <ScrollReveal delayMs={80} className="py-7 md:px-8 md:py-8">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-medium text-[var(--accent-primary)]">
                    02
                  </span>
                  <BookOpen
                    className="h-4 w-4 text-[var(--ink-muted)]"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                </div>
                <h3 className="mt-3 font-display text-xl font-medium leading-[1.25] text-[var(--ink-primary)]">
                  Read bilingual theory
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                  Study distraction-free English and Bengali explanations paired
                  with KaTeX equations, diagrams, and clean tables.
                </p>
              </ScrollReveal>

              <ScrollReveal delayMs={160} className="py-7 md:py-8 md:pl-8">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-medium text-[var(--accent-primary)]">
                    03
                  </span>
                  <Box
                    className="h-4 w-4 text-[var(--ink-muted)]"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                </div>
                <h3 className="mt-3 font-display text-xl font-medium leading-[1.25] text-[var(--ink-primary)]">
                  Launch the 3D simulation
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                  Open the topic&apos;s interactive HTML5 or Three.js lab in a
                  sandboxed full-screen runner and track completion.
                </p>
              </ScrollReveal>
            </div>
          </section>

          {/* 6. Live Published Curriculum (Omitted cleanly if 0 published) */}
          <Suspense fallback={null}>
            <LiveCurriculumSection />
          </Suspense>

          <ScrollReveal variant="hairline" />

          {/* 7. Platform Engineering Standards Band (Compact 2x2 Grid) */}
          <section id="standards" className="scroll-mt-20 py-16 sm:py-20">
            <ScrollReveal>
              <div className="mb-10 max-w-2xl space-y-2">
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                  PLATFORM ENGINEERING STANDARDS
                </p>
                <h2 className="font-display text-3xl font-medium leading-[1.25] tracking-[-0.02em] text-[var(--ink-primary)] sm:text-4xl">
                  Built for legibility, isolation, and continuity
                </h2>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-[var(--border-strong)] sm:p-7">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-medium text-[var(--accent-primary)]">
                      01 &middot; BILINGUAL TYPOGRAPHY
                    </span>
                    <Languages
                      className="h-4 w-4 text-[var(--ink-muted)]"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="mt-3 font-display text-xl font-medium leading-[1.25] text-[var(--ink-primary)]">
                    Bilingual English &amp; Bengali editorial typography
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                    Calibrated Newsreader, Plus Jakarta Sans, and Hind Siliguri
                    stacks with generous line height keep Bengali conjuncts and
                    Latin prose crisp across every viewport.
                  </p>
                </div>

                <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-[var(--border-strong)] sm:p-7">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-medium text-[var(--accent-primary)]">
                      02 &middot; MATH &amp; TABLES
                    </span>
                    <Sigma
                      className="h-4 w-4 text-[var(--ink-muted)]"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="mt-3 font-display text-xl font-medium leading-[1.25] text-[var(--ink-primary)]">
                    KaTeX mathematical typesetting &amp; GFM tables
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                    Inline and display LaTeX derivations, chemical notation, and
                    structured Markdown tables scroll cleanly on mobile without
                    horizontal page overflow.
                  </p>
                </div>

                <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-[var(--border-strong)] sm:p-7">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-medium text-[var(--accent-primary)]">
                      03 &middot; SANDBOX SECURITY
                    </span>
                    <ShieldCheck
                      className="h-4 w-4 text-[var(--ink-muted)]"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="mt-3 font-display text-xl font-medium leading-[1.25] text-[var(--ink-primary)]">
                    Isolated sandboxed 3D execution
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                    Versioned HTML5 &amp; Three.js files render strictly inside
                    opaque-origin iframes backed by HTTP Content Security Policy
                    sandbox headers.
                  </p>
                </div>

                <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-[var(--border-strong)] sm:p-7">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-medium text-[var(--accent-primary)]">
                      04 &middot; ACCOUNT CONTINUITY
                    </span>
                    <UserCheck
                      className="h-4 w-4 text-[var(--ink-muted)]"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="mt-3 font-display text-xl font-medium leading-[1.25] text-[var(--ink-primary)]">
                    Progress-tracked accounts with unique @username
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                    Every learner claims an atomic unique @username handle to
                    sync completed topics, resume chapters, and launch labs
                    across devices.
                  </p>
                </div>
              </div>
            </ScrollReveal>
          </section>

          <ScrollReveal variant="hairline" />

          {/* 8. Contact Admin (#contact) */}
          <section id="contact" className="scroll-mt-20 py-16 sm:py-20">
            <ScrollReveal>
              <div className="grid gap-10 lg:grid-cols-12">
                <div className="space-y-4 lg:col-span-5">
                  <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                    DIRECT TO ADMIN STUDIO
                  </p>
                  <h2 className="font-display text-3xl font-medium leading-[1.25] tracking-[-0.02em] text-[var(--ink-primary)] sm:text-4xl">
                    Send a message to the team
                  </h2>
                  <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                    Have a topic you want explained interactively, feedback on a
                    3D simulation, a bug report, or a collaboration idea? Write
                    directly to our Admin Studio inbox.
                  </p>

                  <div className="space-y-2 border-t border-[var(--border-hairline)] pt-5 font-mono text-xs text-[var(--ink-secondary)]">
                    <p>&bull; Course &amp; topic requests</p>
                    <p>&bull; 3D simulation feedback &amp; bug reports</p>
                    <p>&bull; Questions, corrections, or collaboration</p>
                  </div>
                </div>

                <div className="lg:col-span-7">
                  <ContactAdminForm />
                </div>
              </div>
            </ScrollReveal>
          </section>

          <ScrollReveal variant="hairline" />

          {/* 9. Closing Editorial CTA */}
          <section className="py-16 sm:py-20">
            <ScrollReveal>
              <div className="flex flex-col justify-between gap-8 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-7 sm:p-10 lg:flex-row lg:items-center">
                <div className="max-w-xl space-y-2">
                  <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--accent-primary)]">
                    START LEARNING
                  </p>
                  <h2 className="font-display text-3xl font-medium leading-[1.25] tracking-[-0.02em] text-[var(--ink-primary)]">
                    Open your first lesson and step inside the lab.
                  </h2>
                  <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                    Create an account with Google or email, reserve your
                    @username handle, and explore published interactive modules.
                  </p>
                </div>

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
                  <ClosingActions />
                </Suspense>
              </div>
            </ScrollReveal>
          </section>
        </div>
      </main>

      {/* Clean Minimal Footer (Real Routes Only) */}
      <footer className="border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-7 sm:px-6">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center sm:min-h-0"
          >
            <BrandLogo variant="mark" />
          </Link>

          <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--ink-secondary)] sm:gap-6">
            <a
              href="#experience"
              className="inline-flex min-h-[44px] items-center transition-colors hover:text-[var(--ink-primary)] sm:min-h-0"
            >
              Experience
            </a>
            <a
              href="#how-it-works"
              className="inline-flex min-h-[44px] items-center transition-colors hover:text-[var(--ink-primary)] sm:min-h-0"
            >
              How it works
            </a>
            <a
              href="#contact"
              className="inline-flex min-h-[44px] items-center transition-colors hover:text-[var(--ink-primary)] sm:min-h-0"
            >
              Contact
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
