import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getAdminDb, isFirebaseAdminConfigured } from "@/lib/firebase/admin";
import { serializeCourse, serializeTopic } from "@/lib/db/admin-serializers";
import { assertSafeStorageSegment } from "@/lib/storage";
import { CourseTopicsManager } from "@/components/admin/CourseTopicsManager";

async function CourseDetailContent({ courseId }: { courseId: string }) {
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

export default async function AdminCourseDetailPage(props: {
  params: Promise<{ courseId: string }>;
}) {
  const { courseId } = await props.params;

  return (
    <Suspense
      fallback={
        <div className="py-12 text-center text-sm text-zinc-500">
          Loading course topics...
        </div>
      }
    >
      <CourseDetailContent courseId={courseId} />
    </Suspense>
  );
}
