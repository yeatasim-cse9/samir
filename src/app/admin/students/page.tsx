import { Suspense } from "react";
import { getAdminDb, isFirebaseAdminConfigured } from "@/lib/firebase/admin";
import { fetchStudentsPage } from "@/lib/db/admin-serializers";
import { StudentsTable } from "@/components/admin/StudentsTable";

async function AdminStudentsContent() {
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
    <Suspense
      fallback={
        <div className="py-12 text-center text-sm text-zinc-500">
          Loading student analytics...
        </div>
      }
    >
      <AdminStudentsContent />
    </Suspense>
  );
}
