import { BrandLogo } from "./BrandLogo";

interface SkeletonProps {
  className?: string;
  tone?: "default" | "cinema";
}

export function Skeleton({
  className = "",
  tone = "default",
}: SkeletonProps) {
  const shimmerClass =
    tone === "cinema" ? "skeleton-shimmer-cinema" : "skeleton-shimmer";

  return (
    <div
      aria-hidden="true"
      className={`rounded-lg ${shimmerClass} ${className}`}
    />
  );
}

interface SkeletonTextProps {
  lines?: number;
  lastWidth?: string;
  className?: string;
  lineClassName?: string;
}

export function SkeletonText({
  lines = 3,
  lastWidth = "w-3/4",
  className = "",
  lineClassName = "h-4",
}: SkeletonTextProps) {
  const widths = ["w-full", "w-[96%]", "w-[92%]", "w-[88%]"] as const;

  return (
    <div className={`space-y-2.5 ${className}`} aria-hidden="true">
      {Array.from({ length: lines }).map((_, idx) => {
        const isLast = idx === lines - 1 && lines > 1;
        const widthCls = isLast
          ? lastWidth
          : widths[idx % widths.length] ?? "w-full";
        return <Skeleton key={idx} className={`${lineClassName} ${widthCls}`} />;
      })}
    </div>
  );
}

interface SkeletonCardProps {
  hasMedia?: boolean;
  className?: string;
}

export function SkeletonCard({
  hasMedia = false,
  className = "",
}: SkeletonCardProps) {
  return (
    <div
      aria-hidden="true"
      className={`flex flex-col overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] ${className}`}
    >
      {hasMedia && (
        <Skeleton className="h-44 w-full rounded-none border-b border-[var(--border-hairline)]" />
      )}
      <div className="flex flex-1 flex-col justify-between p-6">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-3 w-16" />
          </div>
          <Skeleton className="h-7 w-4/5" />
          <SkeletonText lines={2} lastWidth="w-2/3" lineClassName="h-3.5" />
        </div>

        <div className="mt-7 space-y-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-3 w-8" />
            </div>
            <Skeleton className="h-[3px] w-full rounded-full" />
          </div>
          <div className="flex items-center justify-between border-t border-[var(--border-hairline)] pt-4">
            <Skeleton className="h-3.5 w-20" />
            <Skeleton className="h-4 w-4 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="space-y-6 py-4" aria-hidden="true">
      <Skeleton className="h-24 w-full rounded-xl" />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </div>
    </div>
  );
}

export function StudentDashboardSkeleton() {
  return (
    <div className="space-y-10" aria-busy="true" aria-label="Loading dashboard">
      {/* Masthead + 3 Stat Cells */}
      <section className="flex flex-col justify-between gap-6 border-b border-[var(--border-hairline)] pb-8 lg:flex-row lg:items-end">
        <div className="space-y-3">
          <Skeleton className="h-3 w-48" />
          <Skeleton className="h-10 w-72 max-w-full sm:w-96" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </div>

        <div className="grid grid-cols-3 divide-x divide-[var(--border-hairline)] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          {[0, 1, 2].map((cell) => (
            <div key={cell} className="min-w-0 space-y-2 px-3 py-3 sm:px-5">
              <Skeleton className="h-2.5 w-14" />
              <Skeleton className="h-6 w-12" />
            </div>
          ))}
        </div>
      </section>

      {/* 3-Card Course Grid */}
      <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </section>
    </div>
  );
}

