import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth/session";
import { SignOutButton } from "@/components/auth/SignOutButton";

async function AdminLayoutGate({ children }: { children: ReactNode }) {
  const session = await getServerSession();
  if (!session) {
    redirect("/login");
  }
  if (!session.isAdmin) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <div className="mx-auto flex min-h-screen max-w-7xl flex-col lg:flex-row">
        <aside className="w-full shrink-0 border-b border-zinc-200 bg-white p-5 lg:w-64 lg:border-r lg:border-b-0 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="mb-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Admin Studio
            </p>
            <h2 className="mt-1 text-lg font-bold tracking-tight">
              Control Panel
            </h2>
            <p className="mt-0.5 truncate text-xs text-zinc-500 dark:text-zinc-400">
              {session.email ?? session.uid}
            </p>
          </div>

          <nav className="flex flex-wrap gap-2 lg:flex-col">
            <Link
              href="/admin"
              className="rounded-lg px-3 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              Overview
            </Link>
            <Link
              href="/admin/courses"
              className="rounded-lg px-3 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              Courses &amp; Labs
            </Link>
            <Link
              href="/admin/students"
              className="rounded-lg px-3 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              Students &amp; Analytics
            </Link>
          </nav>

          <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-zinc-200 pt-4 lg:flex-col lg:items-stretch dark:border-zinc-800">
            <Link
              href="/dashboard"
              className="rounded-lg border border-zinc-300 px-3 py-2 text-center text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              View Student Portal
            </Link>
            <SignOutButton />
          </div>
        </aside>

        <main className="min-w-0 flex-1 p-5 sm:p-8">{children}</main>
      </div>
    </div>
  );
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-zinc-50 text-sm text-zinc-500 dark:bg-zinc-950">
          Verifying admin privileges...
        </div>
      }
    >
      <AdminLayoutGate>{children}</AdminLayoutGate>
    </Suspense>
  );
}
