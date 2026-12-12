import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LayoutGrid } from "lucide-react";
import { getServerSession, getUserProfileByUid } from "@/lib/auth/session";
import { AuthProvider } from "@/components/auth/AuthProvider";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { BrandLogo, buttonClasses, PageSkeleton, ThemeToggle } from "@/components/ui";

async function StudentLayoutGate({ children }: { children: ReactNode }) {
  const session = await getServerSession();
  if (!session) {
    redirect("/login");
  }

  const profile = await getUserProfileByUid(session.uid);
  if (!profile) {
    redirect("/onboarding");
  }

  const initial = (profile.username[0] ?? "S").toUpperCase();

  return (
    <AuthProvider>
      <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <header className="sticky top-0 z-30 h-14 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/95 backdrop-blur-xs">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-2 px-4 sm:gap-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-6">
            <Link
              href="/dashboard"
              className="flex min-h-[44px] items-center sm:min-h-0"
            >
              <BrandLogo variant="mark" />
            </Link>

            <nav className="hidden items-center gap-1 sm:flex">
              <Link
                href="/dashboard"
                className="rounded-md px-2.5 py-1.5 text-xs font-medium text-[var(--ink-secondary)] transition-colors duration-150 hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
              >
                Courses
              </Link>
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <div className="hidden items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] py-1 pr-3 pl-1.5 sm:inline-flex">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--ink-primary)] font-mono text-[10px] font-semibold text-[var(--bg-canvas)]">
                {initial}
              </span>
              <span className="font-mono text-[11px] font-medium text-[var(--ink-primary)]">
                @{profile.username}
              </span>
            </div>

            <ThemeToggle />

            {session.isAdmin && (
              <Link href="/admin" className={buttonClasses("secondary", "sm")}>
                <LayoutGrid className="h-3.5 w-3.5" strokeWidth={1.6} />
                <span className="hidden sm:inline">Admin Studio</span>
                <span className="sm:hidden">Admin</span>
              </Link>
            )}

            <SignOutButton />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        {children}
      </main>
    </div>
    </AuthProvider>
  );
}

export default function StudentLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--bg-canvas)] px-4 py-8 sm:px-6">
          <div className="mx-auto max-w-6xl">
            <PageSkeleton />
          </div>
        </div>
      }
    >
      <StudentLayoutGate>{children}</StudentLayoutGate>
    </Suspense>
  );
}
