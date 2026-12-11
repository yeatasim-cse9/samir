"use client";

import { useMemo, useState } from "react";
import type { SerializedStudent, StudentsPageData } from "@/lib/db/types";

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
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Students &amp; Analytics
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Aggregate student counts via Firestore getCountFromServer() and paginated activity logs.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
            Total Registered Users
          </p>
          <p className="mt-2 text-3xl font-bold">{totalStudents}</p>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
            Active Today
          </p>
          <p className="mt-2 text-3xl font-bold text-emerald-600 dark:text-emerald-400">
            {activeToday}
          </p>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
        >
          {error}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Filter current page by username, name, or email..."
          className="w-full max-w-sm rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-sm outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-950"
        />

        <select
          value={providerFilter}
          onChange={(e) =>
            setProviderFilter(e.target.value as "all" | "google" | "password")
          }
          className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none dark:border-zinc-700 dark:bg-zinc-950"
        >
          <option value="all">All Providers</option>
          <option value="google">Google</option>
          <option value="password">Email / Password</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <table className="min-w-full divide-y divide-zinc-200 text-sm dark:divide-zinc-800">
          <thead className="bg-zinc-50 dark:bg-zinc-950/60">
            <tr>
              <th className="px-4 py-3 text-left font-semibold">Username</th>
              <th className="px-4 py-3 text-left font-semibold">Display Name</th>
              <th className="px-4 py-3 text-left font-semibold">Email</th>
              <th className="px-4 py-3 text-left font-semibold">Provider</th>
              <th className="px-4 py-3 text-left font-semibold">Logins</th>
              <th className="px-4 py-3 text-left font-semibold">Last Login</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-zinc-500">
                  Loading students...
                </td>
              </tr>
            ) : filteredStudents.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-zinc-500">
                  No matching students on this page.
                </td>
              </tr>
            ) : (
              filteredStudents.map((student) => (
                <tr key={student.uid}>
                  <td className="px-4 py-3 font-mono text-xs font-medium">
                    @{student.username}
                  </td>
                  <td className="px-4 py-3">{student.displayName}</td>
                  <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                    {student.email}
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium dark:bg-zinc-800">
                      {student.authProvider}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono">{student.loginCount}</td>
                  <td className="px-4 py-3 text-xs text-zinc-500">
                    {student.lastLoginAt
                      ? new Date(student.lastLoginAt).toLocaleString()
                      : "—"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between">
        <button
          type="button"
          disabled={loading || cursorHistory.length === 0}
          onClick={handlePrevPage}
          className="rounded-lg border border-zinc-300 px-4 py-2 text-xs font-medium transition hover:bg-zinc-100 disabled:opacity-40 dark:border-zinc-700 dark:hover:bg-zinc-800"
        >
          &larr; Previous
        </button>
        <span className="text-xs text-zinc-500">
          Page {cursorHistory.length + 1}
        </span>
        <button
          type="button"
          disabled={loading || !hasNextPage}
          onClick={handleNextPage}
          className="rounded-lg border border-zinc-300 px-4 py-2 text-xs font-medium transition hover:bg-zinc-100 disabled:opacity-40 dark:border-zinc-700 dark:hover:bg-zinc-800"
        >
          Next &rarr;
        </button>
      </div>
    </div>
  );
}
