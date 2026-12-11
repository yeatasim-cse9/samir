"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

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
        className={`rounded-xl px-4 py-2 text-xs font-semibold transition disabled:opacity-50 ${
          completed
            ? "border border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300"
            : "border border-zinc-300 bg-white text-zinc-800 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
        }`}
      >
        {pending
          ? "Saving..."
          : completed
            ? "\u2713 Completed"
            : "Mark as Completed"}
      </button>
      {error && (
        <span className="text-xs text-red-600 dark:text-red-400">{error}</span>
      )}
    </div>
  );
}
