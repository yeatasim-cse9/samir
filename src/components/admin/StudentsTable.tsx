"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import type { SerializedStudent, StudentsPageData } from "@/lib/db/types";
import { Badge, Button, Input, Skeleton } from "@/components/ui";

interface StudentsTableProps {
  initialData: StudentsPageData;
}

export function StudentsTable({ initialData }: StudentsTableProps) {
  const [students, setStudents] = useState<SerializedStudent[]>(
    initialData.students,
  );
  const [totalStudents, setTotalStudents] = useState(initialData.totalStudents);
  const [activeToday, setActiveToday] = useState(initialData.activeToday);
  const [nextCursor, setNextCursor] = useState<string | null>(
    initialData.nextCursor,
  );
  const [hasNextPage, setHasNextPage] = useState(initialData.hasNextPage);
  const [cursorHistory, setCursorHistory] = useState<(string | null)[]>([]);
  const [currentCursor, setCurrentCursor] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [providerFilter, setProviderFilter] = useState<
    "all" | "google" | "password"
  >("all");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadPage(cursor: string | null) {
    setLoading(true);
    setError(null);
    try {
      const qs = cursor ? `?cursor=${encodeURIComponent(cursor)}` : "";
      const res = await fetch(`/api/admin/students${qs}`);
      const payload = (await res.json().catch(() => ({}))) as Partial<
        StudentsPageData & { error?: string }
      >;

      if (!res.ok) {
        setError(payload.error ?? "Failed to load student analytics.");
        return;
      }

      setStudents(payload.students ?? []);
      setTotalStudents(payload.totalStudents ?? 0);
      setActiveToday(payload.activeToday ?? 0);
      setNextCursor(payload.nextCursor ?? null);
      setHasNextPage(Boolean(payload.hasNextPage));
      setCurrentCursor(cursor);
    } finally {
      setLoading(false);
    }
  }

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return students.filter((student) => {
      if (providerFilter !== "all" && student.authProvider !== providerFilter) {
        return false;
      }
      if (!q) return true;
      return (
        student.username.toLowerCase().includes(q) ||
        student.displayName.toLowerCase().includes(q) ||
        student.email.toLowerCase().includes(q)
      );
    });
  }, [providerFilter, searchQuery, students]);

  function handleNextPage() {
    if (!hasNextPage || !nextCursor) return;
    setCursorHistory((prev) => [...prev, currentCursor]);
    void loadPage(nextCursor);
  }

  function handlePrevPage() {
    if (cursorHistory.length === 0) return;
    const prevCursor = cursorHistory[cursorHistory.length - 1] ?? null;
    setCursorHistory((prev) => prev.slice(0, -1));
    void loadPage(prevCursor);
  }

  return (
    <div className="space-y-6">
      <header className="border-b border-[var(--border-hairline)] pb-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
          LEARNER ANALYTICS
        </p>
        <h1 className="mt-1 font-display text-3xl font-medium leading-[1.25] tracking-tight text-[var(--ink-primary)]">
          Students &amp; Activity
        </h1>
        <p className="mt-1 text-sm text-[var(--ink-secondary)]">
          Live count telemetry via Firestore getCountFromServer() and
          cursor-paginated login history.
        </p>
      </header>

      {/* Hairline-divided 2-cell KPI strip */}
      <div className="grid divide-y divide-[var(--border-hairline)] overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] sm:grid-cols-2 sm:divide-x sm:divide-y-0">
        <div className="p-5">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
            TOTAL REGISTERED USERS
          </p>
          <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-[var(--ink-primary)]">
            {totalStudents}
          </p>
        </div>

        <div className="p-5">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
            ACTIVE TODAY
          </p>
          <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-[var(--status-emerald)]">
            {activeToday}
          </p>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-[#BE123C]/25 bg-[#BE123C]/8 px-4 py-3 text-sm text-[#BE123C] dark:border-rose-400/35 dark:bg-rose-500/15 dark:text-rose-300"
        >
          {error}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-sm">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]"
            strokeWidth={1.6}
          />
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter page by username, name, or email..."
            className="pl-10"
          />
        </div>

        <select
          value={providerFilter}
          onChange={(e) =>
            setProviderFilter(e.target.value as "all" | "google" | "password")
          }
          className="h-11 min-h-[44px] w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 text-base text-[var(--ink-primary)] focus:border-[var(--accent-primary)] focus:outline-none sm:w-auto sm:text-sm"
        >
          <option value="all">All Providers</option>
          <option value="google">Google</option>
          <option value="password">Email / Password</option>
        </select>
      </div>

      {/* Mobile stacked cards (< md) */}
      <div className="space-y-3 md:hidden">
        {loading ? (
          [0, 1, 2].map((card) => (
            <div
              key={card}
              className="space-y-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Skeleton className="h-9 w-9 rounded-full" />
                  <div className="space-y-1.5">
                    <Skeleton className="h-4 w-28" />
                    <Skeleton className="h-3 w-20" />
                  </div>
                </div>
                <Skeleton className="h-5 w-16 rounded-full" />
              </div>
              <Skeleton className="h-3.5 w-48" />
            </div>
          ))
        ) : filteredStudents.length === 0 ? (
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-10 text-center text-sm text-[var(--ink-muted)]">
            No matching students on this page.
          </div>
        ) : (
          filteredStudents.map((student) => {
            const initial = (
              student.displayName[0] ||
              student.username[0] ||
              "U"
            ).toUpperCase();

            return (
              <div
                key={student.uid}
                className="space-y-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-subtle)] font-mono text-xs font-semibold text-[var(--ink-primary)]">
                      {initial}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[var(--ink-primary)]">
                        {student.displayName}
                      </p>
                      <p className="truncate font-mono text-xs text-[var(--ink-muted)]">
                        @{student.username}
                      </p>
                    </div>
                  </div>
                  <Badge
                    tone={
                      student.authProvider === "google" ? "cobalt" : "neutral"
                    }
                    className="shrink-0 font-mono text-[10px] uppercase"
                  >
                    {student.authProvider}
                  </Badge>
                </div>

                <p className="truncate text-xs text-[var(--ink-secondary)]">
                  {student.email}
                </p>

                <div className="flex items-center justify-between border-t border-[var(--border-hairline)] pt-2.5 font-mono text-xs tabular-nums text-[var(--ink-secondary)]">
                  <span>{student.loginCount} LOGINS</span>
                  <span>
                    {student.lastLoginAt
                      ? new Date(student.lastLoginAt).toLocaleString(
                          undefined,
                          {
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          },
                        )
                      : "—"}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Desktop data table (md+) */}
      <div className="hidden overflow-x-auto rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] md:block">
        <table className="min-w-full divide-y divide-[var(--border-hairline)] text-sm">
          <thead className="bg-[var(--bg-subtle)]">
            <tr>
              <th className="px-4 py-3 text-left font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Learner
              </th>
              <th className="px-4 py-3 text-left font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Email
              </th>
              <th className="px-4 py-3 text-left font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Provider
              </th>
              <th className="px-4 py-3 text-right font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Logins
              </th>
              <th className="px-4 py-3 text-right font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Last Login
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-hairline)]">
            {loading ? (
              [0, 1, 2, 3, 4].map((row) => (
                <tr key={row}>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <Skeleton className="h-8 w-8 rounded-full" />
                      <div className="space-y-1">
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="h-3 w-16" />
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <Skeleton className="h-4 w-40" />
                  </td>
                  <td className="px-4 py-3.5">
                    <Skeleton className="h-5 w-16 rounded-full" />
                  </td>
                  <td className="px-4 py-3.5">
                    <Skeleton className="ml-auto h-4 w-8" />
                  </td>
                  <td className="px-4 py-3.5">
                    <Skeleton className="ml-auto h-4 w-24" />
                  </td>
                </tr>
              ))
            ) : filteredStudents.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-10 text-center text-sm text-[var(--ink-muted)]"
                >
                  No matching students on this page.
                </td>
              </tr>
            ) : (
              filteredStudents.map((student) => {
                const initial = (
                  student.displayName[0] ||
                  student.username[0] ||
                  "U"
                ).toUpperCase();

                return (
                  <tr
                    key={student.uid}
                    className="transition-colors hover:bg-[var(--bg-subtle)]/55"
                  >
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-subtle)] font-mono text-xs font-semibold text-[var(--ink-primary)]">
                          {initial}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-medium text-[var(--ink-primary)]">
                            {student.displayName}
                          </p>
                          <p className="truncate font-mono text-[11px] text-[var(--ink-muted)]">
                            @{student.username}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-[var(--ink-secondary)]">
                      {student.email}
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge
                        tone={
                          student.authProvider === "google"
                            ? "cobalt"
                            : "neutral"
                        }
                        className="font-mono text-[10px] uppercase"
                      >
                        {student.authProvider}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono tabular-nums text-[var(--ink-primary)]">
                      {student.loginCount}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs tabular-nums text-[var(--ink-secondary)]">
                      {student.lastLoginAt
                        ? new Date(student.lastLoginAt).toLocaleString(
                            undefined,
                            {
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            },
                          )
                        : "—"}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between">
        <Button
          variant="secondary"
          size="sm"
          disabled={loading || cursorHistory.length === 0}
          onClick={handlePrevPage}
        >
          <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.6} />
          <span>Previous</span>
        </Button>

        <span className="font-mono text-xs tabular-nums text-[var(--ink-muted)]">
          PAGE {cursorHistory.length + 1}
        </span>

        <Button
          variant="secondary"
          size="sm"
          disabled={loading || !hasNextPage}
          onClick={handleNextPage}
        >
          <span>Next</span>
          <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.6} />
        </Button>
      </div>
    </div>
  );
}
