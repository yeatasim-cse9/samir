import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getAdminDb, isFirebaseAdminConfigured } from "@/lib/firebase/admin";
import { requireAdminPageSession } from "@/lib/auth/session";
import { serializeCourse, serializeTopic } from "@/lib/db/admin-serializers";
import { assertSafeStorageSegment } from "@/lib/storage";
import { CourseTopicsManager } from "@/components/admin/CourseTopicsManager";
import { AdminListSkeleton } from "@/components/ui";

async function CourseDetailContent({
  paramsPromise,
}: {
  paramsPromise: Promise<{ courseId: string }>;
}) {
  await requireAdminPageSession();
  await connection();
  const { courseId } = await paramsPromise;
  let safeId: string;
  try {
    safeId = assertSafeStorageSegment(courseId, "courseId");
  } catch {
    notFound();
  }

  if (!isFirebaseAdminConfigured()) {
    notFound();
  }

  const db = getAdminDb();
  const courseRef = db.collection("courses").doc(safeId);
  const [courseSnap, topicsSnap] = await Promise.all([
    courseRef.get(),
    courseRef.collection("topics").orderBy("order", "asc").get(),
  ]);

  if (!courseSnap.exists) {
    notFound();
  }

  const course = serializeCourse(courseSnap.id, courseSnap.data() ?? {});
  const topics = topicsSnap.docs.map((doc) =>
    serializeTopic(doc.id, doc.data()),
  );

  return <CourseTopicsManager course={course} initialTopics={topics} />;
}

export default function AdminCourseDetailPage(props: {
  params: Promise<{ courseId: string }>;
}) {
  return (
    <Suspense fallback={<AdminListSkeleton isDetail />}>
      <CourseDetailContent paramsPromise={props.params} />
    </Suspense>
  );
}