export function CourseSyllabusSkeleton() {
  return (
    <div className="space-y-8" aria-busy="true" aria-label="Loading course syllabus">
      <div className="flex items-center gap-2">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-3 w-2" />
        <Skeleton className="h-3 w-36" />
      </div>

      {/* Course Header + Progress Card */}
      <section className="flex flex-col justify-between gap-6 border-b border-[var(--border-hairline)] pb-8 lg:flex-row lg:items-end">
        <div className="max-w-2xl flex-1 space-y-3">
          <Skeleton className="h-10 w-3/4" />
          <SkeletonText lines={2} lastWidth="w-2/3" lineClassName="h-4" />
        </div>

        <div className="w-full shrink-0 space-y-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 lg:w-64">
          <div className="flex items-center justify-between">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-3 w-8" />
          </div>
          <Skeleton className="h-[3px] w-full rounded-full" />
        </div>
      </section>

      {/* 5 Numbered Syllabus Rows */}
      <section className="space-y-3">
        <Skeleton className="h-3 w-44" />
        <div className="divide-y divide-[var(--border-hairline)] overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          {[0, 1, 2, 3, 4].map((row) => (
            <div
              key={row}
              className="flex items-center justify-between gap-4 px-5 py-4 sm:px-6 sm:py-5"
            >
              <div className="flex min-w-0 flex-1 items-center gap-4">
                <Skeleton className="h-4 w-6 shrink-0" />
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex items-center gap-2">
                    <Skeleton className="h-5 w-52 max-w-full" />
                    {row % 2 === 0 && <Skeleton className="h-5 w-14 rounded-full" />}
                  </div>
                  <Skeleton className="h-3.5 w-3/4 max-w-md" />
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-4">
                <Skeleton className="hidden h-3 w-12 sm:block" />
                <Skeleton className="h-5 w-5 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export function TopicReaderSkeleton() {
  return (
    <div
      className="mx-auto min-w-0 max-w-[700px] space-y-8"
      aria-busy="true"
      aria-label="Loading lesson"
    >
      <div className="flex items-center gap-2">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-3 w-2" />
        <Skeleton className="h-3 w-28" />
        <Skeleton className="h-3 w-2" />
        <Skeleton className="h-3 w-32" />
      </div>

      {/* Editorial Title Header */}
      <header className="space-y-4 border-b border-[var(--border-hairline)] pb-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1 space-y-3">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-10 w-4/5" />
            <Skeleton className="h-4 w-3/4" />
          </div>
          <Skeleton className="h-11 w-36 sm:h-9" />
        </div>
      </header>

      {/* Editorial Paragraph Sheet */}
      <section className="space-y-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-10">
        <Skeleton className="h-8 w-2/3" />
        <SkeletonText lines={4} lastWidth="w-4/5" />
        <Skeleton className="h-24 w-full rounded-xl" />
        <SkeletonText lines={3} lastWidth="w-2/3" />
      </section>

      {/* Cinema Dark Simulation Portal Skeleton */}
      <section className="rounded-2xl border border-[#1E2636] bg-[#0B0F17] p-7 sm:p-9">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div className="w-full flex-1 space-y-3">
            <Skeleton tone="cinema" className="h-3 w-52" />
            <Skeleton tone="cinema" className="h-8 w-64 max-w-full" />
            <Skeleton tone="cinema" className="h-4 w-80 max-w-full" />
          </div>
          <Skeleton tone="cinema" className="h-11 w-44 shrink-0" />
        </div>
      </section>
    </div>
  );
}

export function SimulationStageSkeleton() {
  return (
    <div
      className="flex h-[100dvh] w-full flex-col bg-[#0B0F17] pb-[env(safe-area-inset-bottom)] text-[#F8FAFC]"
      aria-busy="true"
      aria-label="Loading interactive 3D simulation"
    >
      <header className="flex min-h-12 shrink-0 items-center justify-between gap-3 border-b border-white/10 bg-[#0B0F17] px-3 py-1 sm:h-11 sm:min-h-0 sm:px-4 sm:py-0">
        <div className="flex items-center gap-3">
          <Skeleton tone="cinema" className="h-8 w-28 sm:h-7" />
          <Skeleton tone="cinema" className="hidden h-3.5 w-px sm:block" />
          <Skeleton tone="cinema" className="h-3.5 w-36" />
        </div>
        <div className="flex items-center gap-1.5">
          <Skeleton tone="cinema" className="h-9 w-9 sm:h-7 sm:w-16" />
          <Skeleton tone="cinema" className="h-9 w-9 sm:h-7 sm:w-24" />
        </div>
      </header>

      <div className="flex flex-1 flex-col items-center justify-center gap-4 bg-[#0B0F17] px-4 text-center">
        <BrandLogo variant="full" size="sm" />
        <div className="flex items-center gap-2.5">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/20 border-t-white" />
          <p className="font-mono text-[11px] uppercase tracking-widest text-[#94A3B8]">
            Loading Interactive 3D Lab...
          </p>
        </div>
      </div>
    </div>
  );
}

export function AdminOverviewSkeleton() {
  return (
    <div className="space-y-8" aria-busy="true" aria-label="Loading admin overview">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-hairline)] pb-6">
        <div className="space-y-2.5">
          <Skeleton className="h-3 w-32" />
          <Skeleton className="h-9 w-56" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </div>
        <div className="flex gap-2.5">
          <Skeleton className="h-10 w-36" />
          <Skeleton className="h-10 w-36" />
        </div>
      </header>

      <section className="grid divide-y divide-[var(--border-hairline)] overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-5 lg:divide-x">
        {[0, 1, 2, 3, 4].map((cell) => (
          <div key={cell} className="space-y-3 p-6">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-9 w-16" />
            <Skeleton className="h-3 w-24" />
          </div>
        ))}
      </section>

      <section className="grid gap-5 md:grid-cols-3">
        {[0, 1, 2].map((card) => (
          <div
            key={card}
            className="flex items-center justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6"
          >
            <div className="flex-1 space-y-2.5">
              <Skeleton className="h-2.5 w-28" />
              <Skeleton className="h-6 w-64 max-w-full" />
              <Skeleton className="h-4 w-72 max-w-full" />
            </div>
            <Skeleton className="h-4 w-4 rounded-full" />
          </div>
        ))}
      </section>
    </div>
  );
}

