import { Suspense } from "react";
import Link from "next/link";
import { getServerSession } from "@/lib/auth/session";

async function LandingCtaGroup() {
  const session = await getServerSession();

  if (session) {
    return (
      <div className="flex flex-wrap items-center gap-3">
        <Link
          href="/dashboard"
          className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500"
        >
          Go to Dashboard &rarr;
        </Link>
        {session.isAdmin && (
          <Link
            href="/admin"
            className="rounded-xl border border-zinc-300 bg-white px-5 py-3 text-sm font-semibold text-zinc-800 transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
          >
            Admin Panel
          </Link>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Link
        href="/login"
        className="rounded-xl bg-zinc-900 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
      >
        Sign In
      </Link>
      <Link
        href="/register"
        className="rounded-xl border border-zinc-300 bg-white px-6 py-3 text-sm font-semibold text-zinc-800 transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
      >
        Create Account
      </Link>
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <header className="border-b border-zinc-200 bg-white/80 backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/80">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <Link href="/" className="text-base font-bold tracking-tight">
            Interactive Science &amp; Lab Blog
          </Link>
          <div className="flex items-center gap-3 text-sm">
            <Link
              href="/login"
              className="font-medium text-zinc-600 transition hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-white"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="rounded-lg bg-zinc-900 px-3.5 py-1.5 font-medium text-white transition hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-4 py-16 sm:px-6">
        <div className="max-w-3xl space-y-6">
          <span className="inline-flex items-center rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-900/60 dark:bg-indigo-950/50 dark:text-indigo-300">
            Interactive Educational Blog &amp; 3D Simulation Platform
          </span>

          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Read deep technical lessons.{" "}
            <span className="text-indigo-600 dark:text-indigo-400">
              Experiment inside live 3D labs.
            </span>
          </h1>

          <p className="text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">
            Structured courses combining clear Bengali &amp; English explanations,
            typeset KaTeX mathematics, and interactive full-viewport HTML5 &amp;
            Three.js simulations you can manipulate directly in your browser.
          </p>

          <Suspense
            fallback={
              <div className="flex gap-3">
                <Link
                  href="/login"
                  className="rounded-xl bg-zinc-900 px-6 py-3 text-sm font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="rounded-xl border border-zinc-300 bg-white px-6 py-3 text-sm font-semibold text-zinc-800 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                >
                  Create Account
                </Link>
              </div>
            }
          >
            <LandingCtaGroup />
          </Suspense>
        </div>

        <section className="mt-16 grid gap-5 sm:grid-cols-3">
          <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="text-base font-semibold">Bilingual + KaTeX Lessons</h2>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              Crisp typography tuned for Bengali and English prose alongside sharp mathematical equations and diagrams.
            </p>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="text-base font-semibold">Sandboxed 3D Labs</h2>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              Launch standalone Three.js and physics simulations in an isolated full-viewport runner with one click.
            </p>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="text-base font-semibold">Track Course Progress</h2>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              Pick up right where you left off across modules with automatic completion and lab telemetry.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
