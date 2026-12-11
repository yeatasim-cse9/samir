import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowRight, Box, Check, FileText } from "lucide-react";
import { getServerSession } from "@/lib/auth/session";
import { getPublishedCourseBySlug } from "@/lib/db/student-queries";
import { Badge, CourseSyllabusSkeleton, EmptyState } from "@/components/ui";

async function CourseSyllabusContent({
  paramsPromise,
}: {
  paramsPromise: Promise<{ courseSlug: string }>;
}) {
  const { courseSlug } = await paramsPromise;
  const session = await getServerSession();
  if (!session) {
    redirect("/login");
  }

  const bundle = await getPublishedCourseBySlug(courseSlug, session.uid);
  if (!bundle) {
    notFound();
  }

  const { course, topics, progress } = bundle;
  const completedSet = new Set(progress.completedTopicIds);
  const completedCount = topics.filter((t) => completedSet.has(t.id)).length;
  const percent =
    topics.length > 0 ? Math.round((completedCount / topics.length) * 100) : 0;

  return (
    <div className="space-y-8">
      <nav className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
        <Link
          href="/dashboard"
          className="inline-flex min-h-[44px] items-center transition-colors hover:text-[var(--ink-primary)] sm:min-h-0"
        >
          Dashboard
        </Link>
        <span>/</span>
        <span className="truncate text-[var(--ink-primary)]">{course.title}</span>
      </nav>

      {/* Left-aligned Editorial Course Header + Progress Readout */}
      <section className="flex flex-col justify-between gap-6 border-b border-[var(--border-hairline)] pb-8 lg:flex-row lg:items-end">
        <div className="max-w-2xl space-y-2.5">
          <h1 className="font-display text-3xl font-medium leading-[1.25] tracking-[-0.02em] text-[var(--ink-primary)] sm:text-4xl">
            {course.title}
          </h1>
          {course.description && (
            <p className="text-base leading-relaxed text-[var(--ink-secondary)]">
              {course.description}
            </p>
          )}
        </div>

        <div className="w-full shrink-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 lg:w-64">
          <div className="flex items-center justify-between font-mono text-[11px] text-[var(--ink-secondary)]">
            <span className="tabular-nums">
              {completedCount}/{topics.length} TOPICS
            </span>
            <span className="font-semibold tabular-nums text-[var(--ink-primary)]">
              {percent}%
            </span>
          </div>
          <div className="mt-2 h-[3px] w-full overflow-hidden rounded-full bg-[var(--border-hairline)]">
            <div
              className="h-full bg-[var(--status-emerald)] transition-[width] duration-150"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>
      </section>

      {/* Swiss Numbered Syllabus List */}
      <section className="space-y-3">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
          CHAPTERS &amp; LABORATORIES
        </p>

        {topics.length === 0 ? (
          <EmptyState
            icon={<FileText className="h-5 w-5" strokeWidth={1.6} />}
            title="No published topics yet"
            description="Chapters for this course are currently in draft."
          />
        ) : (
          <div className="divide-y divide-[var(--border-hairline)] overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
            {topics.map((topic, index) => {
              const isCompleted = completedSet.has(topic.id);
              const hasSim =
                topic.simulation.enabled &&
                Boolean(topic.simulation.storagePath);
              const topicNumber = String(index + 1).padStart(2, "0");

              return (
                <Link
                  key={topic.id}
                  href={`/courses/${course.slug}/${topic.slug}`}
                  className="group flex items-center justify-between gap-4 px-5 py-4 transition-colors duration-150 hover:bg-[var(--bg-subtle)] sm:px-6 sm:py-5"
                >
                  <div className="flex min-w-0 items-start gap-4 sm:items-center">
                    <span className="w-7 shrink-0 font-mono text-xs font-medium tabular-nums text-[var(--ink-muted)]">
                      {topicNumber}
                    </span>

                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-semibold tracking-tight text-[var(--ink-primary)] group-hover:text-[var(--accent-primary)]">
                          {topic.title}
                        </h3>
                        {hasSim && (
                          <Badge tone="cinema" className="font-mono text-[10px]">
                            <Box className="h-3 w-3" strokeWidth={1.6} />
                            3D LAB
                          </Badge>
                        )}
                      </div>
                      {topic.summary && (
                        <p className="line-clamp-1 text-sm text-[var(--ink-secondary)]">
                          {topic.summary}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-4">
                    <span className="hidden font-mono text-[11px] tabular-nums text-[var(--ink-muted)] sm:inline">
                      {topic.readingTimeMin} MIN
                    </span>

                    {isCompleted ? (
                      <span
                        title="Completed"
                        className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0F766E]/12 text-[#0F766E] dark:bg-emerald-500/15 dark:text-emerald-300"
                      >
                        <Check className="h-3.5 w-3.5" strokeWidth={2} />
                      </span>
                    ) : (
                      <ArrowRight
                        className="h-4 w-4 text-[var(--ink-muted)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[var(--ink-primary)]"
                        strokeWidth={1.6}
                      />
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default function CourseSyllabusPage(props: {
  params: Promise<{ courseSlug: string }>;
}) {
  return (
    <Suspense fallback={<CourseSyllabusSkeleton />}>
      <CourseSyllabusContent paramsPromise={props.params} />
    </Suspense>
  );
}