export function AdminListSkeleton({ isDetail = false }: { isDetail?: boolean }) {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading list">
      <header className="space-y-3 border-b border-[var(--border-hairline)] pb-6">
        {isDetail && (
          <div className="flex items-center gap-2">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-3 w-2" />
            <Skeleton className="h-3 w-32" />
          </div>
        )}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-9 w-56" />
            <Skeleton className="h-4 w-72 max-w-full" />
          </div>
          <Skeleton className="h-10 w-32" />
        </div>
      </header>

      <div className="overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <div className="hidden grid-cols-12 border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-5 py-2.5 md:grid">
          <Skeleton className="col-span-1 h-3 w-8" />
          <Skeleton className="col-span-5 h-3 w-20" />
          <Skeleton className="col-span-2 h-3 w-14" />
          <Skeleton className="col-span-1 h-3 w-10" />
          <Skeleton className="col-span-3 ml-auto h-3 w-16" />
        </div>

        <div className="divide-y divide-[var(--border-hairline)]">
          {[0, 1, 2, 3].map((row) => (
            <div key={row} className="px-5 py-4">
              {/* Mobile card skeleton (< md) */}
              <div className="space-y-3 md:hidden">
                <div className="flex items-center justify-between">
                  <Skeleton className="h-3 w-28" />
                  <Skeleton className="h-3 w-16" />
                </div>
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-3 w-32" />
                <div className="flex gap-2 pt-1">
                  <Skeleton className="h-11 w-20" />
                  <Skeleton className="h-11 w-16" />
                  <Skeleton className="ml-auto h-11 w-24" />
                </div>
              </div>

              {/* Desktop row skeleton (md+) */}
              <div className="hidden items-center gap-4 md:grid md:grid-cols-12">
                <Skeleton className="col-span-1 h-3.5 w-6" />
                <div className="col-span-5 space-y-1.5">
                  <Skeleton className="h-4 w-48" />
                  <Skeleton className="h-3 w-32" />
                </div>
                <Skeleton className="col-span-2 h-4 w-16" />
                <Skeleton className="col-span-1 h-4 w-8" />
                <div className="col-span-3 flex justify-end gap-1.5">
                  <Skeleton className="h-8 w-16" />
                  <Skeleton className="h-8 w-14" />
                  <Skeleton className="h-8 w-20" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AdminTopicStudioSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading topic studio">
      {/* Sticky Action Bar Skeleton */}
      <div className="-mx-5 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-5 py-3 sm:-mx-8 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Skeleton className="h-8 w-28" />
            <Skeleton className="h-6 w-48" />
          </div>
          <div className="flex items-center gap-2.5">
            <Skeleton className="h-8 w-24" />
            <Skeleton className="h-8 w-32" />
          </div>
        </div>
      </div>

      {/* Metadata Card Skeleton */}
      <div className="space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-3 w-32" />
          <Skeleton className="h-3 w-24" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Skeleton className="h-11 sm:col-span-2" />
          <Skeleton className="h-11" />
          <div className="grid grid-cols-2 gap-3">
            <Skeleton className="h-11" />
            <Skeleton className="h-11" />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <Skeleton className="h-11 sm:col-span-2" />
          <Skeleton className="h-11" />
        </div>
      </div>

      {/* Split-Pane Editor / Preview Skeleton */}
      <div className="overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <div className="flex items-center justify-between border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-5 py-3">
          <Skeleton className="h-8 w-44" />
          <Skeleton className="h-8 w-28" />
        </div>
        <div className="grid lg:grid-cols-2 lg:divide-x lg:divide-[var(--border-hairline)]">
          <div className="space-y-3 p-5">
            <Skeleton className="h-5 w-1/2" />
            <SkeletonText lines={6} lastWidth="w-2/3" lineClassName="h-4" />
          </div>
          <div className="hidden space-y-4 p-6 lg:block">
            <Skeleton className="h-7 w-2/3" />
            <SkeletonText lines={5} lastWidth="w-3/4" lineClassName="h-4" />
          </div>
        </div>
      </div>

      {/* Simulation Asset Card Skeleton */}
      <div className="space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-3 w-40" />
            <Skeleton className="h-6 w-44" />
          </div>
          <Skeleton className="h-8 w-36" />
        </div>
        <Skeleton className="h-40 w-full rounded-xl" />
      </div>
    </div>
  );
}

export function AdminStudentsSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading students">
      <header className="space-y-2 border-b border-[var(--border-hairline)] pb-6">
        <Skeleton className="h-3 w-36" />
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </header>

      <div className="grid divide-y divide-[var(--border-hairline)] overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] sm:grid-cols-2 sm:divide-x sm:divide-y-0">
        {[0, 1].map((cell) => (
          <div key={cell} className="space-y-2 p-5">
            <Skeleton className="h-3 w-36" />
            <Skeleton className="h-8 w-14" />
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Skeleton className="h-11 w-full max-w-sm" />
        <Skeleton className="h-11 w-full sm:w-40" />
      </div>

      {/* Mobile card skeletons (< md) */}
      <div className="space-y-3 md:hidden">
        {[0, 1, 2].map((card) => (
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
            <div className="flex justify-between border-t border-[var(--border-hairline)] pt-2.5">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-3 w-24" />
            </div>
          </div>
        ))}
      </div>

      {/* Desktop table skeletons (md+) */}
      <div className="hidden overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] md:block">
        <div className="grid grid-cols-5 gap-4 border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-4 py-3">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-3 w-16" />
          <Skeleton className="ml-auto h-3 w-14" />
          <Skeleton className="ml-auto h-3 w-20" />
        </div>
        <div className="divide-y divide-[var(--border-hairline)]">
          {[0, 1, 2, 3, 4].map((row) => (
            <div key={row} className="grid grid-cols-5 items-center gap-4 px-4 py-3.5">
              <div className="flex items-center gap-3">
                <Skeleton className="h-8 w-8 rounded-full" />
                <div className="space-y-1">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-3 w-16" />
                </div>
              </div>
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-5 w-16 rounded-full" />
              <Skeleton className="ml-auto h-4 w-8" />
              <Skeleton className="ml-auto h-4 w-24" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AdminMessagesSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading messages">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-hairline)] pb-6">
        <div className="space-y-2">
          <Skeleton className="h-3 w-32" />
          <Skeleton className="h-9 w-40" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </div>
        <Skeleton className="h-6 w-24 rounded-full" />
      </header>

      <Skeleton className="h-10 w-80 max-w-full" />

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="divide-y divide-[var(--border-hairline)] overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] lg:col-span-5">
          {[0, 1, 2, 3].map((row) => (
            <div key={row} className="space-y-2 p-4">
              <div className="flex items-center justify-between">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-5 w-16 rounded-full" />
              </div>
              <Skeleton className="h-3.5 w-48 max-w-full" />
              <Skeleton className="h-3 w-36" />
            </div>
          ))}
        </div>

        <div className="space-y-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 lg:col-span-7">
          <div className="space-y-2 border-b border-[var(--border-hairline)] pb-5">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-7 w-64 max-w-full" />
            <Skeleton className="h-3.5 w-48" />
          </div>
          <SkeletonText lines={4} lastWidth="w-2/3" />
          <div className="flex gap-2 border-t border-[var(--border-hairline)] pt-5">
            <Skeleton className="h-8 w-28" />
            <Skeleton className="h-8 w-24" />
            <Skeleton className="h-8 w-20" />
          </div>
        </div>
      </div>
    </div>
  );
}
