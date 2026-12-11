import { Suspense } from "react";
import { getAdminDb, isFirebaseAdminConfigured } from "@/lib/firebase/admin";
import { serializeCourse } from "@/lib/db/admin-serializers";
import { CoursesManager } from "@/components/admin/CoursesManager";

async function CoursesPageContent() {
  if (!isFirebaseAdminConfigured()) {
    return <CoursesManager initialCourses={[]} />;
  }

  const snap = await getAdminDb()
    .collection("courses")
    .orderBy("order", "asc")
    .get();

  const courses = snap.docs.map((doc) => serializeCourse(doc.id, doc.data()));
  return <CoursesManager initialCourses={courses} />;
}

export default function AdminCoursesPage() {
  return (
    <Suspense
      fallback={
        <div className="py-12 text-center text-sm text-zinc-500">
          Loading courses...
        </div>
      }
    >
      <CoursesPageContent />
    </Suspense>
  );
}
