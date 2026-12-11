import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, BookOpen } from "lucide-react";
import { getServerSession, getUserProfileByUid } from "@/lib/auth/session";
import { listPublishedCoursesWithProgress } from "@/lib/db/student-queries";
import { EmptyState, StudentDashboardSkeleton } from "@/components/ui";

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
  const totalPublishedTopics = courses.reduce(
    (sum, item) => sum + item.publishedTopicCount,
    0,
  );
  const totalCompletedTopics = courses.reduce(
    (sum, item) => sum + item.completedCount,
    0,
  );
  const overallPercent =
    totalPublishedTopics > 0
      ? Math.round((totalCompletedTopics / totalPublishedTopics) * 100)
      : 0;

  return (
    <div className="space-y-10">
      {/* Editorial Masthead */}
      <section className="flex flex-col justify-between gap-6 border-b border-[var(--border-hairline)] pb-8 lg:flex-row lg:items-end">
        <div className="space-y-2">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
            STUDENT WORKSPACE &middot; @{profile.username}
          </p>
          <h1 className="font-display text-3xl font-medium leading-[1.25] tracking-[-0.02em] text-[var(--ink-primary)] sm:text-4xl">
            Welcome back, {profile.displayName}
          </h1>
          <p className="max-w-xl text-sm leading-relaxed text-[var(--ink-secondary)]">
            Select a course below to continue reading or enter its interactive
            3D laboratory.
          </p>
        </div>

        {/* Compact Monospace Summary Strip */}
        <div className="grid grid-cols-3 divide-x divide-[var(--border-hairline)] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          <div className="min-w-0 px-3 py-3 sm:px-5">
            <p className="truncate font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
              COURSES
            </p>
            <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-[var(--ink-primary)]">
              {courses.length}
            </p>
          </div>
          <div className="min-w-0 px-3 py-3 sm:px-5">
            <p className="truncate font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
              COMPLETED
            </p>
            <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-[var(--ink-primary)]">
              {totalCompletedTopics}/{totalPublishedTopics}
            </p>
          </div>
          <div className="min-w-0 px-3 py-3 sm:px-5">
            <p className="truncate font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
              PROGRESS
            </p>
            <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-[var(--accent-primary)]">
              {overallPercent}%
            </p>
          </div>
        </div>
      </section>

      {courses.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="h-5 w-5" strokeWidth={1.6} />}
          title="No published courses yet"
          description="Your curriculum is currently being authored. Check back shortly for published lessons and simulations."
        />
      ) : (
        <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map(
            (
              { course, publishedTopicCount, completedCount, lastTopicId },
              index,
            ) => {
              const percent =
                publishedTopicCount > 0
                  ? Math.round((completedCount / publishedTopicCount) * 100)
                  : 0;
              const hasProgress = completedCount > 0 || Boolean(lastTopicId);
              const courseNumber = String(index + 1).padStart(2, "0");

              return (
                <Link
                  key={course.id}
                  href={`/courses/${course.slug}`}
                  className="group flex flex-col overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] transition-colors duration-150 ease-[cubic-bezier(0.2,0,0,1)] hover:border-[var(--ink-primary)]"
                >
                  {course.thumbnailUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={course.thumbnailUrl}
                      alt={course.title}
                      className="h-44 w-full border-b border-[var(--border-hairline)] object-cover"
                    />
                  )}

                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                        <span>COURSE {courseNumber}</span>
                        <span className="tabular-nums">
                          {publishedTopicCount} TOPIC
                          {publishedTopicCount === 1 ? "" : "S"}
                        </span>
                      </div>

                      <h2 className="mt-3 font-display text-2xl font-medium leading-[1.25] tracking-tight text-[var(--ink-primary)]">
                        {course.title}
                      </h2>

                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                        {course.description ||
                          "Structured readings paired with interactive 3D simulation laboratories."}
                      </p>
                    </div>

                    <div className="mt-7 space-y-4">
                      {/* Razor-thin 3px progress track */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between font-mono text-[11px] text-[var(--ink-secondary)]">
                          <span className="tabular-nums">
                            {completedCount}/{publishedTopicCount} completed
                          </span>
                          <span className="font-semibold tabular-nums text-[var(--ink-primary)]">
                            {percent}%
                          </span>
                        </div>
                        <div className="h-[3px] w-full overflow-hidden rounded-full bg-[var(--border-hairline)]">
                          <div
                            className="h-full bg-[var(--accent-primary)] transition-[width] duration-150"
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between border-t border-[var(--border-hairline)] pt-4 text-xs font-semibold text-[var(--ink-primary)]">
                        <span>
                          {hasProgress ? "Continue" : "Start Course"}
                        </span>
                        <ArrowRight
                          className="h-4 w-4 text-[var(--ink-secondary)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[var(--ink-primary)]"
                          strokeWidth={1.6}
                        />
                      </div>
                    </div>
                  </div>
                </Link>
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
    <Suspense fallback={<StudentDashboardSkeleton />}>
      <StudentDashboardContent />
    </Suspense>
  );
}
