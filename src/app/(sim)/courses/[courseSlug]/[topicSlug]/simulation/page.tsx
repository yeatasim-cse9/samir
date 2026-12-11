import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { getServerSession, getUserProfileByUid } from "@/lib/auth/session";
import { getPublishedTopicBySlugs } from "@/lib/db/student-queries";
import { StudentSimulationView } from "@/components/student/StudentSimulationView";

async function StudentSimulationGate({
  paramsPromise,
}: {
  paramsPromise: Promise<{ courseSlug: string; topicSlug: string }>;
}) {
  const { courseSlug, topicSlug } = await paramsPromise;
  const session = await getServerSession();
  if (!session) {
    redirect("/login");
  }

  const profile = await getUserProfileByUid(session.uid);
  if (!profile) {
    redirect("/onboarding");
  }

  const detail = await getPublishedTopicBySlugs(
    courseSlug,
    topicSlug,
    session.uid,
  );
  if (!detail) {
    notFound();
  }

  const { course, topic, preferDirectCdn } = detail;
  if (!topic.simulation.enabled || !topic.simulation.storagePath) {
    redirect(`/courses/${course.slug}/${topic.slug}`);
  }

  return (
    <StudentSimulationView
      courseId={course.id}
      topicId={topic.id}
      courseSlug={course.slug}
      topicSlug={topic.slug}
      title={topic.title}
      version={topic.simulation.version}
      publicUrl={topic.simulation.publicUrl}
      preferDirectCdn={preferDirectCdn}
    />
  );
}

export default function StudentSimulationPage(props: {
  params: Promise<{ courseSlug: string; topicSlug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex h-[100dvh] w-full items-center justify-center bg-slate-950 text-sm text-slate-400">
          Loading sandboxed simulation...
        </div>
      }
    >
      <StudentSimulationGate paramsPromise={props.params} />
    </Suspense>
  );
}
