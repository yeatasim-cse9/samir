"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/AuthProvider";
import { onboardingInputSchema, usernameSchema } from "@/lib/validation/user";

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

  function handleUsernameChange(raw: string) {
    const normalized = raw.toLowerCase();
    setUsername(normalized);
    setFormError(null);

    if (!normalized) {
      setUsernameError(null);
      return;
    }

    const check = usernameSchema.safeParse(normalized);
    setUsernameError(check.success ? null : (check.error.issues[0]?.message ?? null));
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
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="rounded-lg bg-zinc-100 px-3.5 py-2 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
        Signed in as <span className="font-medium">{email}</span>
      </div>

      {formError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
        >
          {formError}
        </div>
      )}

      <div>
        <label
          htmlFor="onboarding-username"
          className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          Choose a unique username
        </label>
        <input
          id="onboarding-username"
          type="text"
          autoComplete="username"
          required
          value={username}
          onChange={(e) => handleUsernameChange(e.target.value)}
          placeholder="e.g. samir_physics"
          className="w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-400"
        />
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
          3-24 characters, lowercase letters, numbers, and underscores only.
        </p>
        {usernameError && (
          <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
            {usernameError}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="onboarding-display-name"
          className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          Display name
        </label>
        <input
          id="onboarding-display-name"
          type="text"
          autoComplete="name"
          required
          value={effectiveDisplayName}
          onChange={(e) => setDisplayNameInput(e.target.value)}
          placeholder="Your full name"
          className="w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-400"
        />
      </div>

      <button
        type="submit"
        disabled={submitting || Boolean(usernameError)}
        className="w-full rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
      >
        {submitting ? "Saving profile..." : "Complete setup"}
      </button>
    </form>
  );
}
