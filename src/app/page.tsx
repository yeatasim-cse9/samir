import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { getServerSession } from "@/lib/auth/session";
import { BrandLogo, buttonClasses, ThemeToggle } from "@/components/ui";

async function TopNavActions() {
  const session = await getServerSession();

  if (session) {
    return (
      <div className="flex items-center gap-2">
        {session.isAdmin && (
          <Link href="/admin" className={buttonClasses("secondary", "sm")}>
            Admin Studio
          </Link>
        )}
        <Link href="/dashboard" className={buttonClasses("ink", "sm")}>
          Dashboard
          <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
        </Link>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Link href="/login" className={buttonClasses("ghost", "sm")}>
        Sign in
      </Link>
      <Link href="/register" className={buttonClasses("primary", "sm")}>
        Create account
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
          Go to Dashboard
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
        Start Reading
        <ArrowRight className="h-4 w-4" strokeWidth={1.6} />
      </Link>
      <Link href="/login" className={buttonClasses("secondary", "lg")}>
        Sign In
      </Link>
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <header className="h-16 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center sm:min-h-0"
          >
            <BrandLogo variant="mark" />
          </Link>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Suspense
              fallback={
                <div className="flex items-center gap-2">
                  <Link href="/login" className={buttonClasses("ghost", "sm")}>
                    Sign in
                  </Link>
                  <Link
                    href="/register"
                    className={buttonClasses("primary", "sm")}
                  >
                    Create account
                  </Link>
                </div>
              }
            >
              <TopNavActions />
            </Suspense>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-4 py-14 sm:px-6 lg:py-20">
        {/* Asymmetric Swiss Hero */}
        <section className="grid items-center gap-12 lg:grid-cols-12">
          <div className="space-y-7 lg:col-span-7">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--ink-secondary)]">
              PANGEA ATLAS &middot; INTERACTIVE EARTH &amp; SCIENCE LABS
            </p>

            <h1 className="font-display text-4xl font-medium tracking-[-0.025em] leading-[1.25] text-[var(--ink-primary)] sm:text-5xl lg:text-6xl">
              Read rigorous theory.
              <br />
              <span className="text-[var(--accent-primary)]">
                Test it inside 3D labs.
              </span>
            </h1>

            <p className="max-w-xl text-base leading-[1.7] text-[var(--ink-secondary)] sm:text-lg">
              Long-form bilingual lessons set in crisp editorial typography and
              typeset KaTeX mathematics, paired with sandboxed HTML5 &amp;
              Three.js laboratories at the bottom of every chapter.
            </p>

            <Suspense
              fallback={
                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href="/register"
                    className={buttonClasses("ink", "lg")}
                  >
                    Start Reading
                    <ArrowRight className="h-4 w-4" strokeWidth={1.6} />
                  </Link>
                  <Link
                    href="/login"
                    className={buttonClasses("secondary", "lg")}
                  >
                    Sign In
                  </Link>
                </div>
              }
            >
              <HeroActions />
            </Suspense>
          </div>

          {/* Specimen Preview Frame: Editorial Surface -> Matte Cinema Lab */}
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              {/* Top Reading Excerpt */}
              <div className="border-b border-[var(--border-hairline)] p-6">
                <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                  <span>TOPIC 02 &middot; MECHANICS</span>
                  <span>8 MIN READ</span>
                </div>
                <h2 className="mt-2.5 font-display text-2xl font-medium leading-[1.25] tracking-tight text-[var(--ink-primary)]">
                  Damped Harmonic Motion
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
                  When restoring force pairs with linear drag, amplitude decays
                  exponentially along the phase envelope:
                </p>
                <div className="mt-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2 font-mono text-xs text-[var(--ink-primary)]">
                  d&sup2;x/dt&sup2; + 2&zeta;&omega;&#8320;(dx/dt) + &omega;&#8320;&sup2;x = 0
                </div>
              </div>

              {/* Bottom Matte Cinema Lab Preview (intentionally Cinema Dark) */}
              <div className="bg-[#0B0F17] p-6 text-[#F8FAFC]">
                <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-[#8E99AB]">
                  <span>WEBGL &middot; SANDBOXED &middot; 60 FPS</span>
                  <span className="text-[#38BDF8]">LAB v2</span>
                </div>

                {/* Minimal Phase-Space Specimen Diagram */}
                <div className="my-4 rounded-xl border border-[#1E2636] bg-[#0F1520] p-4">
                  <svg
                    viewBox="0 0 280 96"
                    className="h-24 w-full"
                    aria-hidden="true"
                  >
                    <line
                      x1="0"
                      y1="48"
                      x2="280"
                      y2="48"
                      stroke="#1E2636"
                      strokeWidth="1"
                    />
                    <line
                      x1="28"
                      y1="8"
                      x2="28"
                      y2="88"
                      stroke="#1E2636"
                      strokeWidth="1"
                    />
                    <path
                      d="M 28 48 Q 48 10 68 48 T 108 48 T 148 48 T 188 48 T 228 48 T 268 48"
                      fill="none"
                      stroke="#60A5FA"
                      strokeWidth="1.75"
                      strokeOpacity="0.45"
                    />
                    <path
                      d="M 28 48 C 42 10, 54 10, 68 48 C 80 78, 94 78, 108 48 C 120 26, 134 26, 148 48 C 160 63, 174 63, 188 48 C 200 39, 214 39, 228 48 C 240 53, 254 53, 268 48"
                      fill="none"
                      stroke="#F8FAFC"
                      strokeWidth="1.75"
                    />
                    <circle cx="68" cy="48" r="3" fill="#60A5FA" />
                    <circle cx="148" cy="48" r="3" fill="#F8FAFC" />
                  </svg>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono text-[11px] text-[#94A3B8]">
                    &zeta; = 0.18 &middot; &omega;&#8320; = 4.2 rad/s
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#F8FAFC]">
                    <CheckCircle2
                      className="h-3.5 w-3.5 text-[#34D399]"
                      strokeWidth={1.6}
                    />
                    Isolated Origin
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Horizontal Numbered Capability Strip */}
        <section className="mt-16 border-t border-[var(--border-hairline)] pt-10">
          <div className="grid gap-8 md:grid-cols-3 md:gap-0 md:divide-x md:divide-[var(--border-hairline)]">
            <div className="md:pr-8">
              <p className="font-mono text-xs font-medium text-[var(--accent-primary)]">
                01
              </p>
              <h3 className="mt-2 font-display text-xl font-medium leading-[1.25] text-[var(--ink-primary)]">
                Deep Readings
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                Optimal 68-character columns tuned for English &amp; Bengali
                prose, structured tables, and KaTeX mathematical derivations.
              </p>
            </div>

            <div className="md:px-8">
              <p className="font-mono text-xs font-medium text-[var(--accent-primary)]">
                02
              </p>
              <h3 className="mt-2 font-display text-xl font-medium leading-[1.25] text-[var(--ink-primary)]">
                Sandboxed 3D Labs
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                Every interactive HTML5 &amp; Three.js simulation runs in an
                opaque-origin iframe with strict CSP and full-viewport controls.
              </p>
            </div>

            <div className="md:pl-8">
              <p className="font-mono text-xs font-medium text-[var(--accent-primary)]">
                03
              </p>
              <h3 className="mt-2 font-display text-xl font-medium leading-[1.25] text-[var(--ink-primary)]">
                Verified Progress
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                Track topic mastery and simulation milestones across every course
                with automatic completion sync.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-6 sm:px-6">
          <Link href="/" className="inline-flex items-center">
            <BrandLogo variant="mark" />
          </Link>
          <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
            Pangea Atlas &middot; Earth, Science &amp; Sandboxed 3D Labs
          </p>
        </div>
      </footer>
    </div>
  );
}
