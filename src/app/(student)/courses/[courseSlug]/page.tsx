import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth/session";
import { getPublishedCourseBySlug } from "@/lib/db/student-queries";

async function CourseSyllabusContent({ courseSlug }: { courseSlug: string }) {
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
      <nav className="text-xs font-medium text-zinc-500">
        <Link
          href="/dashboard"
          className="hover:text-zinc-900 dark:hover:text-zinc-200"
        >
          Dashboard
        </Link>{" "}
        / <span className="text-zinc-900 dark:text-zinc-100">{course.title}</span>
      </nav>

      <section className="rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-2">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {course.title}
            </h1>
            {course.description && (
              <p className="text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-400">
                {course.description}
              </p>
            )}
          </div>

          <div className="w-full shrink-0 space-y-2 lg:w-64">
            <div className="flex items-center justify-between text-xs font-medium text-zinc-600 dark:text-zinc-400">
              <span>
                {completedCount} of {topics.length} completed
              </span>
              <span>{percent}%</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
              <div
                className="h-full rounded-full bg-emerald-600 transition-all"
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Course Topics</h2>

        {topics.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-8 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900">
            No published topics in this course yet.
          </div>
        ) : (
          <div className="space-y-3">
            {topics.map((topic, index) => {
              const isCompleted = completedSet.has(topic.id);
              const hasSim =
                topic.simulation.enabled && Boolean(topic.simulation.storagePath);

              return (
                <Link
                  key={topic.id}
                  href={`/courses/${course.slug}/${topic.slug}`}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-zinc-200 bg-white p-5 transition hover:border-indigo-300 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-indigo-700"
                >
                  <div className="flex min-w-0 items-start gap-4">
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                        isCompleted
                          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300"
                          : "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                      }`}
                    >
                      {isCompleted ? "\u2713" : index + 1}
                    </span>

                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-semibold">
                          {topic.title}
                        </h3>
                        {hasSim && (
                          <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-medium text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300">
                            Interactive Simulation
                          </span>
                        )}
                        {isCompleted && (
                          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                            Completed
                          </span>
                        )}
                      </div>
                      {topic.summary && (
                        <p className="text-sm text-zinc-600 dark:text-zinc-400">
                          {topic.summary}
                        </p>
                      )}
                      <p className="text-xs text-zinc-500">
                        {topic.readingTimeMin} min read
                      </p>
                    </div>
                  </div>

                  <span className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                    Read Lesson &rarr;
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default async function CourseSyllabusPage(props: {
  params: Promise<{ courseSlug: string }>;
}) {
  const { courseSlug } = await props.params;

  return (
    <Suspense
      fallback={
        <div className="py-12 text-center text-sm text-zinc-500">
          Loading course syllabus...
        </div>
      }
    >
      <CourseSyllabusContent courseSlug={courseSlug} />
    </Suspense>
  );
}
