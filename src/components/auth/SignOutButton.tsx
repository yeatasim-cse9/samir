"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { Button } from "@/components/ui";

export function SignOutButton({ fullWidth = false }: { fullWidth?: boolean }) {
  const router = useRouter();
  const { signOut } = useAuth();
  const [pending, setPending] = useState(false);

  async function handleSignOut() {
    setPending(true);
    try {
      await signOut();
      router.replace("/login");
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return (
    <Button
      variant="secondary"
      size="sm"
      onClick={handleSignOut}
      disabled={pending}
      className={fullWidth ? "w-full justify-start" : ""}
    >
      <LogOut className="h-3.5 w-3.5" strokeWidth={1.6} />
      <span>{pending ? "Signing out..." : "Sign out"}</span>
    </Button>
  );
}
