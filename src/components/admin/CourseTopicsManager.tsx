"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  slugifyTitle,
  type SerializedCourse,
  type SerializedTopic,
} from "@/lib/db/types";

interface CourseTopicsManagerProps {
  course: SerializedCourse;
  initialTopics: SerializedTopic[];
}

export function CourseTopicsManager({
  course,
  initialTopics,
}: CourseTopicsManagerProps) {
  const [topics, setTopics] = useState<SerializedTopic[]>(initialTopics);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [summary, setSummary] = useState("");
  const [order, setOrder] = useState<number>(initialTopics.length + 1);
  const [isPublished, setIsPublished] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleTitleChange(value: string) {
    setTitle(value);
    if (!slugEdited) {
      setSlug(slugifyTitle(value));
    }
  }

  async function handleCreateTopic(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setBusy(true);

    try {
      const res = await fetch(`/api/admin/courses/${course.id}/topics`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          slug,
          summary,
          order: Number(order) || 0,
          isPublished,
        }),
      });

      const payload = (await res.json().catch(() => ({}))) as {
        topic?: SerializedTopic;
        error?: string;
      };

      if (!res.ok || !payload.topic) {
        setError(payload.error ?? "Failed to create topic.");
        return;
      }

      const next = [...topics, payload.topic].sort((a, b) => a.order - b.order);
      setTopics(next);
      setTitle("");
      setSlug("");
      setSlugEdited(false);
      setSummary("");
      setOrder(next.length + 1);
      setIsPublished(false);
    } finally {
      setBusy(false);
    }
  }

  async function handleTogglePublish(topic: SerializedTopic) {
    setError(null);
    setBusy(true);
    try {
      const res = await fetch(
        `/api/admin/courses/${course.id}/topics/${topic.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isPublished: !topic.isPublished }),
        },
      );

      const payload = (await res.json().catch(() => ({}))) as {
        topic?: SerializedTopic;
        error?: string;
      };

      if (!res.ok || !payload.topic) {
        setError(payload.error ?? "Failed to update topic.");
        return;
      }

      setTopics((prev) =>
        prev.map((t) => (t.id === topic.id ? payload.topic! : t)),
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(topic: SerializedTopic) {
    const confirmed = window.confirm(
      `Delete topic "${topic.title}" and any uploaded HTML simulation?`,
    );
    if (!confirmed) return;

    setError(null);
    setBusy(true);
    try {
      const res = await fetch(
        `/api/admin/courses/${course.id}/topics/${topic.id}`,
        { method: "DELETE" },
      );

      const payload = (await res.json().catch(() => ({}))) as {
        error?: string;
      };

      if (!res.ok) {
        setError(payload.error ?? "Failed to delete topic.");
        return;
      }

      setTopics((prev) => prev.filter((t) => t.id !== topic.id));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/admin/courses"
          className="text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200"
        >
          &larr; Back to Courses
        </Link>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight">{course.title}</h1>
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
              course.isPublished
                ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                : "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
            }`}
          >
            {course.isPublished ? "Published" : "Draft"}
          </span>
        </div>
        <p className="mt-1 text-xs font-mono text-zinc-500">
          Course ID: {course.id} &middot; /{course.slug}
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
        >
          {error}
        </div>
      )}

      <form
        onSubmit={handleCreateTopic}
        className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
      >
        <h2 className="text-base font-semibold">Add New Topic</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Topic Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="e.g. Simple Harmonic Motion"
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Slug
            </label>
            <input
              type="text"
              required
              value={slug}
              onChange={(e) => {
                setSlugEdited(true);
                setSlug(e.target.value.toLowerCase());
              }}
              placeholder="simple-harmonic-motion"
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 font-mono text-sm outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Summary
            </label>
            <input
              type="text"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Short 1-line lesson overview"
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>

          <div className="flex items-end gap-4">
            <div className="w-28">
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Order
              </label>
              <input
                type="number"
                min={0}
                value={order}
                onChange={(e) => setOrder(Number(e.target.value))}
                className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-950"
              />
            </div>

            <label className="flex cursor-pointer items-center gap-2 pb-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="h-4 w-4 rounded border-zinc-300"
              />
              Publish topic
            </label>
          </div>
        </div>

        <button
          type="submit"
          disabled={busy}
          className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          {busy ? "Creating..." : "Create Topic"}
        </button>
      </form>

      <div className="space-y-3">
        {topics.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-8 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900">
            No topics in this course yet.
          </div>
        ) : (
          topics.map((topic) => (
            <div
              key={topic.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-zinc-100 px-2 py-0.5 font-mono text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                    #{topic.order}
                  </span>
                  <h3 className="text-base font-semibold">{topic.title}</h3>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      topic.isPublished
                        ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                        : "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                    }`}
                  >
                    {topic.isPublished ? "Published" : "Draft"}
                  </span>
                  {topic.simulation.storagePath ? (
                    <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-medium text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300">
                      Sim v{topic.simulation.version}
                      {!topic.simulation.enabled ? " (Disabled)" : ""}
                    </span>
                  ) : (
                    <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs text-zinc-500 dark:bg-zinc-800">
                      No Simulation
                    </span>
                  )}
                </div>
                <p className="text-xs font-mono text-zinc-500">
                  /{topic.slug} &middot; {topic.readingTimeMin} min read
                </p>
                {topic.summary && (
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">
                    {topic.summary}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleTogglePublish(topic)}
                  className="rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-medium transition hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
                >
                  {topic.isPublished ? "Unpublish" : "Publish"}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleDelete(topic)}
                  className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50 dark:border-red-900/50 dark:text-red-400 dark:hover:bg-red-950/40"
                >
                  Delete
                </button>
                <Link
                  href={`/admin/courses/${course.id}/topics/${topic.id}`}
                  className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-indigo-500"
                >
                  Open Studio &rarr;
                </Link>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
