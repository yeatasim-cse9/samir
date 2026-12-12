"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Circle, Loader2 } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { onboardingInputSchema, usernameSchema } from "@/lib/validation/user";
import { Button, Input } from "@/components/ui";

interface OnboardingFormProps {
  email: string;
  isAdmin: boolean;
}

export function OnboardingForm({ email, isAdmin }: OnboardingFormProps) {
  const router = useRouter();
  const { user } = useAuth();
  const [username, setUsername] = useState("");
  const [displayNameInput, setDisplayNameInput] = useState<string | null>(null);
  const [usernameError, setUsernameError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const effectiveDisplayName = displayNameInput ?? user?.displayName ?? "";

  const hasValidLength = username.length >= 3 && username.length <= 24;
  const hasValidChars =
    username.length > 0 && /^[a-z0-9_]+$/.test(username);
  const isUsernameValid =
    username.length > 0 && usernameSchema.safeParse(username).success;

  function handleUsernameChange(raw: string) {
    const normalized = raw.toLowerCase();
    setUsername(normalized);
    setFormError(null);

    if (!normalized) {
      setUsernameError(null);
      return;
    }

    const check = usernameSchema.safeParse(normalized);
    setUsernameError(
      check.success ? null : (check.error.issues[0]?.message ?? null),
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const parsed = onboardingInputSchema.safeParse({
      username,
      displayName: effectiveDisplayName,
    });

    if (!parsed.success) {
      const fieldErrors = parsed.error.flatten().fieldErrors;
      setUsernameError(fieldErrors.username?.[0] ?? null);
      setFormError(
        fieldErrors.displayName?.[0] ??
          fieldErrors.username?.[0] ??
          "Please fix the highlighted fields.",
      );
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/auth/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        error?: string;
        code?: string;
      };

      if (response.status === 409 && payload.code === "USERNAME_TAKEN") {
        setUsernameError(payload.error ?? "That username is already taken.");
        return;
      }

      if (!response.ok) {
        setFormError(payload.error ?? "Could not complete onboarding.");
        return;
      }

      router.replace(isAdmin ? "/admin" : "/dashboard");
      router.refresh();
    } catch {
      setFormError("Network error while saving your profile.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-xs">
        <span className="truncate text-[var(--ink-secondary)]">
          Account:{" "}
          <strong className="font-medium text-[var(--ink-primary)]">
            {email}
          </strong>
        </span>
        <span
          aria-live="polite"
          className={`shrink-0 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium transition-colors ${
            isUsernameValid && !usernameError
              ? "border-[#0F766E]/30 bg-[#0F766E]/10 text-[#0F766E] dark:border-emerald-400/35 dark:bg-emerald-500/15 dark:text-emerald-300"
              : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)]"
          }`}
        >
          @{username || "username"}
        </span>
      </div>

      {formError && (
        <div
          role="alert"
          className="rounded-lg border border-[#BE123C]/25 bg-[#BE123C]/8 px-3.5 py-2.5 text-sm text-[#BE123C] dark:border-rose-400/35 dark:bg-rose-500/15 dark:text-rose-300"
        >
          {formError}
        </div>
      )}

      <div>
        <label
          htmlFor="onboarding-username"
          className="mb-1.5 block text-xs font-medium text-[var(--ink-secondary)]"
        >
          Username
        </label>
        <Input
          id="onboarding-username"
          type="text"
          autoComplete="username"
          required
          value={username}
          onChange={(e) => handleUsernameChange(e.target.value)}
          placeholder="your_username"
          className="font-mono"
        />

        <ul className="mt-2.5 space-y-1.5 text-xs">
          <li
            className={`flex items-center gap-1.5 transition-colors ${
              hasValidLength
                ? "text-[var(--status-emerald)]"
                : "text-[var(--ink-muted)]"
            }`}
          >
            {hasValidLength ? (
              <CheckCircle2
                className="h-3.5 w-3.5 shrink-0"
                strokeWidth={1.7}
                aria-hidden="true"
              />
            ) : (
              <Circle
                className="h-3.5 w-3.5 shrink-0"
                strokeWidth={1.6}
                aria-hidden="true"
              />
            )}
            <span>3&ndash;24 characters</span>
          </li>
          <li
            className={`flex items-center gap-1.5 transition-colors ${
              hasValidChars
                ? "text-[var(--status-emerald)]"
                : "text-[var(--ink-muted)]"
            }`}
          >
            {hasValidChars ? (
              <CheckCircle2
                className="h-3.5 w-3.5 shrink-0"
                strokeWidth={1.7}
                aria-hidden="true"
              />
            ) : (
              <Circle
                className="h-3.5 w-3.5 shrink-0"
                strokeWidth={1.6}
                aria-hidden="true"
              />
            )}
            <span>Lowercase letters, numbers, or underscores</span>
          </li>
        </ul>

        {usernameError && (
          <p
            role="alert"
            className="mt-2 flex items-center gap-1.5 text-xs font-medium text-[var(--status-crimson)]"
          >
            <AlertCircle
              className="h-3.5 w-3.5 shrink-0"
              strokeWidth={1.7}
              aria-hidden="true"
            />
            <span>{usernameError}</span>
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="onboarding-display-name"
          className="mb-1.5 block text-xs font-medium text-[var(--ink-secondary)]"
        >
          Display name
        </label>
        <Input
          id="onboarding-display-name"
          type="text"
          autoComplete="name"
          required
          value={effectiveDisplayName}
          onChange={(e) => setDisplayNameInput(e.target.value)}
          placeholder="Your full name"
        />
      </div>

      <Button
        type="submit"
        variant="ink"
        size="lg"
        disabled={submitting || Boolean(usernameError)}
        className="w-full"
      >
        {submitting ? (
          <>
            <Loader2
              className="h-4 w-4 animate-spin"
              strokeWidth={1.7}
              aria-hidden="true"
            />
            <span>Reserving username...</span>
          </>
        ) : (
          "Complete setup"
        )}
      </Button>
    </form>
  );
}
