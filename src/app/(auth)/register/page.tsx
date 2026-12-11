"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signInWithPopup,
  updateProfile,
} from "firebase/auth";
import {
  getFirebaseClient,
  isFirebaseClientConfigured,
} from "@/lib/firebase/client";
import {
  formatFirebaseAuthError,
  getPostAuthRedirectPath,
  syncServerSession,
} from "@/lib/auth/client-session";
import { registerInputSchema } from "@/lib/validation/user";
import { AuthShell, GoogleColorIcon } from "@/components/auth/AuthShell";
import { Button, Input } from "@/components/ui";

export default function RegisterPage() {
  const router = useRouter();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleRegister(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const parsed = registerInputSchema.safeParse({
      displayName,
      email,
      password,
    });
    if (!parsed.success) {
      setError(
        parsed.error.issues[0]?.message ?? "Please complete all fields validly.",
      );
      return;
    }

    if (!isFirebaseClientConfigured()) {
      setError("Firebase client configuration is missing.");
      return;
    }

    setSubmitting(true);
    try {
      const { auth } = getFirebaseClient();
      const credential = await createUserWithEmailAndPassword(
        auth,
        parsed.data.email,
        parsed.data.password,
      );

      await updateProfile(credential.user, {
        displayName: parsed.data.displayName,
      });

      await sendEmailVerification(credential.user).catch(() => undefined);

      const session = await syncServerSession(credential.user);
      router.replace(getPostAuthRedirectPath(session));
      router.refresh();
    } catch (err) {
      setError(formatFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogleSignUp() {
    setError(null);

    if (!isFirebaseClientConfigured()) {
      setError("Firebase client configuration is missing.");
      return;
    }

    setSubmitting(true);
    try {
      const { auth, googleProvider } = getFirebaseClient();
      const credential = await signInWithPopup(auth, googleProvider);
      const session = await syncServerSession(credential.user);
      router.replace(getPostAuthRedirectPath(session));
      router.refresh();
    } catch (err) {
      setError(formatFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell
      title="Create your account"
      subtitle="Join interactive courses and launch sandboxed 3D simulations."
      footer={
        <>
          Already have an account?{" "}
          <Link
            href="/login"
            className="inline-flex min-h-[44px] items-center font-medium text-[var(--ink-primary)] underline underline-offset-4 hover:text-[var(--accent-primary)] sm:min-h-0"
          >
            Sign in
          </Link>
        </>
      }
    >
      {error && (
        <div
          role="alert"
          className="mb-5 rounded-lg border border-[#BE123C]/25 bg-[#BE123C]/8 px-3.5 py-2.5 text-sm text-[#BE123C] dark:border-rose-400/35 dark:bg-rose-500/15 dark:text-rose-300"
        >
          {error}
        </div>
      )}

      <button
        type="button"
        onClick={handleGoogleSignUp}
        disabled={submitting}
        className="flex h-11 min-h-[44px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 text-sm font-medium text-[var(--ink-primary)] transition-all duration-150 ease-[cubic-bezier(0.2,0,0,1)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)] active:scale-[0.985] disabled:opacity-45"
      >
        <GoogleColorIcon />
        <span>Continue with Google</span>
      </button>

      <div className="my-6 flex items-center gap-3">
        <div className="h-px flex-1 bg-[var(--border-hairline)]" />
        <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--ink-muted)]">
          or email
        </span>
        <div className="h-px flex-1 bg-[var(--border-hairline)]" />
      </div>

      <form onSubmit={handleRegister} className="space-y-4">
        <div>
          <label
            htmlFor="register-name"
            className="mb-1.5 block text-xs font-medium text-[var(--ink-secondary)]"
          >
            Full name
          </label>
          <Input
            id="register-name"
            type="text"
            autoComplete="name"
            required
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Samir Rahman"
          />
        </div>

        <div>
          <label
            htmlFor="register-email"
            className="mb-1.5 block text-xs font-medium text-[var(--ink-secondary)]"
          >
            Email address
          </label>
          <Input
            id="register-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="student@example.com"
          />
        </div>

        <div>
          <label
            htmlFor="register-password"
            className="mb-1.5 block text-xs font-medium text-[var(--ink-secondary)]"
          >
            Password
          </label>
          <Input
            id="register-password"
            type="password"
            autoComplete="new-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 8 characters"
          />
        </div>

        <Button
          type="submit"
          variant="ink"
          size="lg"
          disabled={submitting}
          className="w-full"
        >
          {submitting ? "Creating account..." : "Create account"}
        </Button>
      </form>
    </AuthShell>
  );
}
