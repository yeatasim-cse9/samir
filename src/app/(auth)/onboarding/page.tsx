import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getServerSession, getUserProfileByUid } from "@/lib/auth/session";
import { OnboardingForm } from "@/components/auth/OnboardingForm";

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
    <main className="flex min-h-screen items-center justify-center bg-zinc-50 px-4 py-12 dark:bg-zinc-950">
      <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mb-6 space-y-1.5 text-center">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            Finish setting up your profile
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Reserve your unique handle to unlock courses and simulations
          </p>
        </div>

        <Suspense
          fallback={
            <div className="py-6 text-center text-sm text-zinc-500">
              Checking your session...
            </div>
          }
        >
          <OnboardingGate />
        </Suspense>
      </div>
    </main>
  );
}
