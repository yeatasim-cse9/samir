"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Circle } from "lucide-react";

interface TopicCompletionToggleProps {
  courseId: string;
  topicId: string;
  initialCompleted: boolean;
}

export function TopicCompletionToggle({
  courseId,
  topicId,
  initialCompleted,
}: TopicCompletionToggleProps) {
  const router = useRouter();
  const [completed, setCompleted] = useState(initialCompleted);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleToggle() {
    const nextCompleted = !completed;
    setPending(true);
    setError(null);

    try {
      const res = await fetch("/api/student/progress/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId,
          topicId,
          completed: nextCompleted,
        }),
      });

      if (!res.ok) {
        const payload = (await res.json().catch(() => ({}))) as {
          error?: string;
        };
        setError(payload.error ?? "Unable to update progress.");
        return;
      }

      setCompleted(nextCompleted);
      router.refresh();
    } catch {
      setError("Network error while saving progress.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        disabled={pending}
        onClick={() => void handleToggle()}
        className={`inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-lg border px-3.5 text-xs font-medium transition-all duration-150 ease-[cubic-bezier(0.2,0,0,1)] active:scale-[0.985] disabled:opacity-50 sm:min-h-0 sm:h-9 ${
          completed
            ? "border-[#0F766E]/30 bg-[#0F766E]/10 text-[#0F766E] hover:bg-[#0F766E]/15 dark:border-emerald-400/35 dark:bg-emerald-500/15 dark:text-emerald-300 dark:hover:bg-emerald-500/20"
            : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:border-[var(--ink-primary)]"
        }`}
      >
        {completed ? (
          <Check className="h-3.5 w-3.5" strokeWidth={1.8} />
        ) : (
          <Circle className="h-3.5 w-3.5 text-[var(--ink-muted)]" strokeWidth={1.6} />
        )}
        <span>
          {pending
            ? "Saving..."
            : completed
              ? "Completed"
              : "Mark Completed"}
        </span>
      </button>
      {error && (
        <span className="text-xs text-[var(--status-crimson)]">{error}</span>
      )}
    </div>
  );
}
