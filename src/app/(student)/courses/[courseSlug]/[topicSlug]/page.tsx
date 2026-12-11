import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, ArrowRight, Box } from "lucide-react";
import { getServerSession } from "@/lib/auth/session";
import { getPublishedTopicBySlugs } from "@/lib/db/student-queries";
import { LessonReaderShell } from "@/components/student/LessonReaderShell";
import { TopicCompletionToggle } from "@/components/student/TopicCompletionToggle";
import { TopicReaderSkeleton } from "@/components/ui";

async function TopicReaderContent({
  paramsPromise,
}: {
  paramsPromise: Promise<{ courseSlug: string; topicSlug: string }>;
}) {
  const { courseSlug, topicSlug } = await paramsPromise;
  const session = await getServerSession();
  if (!session) {
    redirect("/login");
  }

  const detail = await getPublishedTopicBySlugs(
    courseSlug,
    topicSlug,
    session.uid,
  );
  if (!detail) {
    notFound();
  }

  const { course, topic, prevTopic, nextTopic, isCompleted } = detail;
  const hasSimulation =
    topic.simulation.enabled && Boolean(topic.simulation.storagePath);

  return (
    <div className="mx-auto min-w-0 max-w-[700px] space-y-8">
      {/* Top Utility Bar */}
      <nav className="flex flex-wrap items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
        <Link
          href="/dashboard"
          className="inline-flex min-h-[44px] items-center transition-colors hover:text-[var(--ink-primary)] sm:min-h-0"
        >
          Dashboard
        </Link>
        <span>/</span>
        <Link
          href={`/courses/${course.slug}`}
          className="inline-flex min-h-[44px] items-center transition-colors hover:text-[var(--ink-primary)] sm:min-h-0"
        >
          {course.title}
        </Link>
        <span>/</span>
        <span className="truncate text-[var(--ink-primary)]">{topic.title}</span>
      </nav>

      <header className="space-y-4 border-b border-[var(--border-hairline)] pb-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 space-y-2.5">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
              {topic.readingTimeMin} MIN READ
            </p>
            <h1 className="font-display text-3xl font-medium tracking-[-0.02em] leading-[1.25] text-[var(--ink-primary)] sm:text-4xl">
              {topic.title}
            </h1>
            {topic.summary && (
              <p className="text-base leading-relaxed text-[var(--ink-secondary)]">
                {topic.summary}
              </p>
            )}
          </div>

          <TopicCompletionToggle
            courseId={course.id}
            topicId={topic.id}
            initialCompleted={isCompleted}
          />
        </div>
      </header>

      {/* Optimal ~68ch Reading Sheet + 2px Scroll Bar */}
      <LessonReaderShell contentMarkdown={topic.contentMarkdown} />

      {/* Signature Threshold Portal: Editorial Reading -> Matte Cinema Lab */}
      {hasSimulation && (
        <section className="rounded-2xl border border-[#1E2636] bg-[#0B0F17] p-7 text-[#F8FAFC] dark:border-[#3B4963] sm:p-9">
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div className="space-y-2">
              <p className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#60A5FA]">
                <Box className="h-3.5 w-3.5" strokeWidth={1.6} />
                INTERACTIVE 3D LABORATORY &middot; SANDBOXED
              </p>
              <h2 className="font-display text-2xl font-medium leading-[1.25] tracking-tight text-white sm:text-3xl">
                Experience this concept in 3D
              </h2>
              <p className="max-w-md text-sm leading-relaxed text-[#C2CAD6]">
                Launch the isolated full-viewport simulation to adjust variables
                and observe the physical behavior live.
              </p>
            </div>

            <Link
              href={`/courses/${course.slug}/${topic.slug}/simulation`}
              className="inline-flex h-11 min-h-[44px] shrink-0 items-center gap-2 rounded-lg bg-white px-5 text-sm font-semibold text-[#0B0F17] transition-all duration-150 ease-[cubic-bezier(0.2,0,0,1)] hover:bg-slate-200 active:scale-[0.985]"
            >
              <span>Enter the Simulation</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.8} />
            </Link>
          </div>
        </section>
      )}

      {/* Hairline-separated 2-Column Topic Footer */}
      <footer className="grid grid-cols-1 gap-3 border-t border-[var(--border-hairline)] pt-6 sm:grid-cols-2">
        <div>
          {prevTopic ? (
            <Link
              href={`/courses/${course.slug}/${prevTopic.slug}`}
              className="group flex h-full min-h-[44px] flex-col justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3.5 transition-colors duration-150 hover:border-[var(--ink-primary)]"
            >
              <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                <ArrowLeft className="h-3 w-3" strokeWidth={1.6} />
                Previous
              </span>
              <span className="mt-1 truncate text-sm font-semibold text-[var(--ink-primary)]">
                {prevTopic.title}
              </span>
            </Link>
          ) : (
            <Link
              href={`/courses/${course.slug}`}
              className="group flex h-full min-h-[44px] flex-col justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3.5 transition-colors duration-150 hover:border-[var(--ink-primary)]"
            >
              <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                <ArrowLeft className="h-3 w-3" strokeWidth={1.6} />
                Syllabus
              </span>
              <span className="mt-1 truncate text-sm font-semibold text-[var(--ink-primary)]">
                {course.title}
              </span>
            </Link>
          )}
        </div>

        <div>
          {nextTopic && (
            <Link
              href={`/courses/${course.slug}/${nextTopic.slug}`}
              className="group flex h-full min-h-[44px] flex-col items-end justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3.5 text-right transition-colors duration-150 hover:border-[var(--ink-primary)]"
            >
              <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                Next
                <ArrowRight className="h-3 w-3" strokeWidth={1.6} />
              </span>
              <span className="mt-1 w-full truncate text-sm font-semibold text-[var(--ink-primary)]">
                {nextTopic.title}
              </span>
            </Link>
          )}
        </div>
      </footer>
    </div>
  );
}

export default function TopicReaderPage(props: {
  params: Promise<{ courseSlug: string; topicSlug: string }>;
}) {
  return (
    <Suspense fallback={<TopicReaderSkeleton />}>
      <TopicReaderContent paramsPromise={props.params} />
    </Suspense>
  );
}
