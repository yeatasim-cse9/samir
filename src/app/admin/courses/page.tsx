import { Suspense } from "react";
import { connection } from "next/server";
import { getAdminDb, isFirebaseAdminConfigured } from "@/lib/firebase/admin";
import { requireAdminPageSession } from "@/lib/auth/session";
import { serializeCourse } from "@/lib/db/admin-serializers";
import { CoursesManager } from "@/components/admin/CoursesManager";
import { AdminListSkeleton } from "@/components/ui";

async function CoursesPageContent() {
  await requireAdminPageSession();
  await connection();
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
    <Suspense fallback={<AdminListSkeleton />}>
      <CoursesPageContent />
    </Suspense>
  );
}
