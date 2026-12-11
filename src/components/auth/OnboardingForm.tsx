"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, AlertCircle } from "lucide-react";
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
      <div className="flex items-center justify-between rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-xs">
        <span className="truncate text-[var(--ink-secondary)]">
          Account:{" "}
          <strong className="font-medium text-[var(--ink-primary)]">
            {email}
          </strong>
        </span>
        <span className="ml-2 shrink-0 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[var(--ink-primary)]">
          @{username || "handle"}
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
        <div className="mb-1.5 flex items-center justify-between">
          <label
            htmlFor="onboarding-username"
            className="block text-xs font-medium text-[var(--ink-secondary)]"
          >
            Unique username
          </label>
          {isUsernameValid && !usernameError && (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--status-emerald)]">
              <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.6} />
              Valid format
            </span>
          )}
        </div>
        <Input
          id="onboarding-username"
          type="text"
          autoComplete="username"
          required
          value={username}
          onChange={(e) => handleUsernameChange(e.target.value)}
          placeholder="samir_physics"
          className="font-mono"
        />
        <p className="mt-1.5 text-xs text-[var(--ink-muted)]">
          3&ndash;24 chars: lowercase letters, numbers, and underscores.
        </p>
        {usernameError && (
          <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-[var(--status-crimson)]">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.6} />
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
        {submitting ? "Reserving handle..." : "Complete setup"}
      </Button>
    </form>
  );
}
