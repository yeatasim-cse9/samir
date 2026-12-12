import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { ArrowRight } from "lucide-react";
import { Timestamp } from "firebase-admin/firestore";
import { getAdminDb, isFirebaseAdminConfigured } from "@/lib/firebase/admin";
import { requireAdminPageSession } from "@/lib/auth/session";
import { AdminOverviewSkeleton, buttonClasses } from "@/components/ui";

interface OverviewMetrics {
  totalStudents: number;
  activeToday: number;
  totalCourses: number;
  publishedCourses: number;
  totalSimulationsOpened: number;
  unreadMessages: number;
}

async function fetchOverviewMetrics(): Promise<OverviewMetrics> {
  if (!isFirebaseAdminConfigured()) {
    return {
      totalStudents: 0,
      activeToday: 0,
      totalCourses: 0,
      publishedCourses: 0,
      totalSimulationsOpened: 0,
      unreadMessages: 0,
    };
  }

  const db = getAdminDb();
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const [
    studentsCountSnap,
    activeTodaySnap,
    coursesCountSnap,
    publishedCoursesSnap,
    analyticsSnap,
    unreadMessagesSnap,
  ] = await Promise.all([
    db.collection("users").count().get(),
    db
      .collection("users")
      .where("lastLoginAt", ">=", Timestamp.fromDate(startOfToday))
      .count()
      .get(),
    db.collection("courses").count().get(),
    db.collection("courses").where("isPublished", "==", true).count().get(),
    db.collection("analytics").doc("global").get(),
    db
      .collection("contactMessages")
      .where("status", "==", "unread")
      .count()
      .get(),
  ]);

  const analyticsData = analyticsSnap.data();

  return {
    totalStudents: studentsCountSnap.data().count,
    activeToday: activeTodaySnap.data().count,
    totalCourses: coursesCountSnap.data().count,
    publishedCourses: publishedCoursesSnap.data().count,
    totalSimulationsOpened:
      typeof analyticsData?.totalSimulationsOpened === "number"
        ? analyticsData.totalSimulationsOpened
        : 0,
    unreadMessages: unreadMessagesSnap.data().count,
  };
}

