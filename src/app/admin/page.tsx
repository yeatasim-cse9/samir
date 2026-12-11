import { Suspense } from "react";
import Link from "next/link";
import { Timestamp } from "firebase-admin/firestore";
import { getAdminDb, isFirebaseAdminConfigured } from "@/lib/firebase/admin";

interface OverviewMetrics {
  totalStudents: number;
  activeToday: number;
  totalCourses: number;
  publishedCourses: number;
  totalSimulationsOpened: number;
}

async function fetchOverviewMetrics(): Promise<OverviewMetrics> {
  if (!isFirebaseAdminConfigured()) {
    return {
      totalStudents: 0,
      activeToday: 0,
      totalCourses: 0,
      publishedCourses: 0,
      totalSimulationsOpened: 0,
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
  };
}

async function AdminOverviewContent() {
  const metrics = await fetchOverviewMetrics();

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Platform Overview</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Manage interactive courses, Markdown/KaTeX lessons, and HTML5 simulations.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/admin/courses"
            className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            Manage Courses
          </Link>
          <Link
            href="/admin/students"
            className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-800 transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
          >
            View Student Analytics
          </Link>
        </div>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
            Total Students
          </p>
          <p className="mt-2 text-3xl font-bold">{metrics.totalStudents}</p>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
            Active Today
          </p>
          <p className="mt-2 text-3xl font-bold text-emerald-600 dark:text-emerald-400">
            {metrics.activeToday}
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
            Total Courses
          </p>
          <p className="mt-2 text-3xl font-bold">{metrics.totalCourses}</p>
          <p className="mt-1 text-xs text-zinc-500">
            {metrics.publishedCourses} published
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
            Simulations Opened
          </p>
          <p className="mt-2 text-3xl font-bold text-indigo-600 dark:text-indigo-400">
            {metrics.totalSimulationsOpened}
          </p>
        </div>
      </section>
    </div>
  );
}

export default function AdminOverviewPage() {
  return (
    <Suspense
      fallback={
        <div className="py-12 text-center text-sm text-zinc-500">
          Loading platform metrics...
        </div>
      }
    >
      <AdminOverviewContent />
    </Suspense>
  );
}
