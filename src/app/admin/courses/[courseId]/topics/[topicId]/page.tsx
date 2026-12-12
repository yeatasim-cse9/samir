import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getAdminDb, isFirebaseAdminConfigured } from "@/lib/firebase/admin";
import { requireAdminPageSession } from "@/lib/auth/session";
import { serializeCourse, serializeTopic } from "@/lib/db/admin-serializers";
import { assertSafeStorageSegment } from "@/lib/storage";
import { TopicStudio } from "@/components/admin/TopicStudio";
import { AdminTopicStudioSkeleton } from "@/components/ui";

async function TopicStudioContent({
  paramsPromise,
}: {
  paramsPromise: Promise<{ courseId: string; topicId: string }>;
}) {
  await requireAdminPageSession();
  await connection();
  const { courseId, topicId } = await paramsPromise;
  let safeCourseId: string;
  let safeTopicId: string;
  try {
    safeCourseId = assertSafeStorageSegment(courseId, "courseId");
    safeTopicId = assertSafeStorageSegment(topicId, "topicId");
  } catch {
    notFound();
  }

  if (!isFirebaseAdminConfigured()) {
    notFound();
  }

  const db = getAdminDb();
  const courseRef = db.collection("courses").doc(safeCourseId);
  const topicRef = courseRef.collection("topics").doc(safeTopicId);

  const [courseSnap, topicSnap] = await Promise.all([
    courseRef.get(),
    topicRef.get(),
  ]);

  if (!courseSnap.exists || !topicSnap.exists) {
    notFound();
  }

  const course = serializeCourse(courseSnap.id, courseSnap.data() ?? {});
  const topic = serializeTopic(topicSnap.id, topicSnap.data() ?? {});
  const preferDirectCdn =
    (process.env.STORAGE_PROVIDER ?? "supabase").trim().toLowerCase() === "r2";

  return (
    <TopicStudio
      courseId={course.id}
      courseTitle={course.title}
      initialTopic={topic}
      preferDirectCdn={preferDirectCdn}
    />
  );
}

export default function AdminTopicStudioPage(props: {
  params: Promise<{ courseId: string; topicId: string }>;
}) {
  return (
    <Suspense fallback={<AdminTopicStudioSkeleton />}>
      <TopicStudioContent paramsPromise={props.params} />
    </Suspense>
  );
}