async function AdminOverviewContent() {
  await requireAdminPageSession();
  await connection();
  const metrics = await fetchOverviewMetrics();

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-hairline)] pb-6">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
            PLATFORM OVERVIEW
          </p>
          <h1 className="mt-1 font-display text-3xl font-medium leading-[1.25] tracking-tight text-[var(--ink-primary)]">
            Studio Dashboard
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">
            Monitor student activity and author interactive courses &amp; 3D
            laboratories.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/admin/courses"
            className={buttonClasses("primary", "md")}
          >
            Manage Courses
            <ArrowRight className="h-4 w-4" strokeWidth={1.6} />
          </Link>
          <Link
            href="/admin/students"
            className={buttonClasses("secondary", "md")}
          >
            Student Analytics
          </Link>
        </div>
      </header>

      {/* Stripe-style hairline-divided horizontal KPI grid */}
      <section className="grid divide-y divide-[var(--border-hairline)] overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-5 lg:divide-x">
        <div className="p-6">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
            TOTAL STUDENTS
          </p>
          <p className="mt-3 font-mono text-3xl font-semibold tabular-nums text-[var(--ink-primary)]">
            {metrics.totalStudents}
          </p>
          <p className="mt-1.5 text-xs text-[var(--ink-secondary)]">
            Registered accounts
          </p>
        </div>

        <div className="p-6 sm:border-l sm:border-[var(--border-hairline)] lg:border-l-0">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
            ACTIVE TODAY
          </p>
          <p className="mt-3 font-mono text-3xl font-semibold tabular-nums text-[var(--status-emerald)]">
            {metrics.activeToday}
          </p>
          <p className="mt-1.5 text-xs text-[var(--ink-secondary)]">
            Signed in since 00:00
          </p>
        </div>

        <div className="border-t border-[var(--border-hairline)] p-6 lg:border-t-0">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
            COURSES
          </p>
          <p className="mt-3 font-mono text-3xl font-semibold tabular-nums text-[var(--ink-primary)]">
            {metrics.totalCourses}
          </p>
          <p className="mt-1.5 font-mono text-xs tabular-nums text-[var(--ink-secondary)]">
            {metrics.publishedCourses} published
          </p>
        </div>

        <div className="border-t border-[var(--border-hairline)] p-6 sm:border-l lg:border-t-0 lg:border-l-0">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
            SIMULATIONS OPENED
          </p>
          <p className="mt-3 font-mono text-3xl font-semibold tabular-nums text-[var(--accent-primary)]">
            {metrics.totalSimulationsOpened}
          </p>
          <p className="mt-1.5 text-xs text-[var(--ink-secondary)]">
            Total lab launches
          </p>
        </div>

        <Link
          href="/admin/messages"
          className="block border-t border-[var(--border-hairline)] p-6 transition-colors hover:bg-[var(--bg-subtle)]/50 sm:col-span-2 lg:col-span-1 lg:border-t-0"
        >
          <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
            UNREAD MESSAGES
          </p>
          <p className="mt-3 font-mono text-3xl font-semibold tabular-nums text-[var(--ink-primary)]">
            {metrics.unreadMessages}
          </p>
          <p className="mt-1.5 text-xs text-[var(--accent-primary)]">
            Open inbox &rarr;
          </p>
        </Link>
      </section>

      {/* Clean Quick-Action Workspace Cards */}
      <section className="grid gap-5 md:grid-cols-3">
        <Link
          href="/admin/courses"
          className="group flex items-center justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 transition-colors duration-150 hover:border-[var(--ink-primary)]"
        >
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
              CURRICULUM &amp; LABS
            </p>
            <h2 className="mt-1.5 font-display text-xl font-medium leading-[1.25] text-[var(--ink-primary)]">
              Courses, Lessons &amp; HTML Uploader
            </h2>
            <p className="mt-1 text-sm text-[var(--ink-secondary)]">
              Author KaTeX blog posts, upload images, and validate sandboxed 3D
              labs.
            </p>
          </div>
          <ArrowRight
            className="h-4 w-4 shrink-0 text-[var(--ink-muted)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[var(--ink-primary)]"
            strokeWidth={1.6}
          />
        </Link>

        <Link
          href="/admin/students"
          className="group flex items-center justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 transition-colors duration-150 hover:border-[var(--ink-primary)]"
        >
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
              LEARNER TELEMETRY
            </p>
            <h2 className="mt-1.5 font-display text-xl font-medium leading-[1.25] text-[var(--ink-primary)]">
              Students &amp; Login Activity
            </h2>
            <p className="mt-1 text-sm text-[var(--ink-secondary)]">
              Inspect student handles, providers, login frequency, and recent
              sessions.
            </p>
          </div>
          <ArrowRight
            className="h-4 w-4 shrink-0 text-[var(--ink-muted)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[var(--ink-primary)]"
            strokeWidth={1.6}
          />
        </Link>

        <Link
          href="/admin/messages"
          className="group flex items-center justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 transition-colors duration-150 hover:border-[var(--ink-primary)]"
        >
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
              AUDIENCE INBOX &middot; {metrics.unreadMessages} UNREAD
            </p>
            <h2 className="mt-1.5 font-display text-xl font-medium leading-[1.25] text-[var(--ink-primary)]">
              Messages &amp; Topic Requests
            </h2>
            <p className="mt-1 text-sm text-[var(--ink-secondary)]">
              Read, triage, archive, and reply to incoming inquiries from the
              landing page.
            </p>
          </div>
          <ArrowRight
            className="h-4 w-4 shrink-0 text-[var(--ink-muted)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[var(--ink-primary)]"
            strokeWidth={1.6}
          />
        </Link>
      </section>
    </div>
  );
}

export default function AdminOverviewPage() {
  return (
    <Suspense fallback={<AdminOverviewSkeleton />}>
      <AdminOverviewContent />
    </Suspense>
  );
}
