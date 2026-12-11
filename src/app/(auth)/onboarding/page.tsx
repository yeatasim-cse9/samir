import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession, getUserProfileByUid } from "@/lib/auth/session";
import { OnboardingForm } from "@/components/auth/OnboardingForm";
import { BrandLogo, Skeleton, ThemeToggle } from "@/components/ui";

async function OnboardingGate() {
  const session = await getServerSession();
  if (!session) {
    redirect("/login");
  }

  const profile = await getUserProfileByUid(session.uid);
  if (profile) {
    redirect(session.isAdmin ? "/admin" : "/dashboard");
  }

  return (
    <OnboardingForm
      email={session.email ?? "your account"}
      isAdmin={session.isAdmin}
    />
  );
}

export default function OnboardingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <header className="h-16 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 sm:px-6">
        <div className="mx-auto flex h-full max-w-5xl items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center sm:min-h-0"
          >
            <BrandLogo variant="mark" />
          </Link>

          <ThemeToggle />
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 sm:p-8">
          <div className="mb-6 space-y-2">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
              STEP 01 &middot; IDENTITY
            </p>
            <h1 className="font-display text-3xl font-medium leading-[1.25] tracking-tight text-[var(--ink-primary)]">
              Claim your handle
            </h1>
            <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
              Reserve a unique username to unlock courses, progress sync, and
              interactive simulations.
            </p>
          </div>

          <Suspense
            fallback={
              <div className="space-y-4 py-2">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-11 w-full" />
                <Skeleton className="h-11 w-full" />
              </div>
            }
          >
            <OnboardingGate />
          </Suspense>
        </div>
      </main>
    </div>
  );
}
