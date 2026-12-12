import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Box, ChevronDown } from "lucide-react";
import { getServerSession } from "@/lib/auth/session";
import { ChapterAnatomy } from "@/components/landing/ChapterAnatomy";
import { ContactAdminForm } from "@/components/landing/ContactAdminForm";
import { DisciplineTicker } from "@/components/landing/DisciplineTicker";
import {
  HeaderCoursesLink,
  LiveCurriculumSection,
} from "@/components/landing/LiveCurriculumSection";
import { ScrollReveal } from "@/components/landing/ScrollReveal";
import { SpotlightCard } from "@/components/landing/SpotlightCard";
import { TopographicSpecimen } from "@/components/landing/TopographicSpecimen";
import { BrandLogo, buttonClasses, ThemeToggle } from "@/components/ui";

const FAQ_ITEMS = [
  {
    q: "How do I create an account and choose a username?",
    a: "Click Create account (or Sign in with Google) to authenticate via Firebase Auth. On your first sign-in, you will reserve a unique @username handle once to unlock course tracking and 3D labs.",
  },
  {
    q: "Do interactive 3D simulations work on phones and tablets?",
    a: "Yes. Every simulation launches inside a full-viewport 100dvh runner supporting touch/orbit controls, instant reset, and safe-area framing across 320px mobile screens through wide desktop displays.",
  },
  {
    q: "Are lessons available in both Bengali and English?",
    a: "Yes. The editorial reader pairs Newsreader and Plus Jakarta Sans with Hind Siliguri and generous 1.25 heading / 1.82 body line-height so Bengali script, English prose, and KaTeX equations render clearly together.",
  },
  {
    q: "How do simulations launch from inside a lesson?",
    a: "Read the lesson theory first, then click the Enter the Simulation portal card at the bottom of the chapter. The interactive lab opens in an isolated sandboxed iframe with a one-click Back to Lesson button.",
  },
  {
    q: "How can I suggest a new course topic or report an issue?",
    a: "Use the Send a Message to Admin form directly below (#contact). Your note is routed to the Admin Studio inbox with your contact email so we can review topic requests, bug reports, or collaboration inquiries.",
  },
] as const;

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
            className="hidden items-center gap-3 lg:flex"
          >
            <a
              href="#how-it-works"
              className="rounded-md px-2.5 py-1.5 text-xs font-medium text-[var(--ink-secondary)] transition-colors duration-150 hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
            >
              How it works
            </a>
            <a
              href="#anatomy"
              className="rounded-md px-2.5 py-1.5 text-xs font-medium text-[var(--ink-secondary)] transition-colors duration-150 hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
            >
              Anatomy
            </a>
            <a
              href="#experience"
              className="rounded-md px-2.5 py-1.5 text-xs font-medium text-[var(--ink-secondary)] transition-colors duration-150 hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
            >
              Experience
            </a>
            <Suspense fallback={null}>
              <HeaderCoursesLink />
            </Suspense>
            <a
              href="#faq"
              className="rounded-md px-2.5 py-1.5 text-xs font-medium text-[var(--ink-secondary)] transition-colors duration-150 hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
            >
              FAQ
            </a>
            <a
              href="#contact"
              className="rounded-md px-2.5 py-1.5 text-xs font-medium text-[var(--ink-secondary)] transition-colors duration-150 hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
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
        {/* 2. Asymmetric Swiss Hero (Masked Editorial Headline Reveal + Living Contours) */}
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:py-20">
          <div className="space-y-6 lg:col-span-7">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--ink-muted)]">
              PANGEA ATLAS &middot; INTERACTIVE SCIENCE &amp; 3D LABS
            </p>

            <h1 className="font-display text-4xl font-medium tracking-[-0.025em] leading-[1.15] text-[var(--ink-primary)] sm:text-5xl lg:text-[60px]">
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

        {/* 3. New Section A — Calm Discipline Ticker Strip */}
        <DisciplineTicker />

        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          {/* 4. How It Works — Architectural 3-Column Hairline Band */}
          <section id="how-it-works" className="scroll-mt-20 py-16 sm:py-20">
            <ScrollReveal>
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
                    Bilingual KaTeX Reading
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                    Study distraction-free English and Bengali lessons with
                    typeset equations, tables, and diagrams.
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
                    Launch interactive WebGL and HTML5 simulations directly from
                    the end of every lesson.
                  </p>
                </div>
              </div>
            </ScrollReveal>
          </section>

          <ScrollReveal variant="hairline" />

          {/* 5. New Section B — Interactive Chapter Anatomy Walkthrough */}
          <section id="anatomy" className="scroll-mt-20 py-16 sm:py-20">
            <ScrollReveal>
              <div className="mb-10 max-w-2xl space-y-2">
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                  CHAPTER ANATOMY
                </p>
                <h2 className="font-display text-3xl font-medium leading-[1.25] tracking-[-0.02em] text-[var(--ink-primary)] sm:text-4xl">
                  Inside every Pangea Atlas topic
                </h2>
              </div>

              <ChapterAnatomy />
            </ScrollReveal>
          </section>

          <ScrollReveal variant="hairline" />

          {/* 6. Two Surfaces, One Seamless Flow */}
          <section id="experience" className="scroll-mt-20 py-16 sm:py-20">
            <ScrollReveal>
              <div className="mb-10 max-w-2xl space-y-2">
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                  TWO SURFACES &middot; ONE SEAMLESS FLOW
                </p>
                <h2 className="font-display text-3xl font-medium leading-[1.25] tracking-[-0.02em] text-[var(--ink-primary)] sm:text-4xl">
                  Editorial paper for theory. Cinema dark for experimentation.
                </h2>
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <SpotlightCard className="flex flex-col justify-between p-7 sm:p-9">
                  <div className="space-y-4">
                    <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-[var(--ink-secondary)]">
                      <BookOpen className="h-3 w-3" strokeWidth={1.6} />
                      <span>SURFACE 01 &middot; EDITORIAL READER</span>
                    </div>
                    <h3 className="font-display text-2xl font-medium leading-[1.25] tracking-tight text-[var(--ink-primary)]">
                      Focused long-form comprehension
                    </h3>
                    <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                      Every chapter opens in an optimal 68-character reading
                      column with English and Bengali typography, typeset KaTeX
                      formulas, clean tables, a 2px scroll progress bar, and
                      instant Light or Dark Studio themes.
                    </p>
                  </div>

                  <ul className="mt-7 space-y-2.5 border-t border-[var(--border-hairline)] pt-5 font-mono text-xs text-[var(--ink-secondary)]">
                    <li>&bull; Newsreader + Hind Siliguri + KaTeX rendering</li>
                    <li>&bull; Overflow-safe math &amp; tables from 320px+</li>
                    <li>&bull; One-click topic completion tracking</li>
                  </ul>
                </SpotlightCard>

                <div className="flex flex-col justify-between rounded-2xl border border-[#1E2636] bg-[#0B111E] p-7 text-[#F8FAFC] dark:border-white/15 sm:p-9">
                  <div className="space-y-4">
                    <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-[#60A5FA]">
                      <Box className="h-3 w-3" strokeWidth={1.6} />
                      <span>SURFACE 02 &middot; CINEMA CARBON LAB</span>
                    </div>
                    <h3 className="font-display text-2xl font-medium leading-[1.25] tracking-tight text-white">
                      Full-viewport sandboxed 3D execution
                    </h3>
                    <p className="text-sm leading-relaxed text-[#C2CAD6]">
                      Stepping into a simulation transitions immediately into a
                      distraction-free 100dvh Cinema Dark stage. Manipulate WebGL
                      and HTML5 experiments in an opaque-origin sandbox with
                      instant reset and fullscreen controls.
                    </p>
                  </div>

                  <ul className="mt-7 space-y-2.5 border-t border-white/10 pt-5 font-mono text-xs text-[#94A3B8]">
                    <li>&bull; Strict iframe sandbox + HTTP CSP isolation</li>
                    <li>&bull; Zero-flash dark loader &amp; safe-area HUD</li>
                    <li>&bull; Direct return path back to the lesson</li>
                  </ul>
                </div>
              </div>
            </ScrollReveal>
          </section>

          {/* 7. Live Published Curriculum (Omitted cleanly when 0 published courses exist) */}
          <Suspense fallback={null}>
            <LiveCurriculumSection />
          </Suspense>

          <ScrollReveal variant="hairline" />

          {/* 8. New Section C — Built for Students & Educators */}
          <section id="who-its-for" className="scroll-mt-20 py-16 sm:py-20">
            <ScrollReveal>
              <div className="mb-10 max-w-2xl space-y-2">
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                  BUILT FOR BOTH SIDES OF THE LAB
                </p>
                <h2 className="font-display text-3xl font-medium leading-[1.25] tracking-[-0.02em] text-[var(--ink-primary)] sm:text-4xl">
                  Built for students &amp; educators
                </h2>
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <SpotlightCard className="p-7 sm:p-9">
                  <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--accent-primary)]">
                    FOR STUDENTS
                  </p>
                  <h3 className="mt-2.5 font-display text-2xl font-medium leading-[1.25] text-[var(--ink-primary)]">
                    Read without clutter, simulate on any screen
                  </h3>
                  <ul className="mt-5 space-y-3 border-t border-[var(--border-hairline)] pt-5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                    <li>
                      &bull; Distraction-free English &amp; Bengali reading with
                      typeset KaTeX formulas
                    </li>
                    <li>
                      &bull; Mobile-ready 3D simulations with touch/orbit
                      controls and fullscreen HUD
                    </li>
                    <li>
                      &bull; Topic-level completion tracking across every
                      published course
                    </li>
                    <li>
                      &bull; Instant Light Editorial Daylight &amp; Dark Studio
                      theme switching
                    </li>
                  </ul>
                </SpotlightCard>

                <SpotlightCard className="p-7 sm:p-9">
                  <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--accent-primary)]">
                    FOR EDUCATORS &amp; AUTHORS
                  </p>
                  <h3 className="mt-2.5 font-display text-2xl font-medium leading-[1.25] text-[var(--ink-primary)]">
                    Author lessons and ship 3D labs in one studio
                  </h3>
                  <ul className="mt-5 space-y-3 border-t border-[var(--border-hairline)] pt-5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                    <li>
                      &bull; Split-pane Markdown &amp; KaTeX Studio with direct
                      image uploads
                    </li>
                    <li>
                      &bull; Drag-and-drop standalone{" "}
                      <span className="font-mono">.html</span> uploader with
                      pre-flight linter &amp; versioned rollback
                    </li>
                    <li>
                      &bull; Real-time student count &amp; login telemetry
                      dashboard
                    </li>
                    <li>
                      &bull; Built-in Audience Inbox to triage feedback and
                      topic requests
                    </li>
                  </ul>
                </SpotlightCard>
              </div>
            </ScrollReveal>
          </section>

          <ScrollReveal variant="hairline" />

          {/* 9. Platform Craft & Capabilities */}
          <section id="capabilities" className="scroll-mt-20 py-16 sm:py-20">
            <ScrollReveal>
              <div className="mb-10 max-w-2xl space-y-2">
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                  BUILT FOR RELIABILITY
                </p>
                <h2 className="font-display text-3xl font-medium leading-[1.25] tracking-[-0.02em] text-[var(--ink-primary)] sm:text-4xl">
                  Platform craft &amp; capabilities
                </h2>
              </div>

              <div className="grid divide-y divide-[var(--border-hairline)] overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] sm:grid-cols-2 sm:divide-x sm:divide-y-0">
                <div className="border-b border-[var(--border-hairline)] p-6 sm:p-8">
                  <p className="font-mono text-[11px] text-[var(--accent-primary)]">
                    01 &middot; TYPOGRAPHY
                  </p>
                  <h3 className="mt-2 font-display text-xl font-medium leading-[1.25] text-[var(--ink-primary)]">
                    Bilingual Bengali + English Typography
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                    Generous heading line-height (1.25) and calibrated Hind
                    Siliguri fallback ensure Bengali conjuncts and matras remain
                    sharp on every viewport.
                  </p>
                </div>

                <div className="border-b border-[var(--border-hairline)] p-6 sm:p-8">
                  <p className="font-mono text-[11px] text-[var(--accent-primary)]">
                    02 &middot; ISOLATION
                  </p>
                  <h3 className="mt-2 font-display text-xl font-medium leading-[1.25] text-[var(--ink-primary)]">
                    Strict Sandboxed Simulation Security
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                    Simulations run in opaque-origin iframes protected by HTTP
                    Content Security Policy headers and zero inline HTML
                    injection.
                  </p>
                </div>

                <div className="border-b border-[var(--border-hairline)] p-6 sm:border-b-0 sm:p-8">
                  <p className="font-mono text-[11px] text-[var(--accent-primary)]">
                    03 &middot; ERGONOMICS
                  </p>
                  <h3 className="mt-2 font-display text-xl font-medium leading-[1.25] text-[var(--ink-primary)]">
                    Zero-Lag Mobile &amp; Desktop Support
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                    Engineered from 320px phones to 2560px monitors with 44px+
                    mobile touch targets, overflow-safe tables, and instant
                    skeleton loaders.
                  </p>
                </div>

                <div className="p-6 sm:p-8">
                  <p className="font-mono text-[11px] text-[var(--accent-primary)]">
                    04 &middot; CONTINUITY
                  </p>
                  <h3 className="mt-2 font-display text-xl font-medium leading-[1.25] text-[var(--ink-primary)]">
                    Topic-Level Progress Tracking
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                    Track completed chapters and launched laboratories per
                    course so you always resume exactly where you left off.
                  </p>
                </div>
              </div>
            </ScrollReveal>
          </section>

          <ScrollReveal variant="hairline" />

          {/* 10. New Section D — Engineering & Learning Standards Band */}
          <section id="standards" className="scroll-mt-20 py-16 sm:py-20">
            <ScrollReveal>
              <div className="mb-10 max-w-2xl space-y-2">
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                  ARCHITECTURAL MANIFESTO
                </p>
                <h2 className="font-display text-3xl font-medium leading-[1.25] tracking-[-0.02em] text-[var(--ink-primary)] sm:text-4xl">
                  Engineering &amp; learning standards
                </h2>
              </div>

              <div className="grid divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)] md:grid-cols-3 md:divide-x md:divide-y-0">
                <div className="py-7 md:py-8 md:pr-8">
                  <p className="font-mono text-[11px] font-semibold tracking-wider text-[var(--accent-primary)]">
                    STD 01
                  </p>
                  <h3 className="mt-2.5 font-display text-xl font-medium leading-[1.25] text-[var(--ink-primary)]">
                    Sandboxed Lab Isolation
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                    Uploaded simulations execute in versioned object storage
                    behind double-layer sandbox flags and strict CSP headers,
                    keeping student accounts and cookies completely isolated.
                  </p>
                </div>

                <div className="py-7 md:px-8 md:py-8">
                  <p className="font-mono text-[11px] font-semibold tracking-wider text-[var(--accent-primary)]">
                    STD 02
                  </p>
                  <h3 className="mt-2.5 font-display text-xl font-medium leading-[1.25] text-[var(--ink-primary)]">
                    Bilingual First &middot; EN &amp; বাংলা
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                    Font stacks, line heights, and KaTeX blocks are tuned from
                    first principles so Bengali terminology, Latin prose, and
                    mathematical derivations read seamlessly side by side.
                  </p>
                </div>

                <div className="py-7 md:py-8 md:pl-8">
                  <p className="font-mono text-[11px] font-semibold tracking-wider text-[var(--accent-primary)]">
                    STD 03
                  </p>
                  <h3 className="mt-2.5 font-display text-xl font-medium leading-[1.25] text-[var(--ink-primary)]">
                    Built for Mobile &amp; Low-Bandwidth Speed
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                    Zero client auth bloat on public routes, immutable asset
                    caching, and GPU-only CSS transitions deliver fast first
                    paint on everyday connections.
                  </p>
                </div>
              </div>
            </ScrollReveal>
          </section>

          <ScrollReveal variant="hairline" />

          {/* 11. Frequently Asked Questions — Pure Semantic <details>/<summary> */}
          <section id="faq" className="scroll-mt-20 py-16 sm:py-20">
            <ScrollReveal>
              <div className="grid gap-10 lg:grid-cols-12">
                <div className="space-y-2 lg:col-span-4">
                  <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                    QUESTIONS &amp; ANSWERS
                  </p>
                  <h2 className="font-display text-3xl font-medium leading-[1.25] tracking-[-0.02em] text-[var(--ink-primary)] sm:text-4xl">
                    Frequently asked questions
                  </h2>
                  <p className="pt-1 text-sm leading-relaxed text-[var(--ink-secondary)]">
                    Everything you need to know about navigating lessons, math
                    rendering, and 3D laboratories.
                  </p>
                </div>

                <div className="divide-y divide-[var(--border-hairline)] overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] lg:col-span-8">
                  {FAQ_ITEMS.map((item) => (
                    <details key={item.q} className="group">
                      <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-subtle)]/60 sm:px-6 [&::-webkit-details-marker]:hidden">
                        <span>{item.q}</span>
                        <ChevronDown
                          className="h-4 w-4 shrink-0 text-[var(--ink-muted)] transition-transform duration-150 group-open:rotate-180 group-open:text-[var(--ink-primary)]"
                          strokeWidth={1.6}
                        />
                      </summary>
                      <div className="px-5 pb-5 text-sm leading-relaxed text-[var(--ink-secondary)] sm:px-6">
                        {item.a}
                      </div>
                    </details>
                  ))}
                </div>
              </div>
            </ScrollReveal>
          </section>

          <ScrollReveal variant="hairline" />

          {/* 12. Send a Message to Admin */}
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
        </div>
      </main>

      {/* Clean Minimal Footer */}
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
              href="#how-it-works"
              className="inline-flex min-h-[44px] items-center transition-colors hover:text-[var(--ink-primary)] sm:min-h-0"
            >
              How it works
            </a>
            <a
              href="#anatomy"
              className="inline-flex min-h-[44px] items-center transition-colors hover:text-[var(--ink-primary)] sm:min-h-0"
            >
              Anatomy
            </a>
            <a
              href="#standards"
              className="inline-flex min-h-[44px] items-center transition-colors hover:text-[var(--ink-primary)] sm:min-h-0"
            >
              Standards
            </a>
            <a
              href="#faq"
              className="inline-flex min-h-[44px] items-center transition-colors hover:text-[var(--ink-primary)] sm:min-h-0"
            >
              FAQ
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
