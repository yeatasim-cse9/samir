"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  BookOpen,
  LayoutDashboard,
  Mail,
  Menu,
  Users,
  X,
} from "lucide-react";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { BrandLogo, ThemeToggle } from "@/components/ui";

interface AdminShellProps {
  adminIdentity: string;
  children: ReactNode;
}

const NAV_ITEMS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/courses", label: "Courses", icon: BookOpen, exact: false },
  { href: "/admin/students", label: "Students", icon: Users, exact: false },
  { href: "/admin/messages", label: "Messages", icon: Mail, exact: false },
] as const;

export function AdminShell({ adminIdentity, children }: AdminShellProps) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);

  function renderNavLinks(onNavigate?: () => void) {
    return (
      <nav className="space-y-1">
        {NAV_ITEMS.map((item) => {
          const isActive = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={`flex min-h-[44px] items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150 lg:min-h-0 ${
                isActive
                  ? "border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)]"
                  : "border border-transparent text-[var(--ink-secondary)] hover:bg-[var(--bg-surface)]/70 hover:text-[var(--ink-primary)]"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" strokeWidth={1.6} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      {/* Mobile Header */}
      <header className="flex h-14 items-center justify-between border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-4 lg:hidden">
        <Link
          href="/admin"
          className="flex min-h-[44px] items-center"
        >
          <BrandLogo variant="mark" subtitle="Admin Studio" />
        </Link>

        <div className="flex items-center gap-2">
          <ThemeToggle />

          <button
            type="button"
            onClick={() => setDrawerOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)]"
          >
            {drawerOpen ? (
              <X className="h-4 w-4" strokeWidth={1.6} />
            ) : (
              <Menu className="h-4 w-4" strokeWidth={1.6} />
            )}
          </button>
        </div>
      </header>

      {/* Mobile Collapsible Drawer */}
      {drawerOpen && (
        <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-4 lg:hidden">
          {renderNavLinks(() => setDrawerOpen(false))}
          <div className="mt-4 space-y-2 border-t border-[var(--border-hairline)] pt-4">
            <Link
              href="/dashboard"
              onClick={() => setDrawerOpen(false)}
              className="flex min-h-[44px] items-center justify-between rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--ink-primary)]"
            >
              <span>Student Portal</span>
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.6} />
            </Link>
            <SignOutButton fullWidth />
          </div>
        </div>
      )}

      <div className="flex min-h-screen">
        {/* Fixed 240px Desktop Sidebar */}
        <aside className="hidden w-60 shrink-0 flex-col justify-between border-r border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-4 lg:sticky lg:top-0 lg:flex lg:h-screen">
          <div className="space-y-6">
            <div className="px-2 pt-1">
              <Link
                href="/admin"
                className="flex items-center"
              >
                <BrandLogo variant="mark" subtitle="Admin Studio" />
              </Link>
              <p className="mt-1.5 truncate font-mono text-[11px] text-[var(--ink-muted)]">
                {adminIdentity}
              </p>
            </div>

            {renderNavLinks()}
          </div>

          <div className="space-y-2 border-t border-[var(--border-hairline)] pt-4">
            <ThemeToggle variant="sidebar" />
            <Link
              href="/dashboard"
              className="flex items-center justify-between rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--ink-primary)] transition-colors duration-150 hover:border-[var(--border-strong)]"
            >
              <span>Student Portal</span>
              <ArrowUpRight
                className="h-3.5 w-3.5 text-[var(--ink-secondary)]"
                strokeWidth={1.6}
              />
            </Link>
            <SignOutButton fullWidth />
          </div>
        </aside>

        <main className="min-w-0 flex-1 px-5 py-6 sm:px-8 sm:py-8">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
