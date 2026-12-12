import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getServerSession, getUserProfileByUid } from "@/lib/auth/session";
import { AuthShell } from "@/components/auth/AuthShell";
import { OnboardingForm } from "@/components/auth/OnboardingForm";
import { Skeleton } from "@/components/ui";

async function OnboardingGate() {
  const session = await getServerSession();
  if (!session) {
    redirect("/login");
  }

  const profile = await getUserProfileByUid(session.uid);
  if (profile) {
    redirect(session.isAdmin ? "/admin" : "/dashboard");
  }

  return (
    <OnboardingForm
      email={session.email ?? "your account"}
      isAdmin={session.isAdmin}
    />
  );
}

export default function OnboardingPage() {
  return (
    <AuthShell
      title="Choose your username"
      subtitle="Reserve a unique @username for your Pangea Atlas profile."
    >
      <Suspense
        fallback={
          <div className="space-y-4 py-1">
            <Skeleton className="h-11 w-full" />
            <Skeleton className="h-11 w-full" />
            <Skeleton className="h-11 w-full" />
            <Skeleton className="h-11 w-full" />
          </div>
        }
      >
        <OnboardingGate />
      </Suspense>
    </AuthShell>
  );
}
