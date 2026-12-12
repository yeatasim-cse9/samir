import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth/session";
import { AuthProvider } from "@/components/auth/AuthProvider";
import { AdminShell } from "@/components/admin/AdminShell";
import { PageSkeleton } from "@/components/ui";

async function AdminLayoutGate({ children }: { children: ReactNode }) {
  const session = await getServerSession();
  if (!session) {
    redirect("/login");
  }
  if (!session.isAdmin) {
    redirect("/dashboard");
  }

  return (
    <AuthProvider>
      <AdminShell adminIdentity={session.email ?? session.uid}>
        {children}
      </AdminShell>
    </AuthProvider>
  );
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--bg-canvas)] p-8">
          <div className="mx-auto max-w-6xl">
            <PageSkeleton />
          </div>
        </div>
      }
    >
      <AdminLayoutGate>{children}</AdminLayoutGate>
    </Suspense>
  );
}
