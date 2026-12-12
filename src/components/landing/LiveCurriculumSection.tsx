import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getServerSession } from "@/lib/auth/session";
import { getPublicCatalogPreview } from "@/lib/db/public-catalog";

export async function HeaderCoursesLink() {
  const courses = await getPublicCatalogPreview();
  if (courses.length === 0) {
    return null;
  }

  return (
    <a
      href="#curriculum"
      className="rounded-md px-2.5 py-1.5 text-xs font-medium text-[var(--ink-secondary)] transition-colors duration-150 hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
    >
      Courses
    </a>
  );
}

export async function LiveCurriculumSection() {
  const [courses, session] = await Promise.all([
    getPublicCatalogPreview(),
    getServerSession(),
  ]);

  if (courses.length === 0) {
    return null;
  }

  return (
    <section
      id="curriculum"
      className="scroll-mt-20 border-t border-[var(--border-hairline)] py-16 sm:py-20"
    >
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--ink-muted)]">
            LIVE CURRICULUM
          </p>
          <h2 className="font-display text-3xl font-medium leading-[1.25] tracking-[-0.02em] text-[var(--ink-primary)] sm:text-4xl">
            Available Courses
          </h2>
        </div>

        <p className="font-mono text-xs tabular-nums text-[var(--ink-secondary)]">
          {courses.length} PUBLISHED COURSE{courses.length === 1 ? "" : "S"}
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {courses.map((course, index) => {
          const courseNumber = String(index + 1).padStart(2, "0");
          const href = session ? `/courses/${course.slug}` : "/login";

          return (
            <Link
              key={course.id}
              href={href}
              className="group flex min-h-[44px] flex-col justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-[var(--border-strong)]"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                  <span>COURSE {courseNumber}</span>
                  <span className="tabular-nums text-[var(--ink-secondary)]">
                    {course.publishedTopicCount} Topic
                    {course.publishedTopicCount === 1 ? "" : "s"} &middot;{" "}
                    {course.simulationCount} Interactive Lab
                    {course.simulationCount === 1 ? "" : "s"}
                  </span>
                </div>

                <h3 className="font-display text-2xl font-medium leading-[1.25] tracking-tight text-[var(--ink-primary)]">
                  {course.title}
                </h3>

                {course.description && (
                  <p className="line-clamp-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                    {course.description}
                  </p>
                )}
              </div>

              <div className="mt-7 flex items-center justify-between border-t border-[var(--border-hairline)] pt-4 text-xs font-semibold text-[var(--ink-primary)]">
                <span>{session ? "Open course" : "Sign in to read"}</span>
                <ArrowRight
                  className="h-4 w-4 text-[var(--ink-muted)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[var(--ink-primary)]"
                  strokeWidth={1.6}
                />
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
