"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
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
import { loginInputSchema } from "@/lib/validation/user";
import { AuthShell, GoogleColorIcon } from "@/components/auth/AuthShell";
import { Button, Input } from "@/components/ui";

type PendingMethod = "email" | "google" | "reset" | null;

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showReset, setShowReset] = useState(false);
  const [pendingMethod, setPendingMethod] = useState<PendingMethod>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const submitting = pendingMethod !== null;

  async function handleEmailLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);

    const parsed = loginInputSchema.safeParse({ email, password });
    if (!parsed.success) {
      setError(
        parsed.error.issues[0]?.message ?? "Please check your email and password.",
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
      const credential = await signInWithEmailAndPassword(
        auth,
        parsed.data.email,
        parsed.data.password,
      );
      const session = await syncServerSession(credential.user);
      router.replace(getPostAuthRedirectPath(session));
      router.refresh();
    } catch (err) {
      setError(formatFirebaseAuthError(err));
    } finally {
      setPendingMethod(null);
    }
  }

  async function handleGoogleLogin() {
    setError(null);
    setNotice(null);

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

  async function handlePasswordReset() {
    setError(null);
    setNotice(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      setError("Enter a valid email address to receive a password reset link.");
      return;
    }

    if (!isFirebaseClientConfigured()) {
      setError("Firebase client configuration is missing.");
      return;
    }

    setPendingMethod("reset");
    try {
      const { auth } = getFirebaseAuth();
      await sendPasswordResetEmail(auth, trimmedEmail);
      setNotice("Password reset email sent. Check your inbox.");
      setShowReset(false);
    } catch (err) {
      setError(formatFirebaseAuthError(err));
    } finally {
      setPendingMethod(null);
    }
  }

  return (
    <AuthShell
      title="Sign in"
      subtitle="Access your courses, lessons, and 3D simulations."
      footer={
        <>
          New to Pangea Atlas?{" "}
          <Link
            href="/register"
            className="inline-flex min-h-[44px] items-center font-medium text-[var(--ink-primary)] underline underline-offset-4 hover:text-[var(--accent-primary)] sm:min-h-0"
          >
            Create an account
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

      {notice && (
        <div
          role="status"
          className="mb-5 rounded-lg border border-[#0F766E]/25 bg-[#0F766E]/10 px-3.5 py-2.5 text-sm font-medium text-[#0F766E] dark:border-emerald-400/35 dark:bg-emerald-500/15 dark:text-emerald-300"
        >
          {notice}
        </div>
      )}

      <button
        type="button"
        onClick={handleGoogleLogin}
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

      <form onSubmit={handleEmailLogin} className="space-y-4">
        <div>
          <label
            htmlFor="login-email"
            className="mb-1.5 block text-xs font-medium text-[var(--ink-secondary)]"
          >
            Email address
          </label>
          <Input
            id="login-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
        </div>

        {!showReset && (
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label
                htmlFor="login-password"
                className="block text-xs font-medium text-[var(--ink-secondary)]"
              >
                Password
              </label>
              <button
                type="button"
                onClick={() => {
                  setShowReset(true);
                  setError(null);
                  setNotice(null);
                }}
                className="inline-flex min-h-[44px] cursor-pointer items-center text-xs font-medium text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)] sm:min-h-0"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative">
              <Input
                id="login-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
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
        )}

        {showReset ? (
          <div className="space-y-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-4">
            <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
              Send a password reset link to the email address entered above.
            </p>
            <div className="space-y-2">
              <Button
                type="button"
                variant="primary"
                size="lg"
                onClick={handlePasswordReset}
                disabled={submitting}
                className="w-full"
              >
                {pendingMethod === "reset" ? (
                  <>
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      strokeWidth={1.7}
                      aria-hidden="true"
                    />
                    <span>Sending reset link...</span>
                  </>
                ) : (
                  "Send reset link"
                )}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setShowReset(false);
                  setError(null);
                }}
                disabled={submitting}
                className="w-full"
              >
                Back to sign in
              </Button>
            </div>
          </div>
        ) : (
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
                <span>Signing in...</span>
              </>
            ) : (
              "Sign in"
            )}
          </Button>
        )}
      </form>
    </AuthShell>
  );
}
