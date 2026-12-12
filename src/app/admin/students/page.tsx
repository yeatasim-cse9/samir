import { Suspense } from "react";
import { connection } from "next/server";
import { getAdminDb, isFirebaseAdminConfigured } from "@/lib/firebase/admin";
import { requireAdminPageSession } from "@/lib/auth/session";
import { fetchStudentsPage } from "@/lib/db/admin-serializers";
import { StudentsTable } from "@/components/admin/StudentsTable";
import { AdminStudentsSkeleton } from "@/components/ui";

async function AdminStudentsContent() {
  await requireAdminPageSession();
  await connection();
  const initialData = isFirebaseAdminConfigured()
    ? await fetchStudentsPage(getAdminDb(), null)
    : {
        students: [],
        totalStudents: 0,
        activeToday: 0,
        nextCursor: null,
        hasNextPage: false,
      };

  return <StudentsTable initialData={initialData} />;
}

export default function AdminStudentsPage() {
  return (
    <Suspense fallback={<AdminStudentsSkeleton />}>
      <AdminStudentsContent />
    </Suspense>
  );
}
