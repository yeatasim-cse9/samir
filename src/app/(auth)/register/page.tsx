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
import { Eye, EyeOff, Loader2 } from "lucide-react";
import {
  getFirebaseAuth,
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

type PendingMethod = "email" | "google" | null;

export default function RegisterPage() {
  const router = useRouter();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [pendingMethod, setPendingMethod] = useState<PendingMethod>(null);
  const [error, setError] = useState<string | null>(null);

  const submitting = pendingMethod !== null;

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

    setPendingMethod("email");
    try {
      const { auth } = getFirebaseAuth();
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
      setPendingMethod(null);
    }
  }

  async function handleGoogleSignUp() {
    setError(null);

    if (!isFirebaseClientConfigured()) {
      setError("Firebase client configuration is missing.");
      return;
    }

    setPendingMethod("google");
    try {
      const { auth, googleProvider } = getFirebaseAuth();
      const credential = await signInWithPopup(auth, googleProvider);
      const session = await syncServerSession(credential.user);
      router.replace(getPostAuthRedirectPath(session));
      router.refresh();
    } catch (err) {
      setError(formatFirebaseAuthError(err));
    } finally {
      setPendingMethod(null);
    }
  }

  return (
    <AuthShell
      title="Create your account"
      subtitle="Start reading structured lessons and running interactive 3D labs."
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
        className="flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 text-sm font-medium text-[var(--ink-primary)] transition-all duration-150 ease-[cubic-bezier(0.2,0,0,1)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)] active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-45"
      >
        {pendingMethod === "google" ? (
          <Loader2
            className="h-4 w-4 animate-spin text-[var(--ink-secondary)]"
            strokeWidth={1.7}
            aria-hidden="true"
          />
        ) : (
          <GoogleColorIcon />
        )}
        <span>
          {pendingMethod === "google"
            ? "Connecting to Google..."
            : "Continue with Google"}
        </span>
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
            placeholder="Your full name"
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
            placeholder="you@example.com"
          />
        </div>

        <div>
          <label
            htmlFor="register-password"
            className="mb-1.5 block text-xs font-medium text-[var(--ink-secondary)]"
          >
            Password
          </label>
          <div className="relative">
            <Input
              id="register-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              className="pr-12"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              className="absolute inset-y-0 right-0 flex min-w-[44px] cursor-pointer items-center justify-center rounded-r-lg text-[var(--ink-muted)] transition-colors hover:text-[var(--ink-primary)]"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" strokeWidth={1.6} />
              ) : (
                <Eye className="h-4 w-4" strokeWidth={1.6} />
              )}
            </button>
          </div>
        </div>

        <Button
          type="submit"
          variant="ink"
          size="lg"
          disabled={submitting}
          className="w-full"
        >
          {pendingMethod === "email" ? (
            <>
              <Loader2
                className="h-4 w-4 animate-spin"
                strokeWidth={1.7}
                aria-hidden="true"
              />
              <span>Creating account...</span>
            </>
          ) : (
            "Create account"
          )}
        </Button>
      </form>
    </AuthShell>
  );
}
