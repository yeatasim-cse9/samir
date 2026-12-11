import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth/session";
import { getPublishedTopicBySlugs } from "@/lib/db/student-queries";
import { MarkdownRenderer } from "@/components/reader/MarkdownRenderer";
import { TopicCompletionToggle } from "@/components/student/TopicCompletionToggle";

async function TopicReaderContent({
  courseSlug,
  topicSlug,
}: {
  courseSlug: string;
  topicSlug: string;
}) {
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
    <div className="mx-auto max-w-3xl space-y-8">
      <nav className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-zinc-500">
        <Link
          href="/dashboard"
          className="hover:text-zinc-900 dark:hover:text-zinc-200"
        >
          Dashboard
        </Link>
        <span>/</span>
        <Link
          href={`/courses/${course.slug}`}
          className="hover:text-zinc-900 dark:hover:text-zinc-200"
        >
          {course.title}
        </Link>
        <span>/</span>
        <span className="text-zinc-900 dark:text-zinc-100">{topic.title}</span>
      </nav>

      <header className="space-y-4 border-b border-zinc-200 pb-6 dark:border-zinc-800">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              {topic.title}
            </h1>
            {topic.summary && (
              <p className="text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
                {topic.summary}
              </p>
            )}
            <p className="text-xs font-medium text-zinc-500">
              {topic.readingTimeMin} min read
            </p>
          </div>

          <TopicCompletionToggle
            courseId={course.id}
            topicId={topic.id}
            initialCompleted={isCompleted}
          />
        </div>
      </header>

      <section className="rounded-2xl border border-zinc-200 bg-white p-6 sm:p-10 dark:border-zinc-800 dark:bg-zinc-900">
        <MarkdownRenderer content={topic.contentMarkdown} />
      </section>

      {hasSimulation && (
        <section className="rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50 via-white to-sky-50 p-6 sm:p-8 dark:border-indigo-900/60 dark:from-indigo-950/50 dark:via-zinc-900 dark:to-sky-950/30">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                Interactive 3D Lab Ready
              </p>
              <h2 className="text-xl font-bold tracking-tight">
                Explore {topic.title} Hands-On
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                Launch the full-viewport sandboxed simulation to test variables in real time.
              </p>
            </div>

            <Link
              href={`/courses/${course.slug}/${topic.slug}/simulation`}
              className="shrink-0 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500"
            >
              Enter the Simulation &rarr;
            </Link>
          </div>
        </section>
      )}

      <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-zinc-200 pt-6 dark:border-zinc-800">
        {prevTopic ? (
          <Link
            href={`/courses/${course.slug}/${prevTopic.slug}`}
            className="rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-sm font-medium transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:bg-zinc-800"
          >
            &larr; {prevTopic.title}
          </Link>
        ) : (
          <Link
            href={`/courses/${course.slug}`}
            className="rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-sm font-medium transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:bg-zinc-800"
          >
            &larr; Course Overview
          </Link>
        )}

        {nextTopic && (
          <Link
            href={`/courses/${course.slug}/${nextTopic.slug}`}
            className="rounded-xl bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            Next: {nextTopic.title} &rarr;
          </Link>
        )}
      </footer>
    </div>
  );
}

export default async function TopicReaderPage(props: {
  params: Promise<{ courseSlug: string; topicSlug: string }>;
}) {
  const { courseSlug, topicSlug } = await props.params;

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl py-12 text-center text-sm text-zinc-500">
          Loading lesson...
        </div>
      }
    >
      <TopicReaderContent courseSlug={courseSlug} topicSlug={topicSlug} />
    </Suspense>
  );
}
