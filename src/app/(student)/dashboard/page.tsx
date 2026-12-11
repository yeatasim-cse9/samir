import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession, getUserProfileByUid } from "@/lib/auth/session";
import { listPublishedCoursesWithProgress } from "@/lib/db/student-queries";

async function StudentDashboardContent() {
  const session = await getServerSession();
  if (!session) {
    redirect("/login");
  }

  const profile = await getUserProfileByUid(session.uid);
  if (!profile) {
    redirect("/onboarding");
  }

  const courses = await listPublishedCoursesWithProgress(session.uid);

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
          Student Dashboard
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
          Welcome back, {profile.displayName}
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Signed in as <span className="font-mono">@{profile.username}</span>. Choose a course below to read lessons and launch interactive simulations.
        </p>
      </section>

      {courses.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-zinc-300 bg-white p-12 text-center dark:border-zinc-700 dark:bg-zinc-900">
          <h2 className="text-lg font-semibold">No published courses yet</h2>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            Courses are currently being prepared. Check back soon!
          </p>
        </section>
      ) : (
        <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map(
            ({ course, publishedTopicCount, completedCount, lastTopicId }) => {
              const percent =
                publishedTopicCount > 0
                  ? Math.round((completedCount / publishedTopicCount) * 100)
                  : 0;
              const hasProgress = completedCount > 0 || Boolean(lastTopicId);

              return (
                <article
                  key={course.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm transition hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700"
                >
                  {course.thumbnailUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={course.thumbnailUrl}
                      alt={course.title}
                      className="h-44 w-full border-b border-zinc-200 object-cover dark:border-zinc-800"
                    />
                  ) : (
                    <div className="flex h-36 items-center justify-center border-b border-zinc-200 bg-gradient-to-br from-indigo-500/10 via-sky-500/10 to-emerald-500/10 px-6 text-center dark:border-zinc-800">
                      <span className="text-sm font-semibold text-indigo-700 dark:text-indigo-300">
                        {course.title}
                      </span>
                    </div>
                  )}

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <h2 className="text-lg font-bold tracking-tight">
                        {course.title}
                      </h2>
                      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                        {course.description ||
                          "Interactive lessons and simulation labs."}
                      </p>
                    </div>

                    <div className="mt-6 space-y-4">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                          <span>
                            {completedCount} / {publishedTopicCount} topic
                            {publishedTopicCount === 1 ? "" : "s"}
                          </span>
                          <span className="font-semibold text-zinc-700 dark:text-zinc-200">
                            {percent}%
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                          <div
                            className="h-full rounded-full bg-indigo-600 transition-all"
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                      </div>

                      <Link
                        href={`/courses/${course.slug}`}
                        className="block w-full rounded-xl bg-zinc-900 px-4 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
                      >
                        {hasProgress
                          ? "Continue Learning \u2192"
                          : "Start Course \u2192"}
                      </Link>
                    </div>
                  </div>
                </article>
              );
            },
          )}
        </section>
      )}
    </div>
  );
}

export default function StudentDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="py-12 text-center text-sm text-zinc-500">
          Loading courses...
        </div>
      }
    >
      <StudentDashboardContent />
    </Suspense>
  );
}
