"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight, Box, FileText, Plus, X } from "lucide-react";
import {
  slugifyTitle,
  type SerializedCourse,
  type SerializedTopic,
} from "@/lib/db/types";
import { Badge, Button, EmptyState, Input } from "@/components/ui";

interface CourseTopicsManagerProps {
  course: SerializedCourse;
  initialTopics: SerializedTopic[];
}

export function CourseTopicsManager({
  course,
  initialTopics,
}: CourseTopicsManagerProps) {
  const [topics, setTopics] = useState<SerializedTopic[]>(initialTopics);
  const [showCreate, setShowCreate] = useState(initialTopics.length === 0);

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
      setShowCreate(false);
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
    <div className="space-y-6">
      <header className="space-y-3 border-b border-[var(--border-hairline)] pb-6">
        <nav className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
          <Link
            href="/admin/courses"
            className="inline-flex min-h-[44px] items-center transition-colors hover:text-[var(--ink-primary)] sm:min-h-0"
          >
            Courses
          </Link>
          <span>/</span>
          <span className="truncate text-[var(--ink-primary)]">{course.title}</span>
        </nav>

        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-display text-3xl font-medium leading-[1.25] tracking-tight text-[var(--ink-primary)]">
                {course.title}
              </h1>
              <Badge tone={course.isPublished ? "emerald" : "ochre"}>
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    course.isPublished
                      ? "bg-[var(--status-emerald)]"
                      : "bg-[var(--status-amber)]"
                  }`}
                />
                {course.isPublished ? "Published" : "Draft"}
              </Badge>
            </div>
            <p className="mt-1 font-mono text-xs text-[var(--ink-muted)]">
              ID: {course.id} &middot; /{course.slug}
            </p>
          </div>

          <Button
            variant={showCreate ? "secondary" : "primary"}
            onClick={() => setShowCreate((prev) => !prev)}
          >
            {showCreate ? (
              <>
                <X className="h-4 w-4" strokeWidth={1.6} />
                <span>Close Form</span>
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" strokeWidth={1.6} />
                <span>New Topic</span>
              </>
            )}
          </Button>
        </div>
      </header>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-[#BE123C]/25 bg-[#BE123C]/8 px-4 py-3 text-sm text-[#BE123C] dark:border-rose-400/35 dark:bg-rose-500/15 dark:text-rose-300"
        >
          {error}
        </div>
      )}

      {showCreate && (
        <form
          onSubmit={handleCreateTopic}
          className="space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6"
        >
          <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
            Add New Topic
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--ink-secondary)]">
                Topic title
              </label>
              <Input
                type="text"
                required
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="e.g. Simple Harmonic Motion"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--ink-secondary)]">
                Slug
              </label>
              <Input
                type="text"
                required
                value={slug}
                onChange={(e) => {
                  setSlugEdited(true);
                  setSlug(e.target.value.toLowerCase());
                }}
                placeholder="simple-harmonic-motion"
                className="font-mono"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--ink-secondary)]">
                Summary
              </label>
              <Input
                type="text"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Short 1-line lesson overview"
              />
            </div>

            <div className="flex items-end gap-4">
              <div className="w-28">
                <label className="mb-1.5 block text-xs font-medium text-[var(--ink-secondary)]">
                  Order
                </label>
                <Input
                  type="number"
                  min={0}
                  value={order}
                  onChange={(e) => setOrder(Number(e.target.value))}
                />
              </div>

              <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-xs font-medium text-[var(--ink-primary)] sm:min-h-0 sm:pb-3">
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                  className="h-4 w-4 rounded border-[var(--border-strong)] accent-[var(--accent-primary)]"
                />
                Publish topic
              </label>
            </div>
          </div>

          <Button type="submit" variant="ink" disabled={busy}>
            {busy ? "Creating..." : "Create Topic"}
          </Button>
        </form>
      )}

      {topics.length === 0 ? (
        <EmptyState
          icon={<FileText className="h-5 w-5" strokeWidth={1.6} />}
          title="No topics in this course"
          description="Add your first lesson chapter above, then open the Topic Studio to author Markdown and upload a simulation."
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          <div className="hidden grid-cols-12 border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-5 py-2.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--ink-muted)] md:grid">
            <div className="col-span-1">Order</div>
            <div className="col-span-4">Topic</div>
            <div className="col-span-2">Status</div>
            <div className="col-span-2">Lab</div>
            <div className="col-span-3 text-right">Actions</div>
          </div>

          <div className="divide-y divide-[var(--border-hairline)]">
            {topics.map((topic) => (
              <div key={topic.id} className="px-5 py-4">
                {/* Mobile stacked card (< md) */}
                <div className="space-y-3 md:hidden">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs tabular-nums text-[var(--ink-muted)]">
                        {String(topic.order).padStart(2, "0")}
                      </span>
                      {topic.simulation.storagePath && (
                        <Badge tone="cinema" className="font-mono text-[10px]">
                          <Box className="h-3 w-3" strokeWidth={1.6} />
                          v{topic.simulation.version}
                          {!topic.simulation.enabled ? " OFF" : ""}
                        </Badge>
                      )}
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-secondary)]">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          topic.isPublished
                            ? "bg-[var(--status-emerald)]"
                            : "bg-[var(--status-amber)]"
                        }`}
                      />
                      {topic.isPublished ? "Published" : "Draft"}
                    </span>
                  </div>

                  <div className="min-w-0">
                    <p className="font-display text-lg font-medium leading-[1.25] text-[var(--ink-primary)]">
                      {topic.title}
                    </p>
                    <p className="truncate font-mono text-xs text-[var(--ink-muted)]">
                      /{topic.slug} &middot; {topic.readingTimeMin} MIN
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={busy}
                      onClick={() => handleTogglePublish(topic)}
                    >
                      {topic.isPublished ? "Unpublish" : "Publish"}
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      disabled={busy}
                      onClick={() => handleDelete(topic)}
                    >
                      Delete
                    </Button>
                    <Link
                      href={`/admin/courses/${course.id}/topics/${topic.id}`}
                      className="ml-auto inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[var(--ink-primary)] px-3.5 text-xs font-medium text-[var(--bg-canvas)] transition-opacity duration-150 hover:opacity-90"
                    >
                      <span>Studio</span>
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
                    </Link>
                  </div>
                </div>

                {/* Desktop table row (md+) */}
                <div className="hidden items-center gap-4 md:grid md:grid-cols-12">
                  <div className="font-mono text-xs tabular-nums text-[var(--ink-muted)] md:col-span-1">
                    {String(topic.order).padStart(2, "0")}
                  </div>

                  <div className="min-w-0 md:col-span-4">
                    <p className="truncate text-sm font-semibold text-[var(--ink-primary)]">
                      {topic.title}
                    </p>
                    <p className="truncate font-mono text-[11px] text-[var(--ink-muted)]">
                      /{topic.slug} &middot; {topic.readingTimeMin} MIN
                    </p>
                  </div>

                  <div className="md:col-span-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-secondary)]">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          topic.isPublished
                            ? "bg-[var(--status-emerald)]"
                            : "bg-[var(--status-amber)]"
                        }`}
                      />
                      {topic.isPublished ? "Published" : "Draft"}
                    </span>
                  </div>

                  <div className="md:col-span-2">
                    {topic.simulation.storagePath ? (
                      <Badge tone="cinema" className="font-mono text-[10px]">
                        <Box className="h-3 w-3" strokeWidth={1.6} />
                        v{topic.simulation.version}
                        {!topic.simulation.enabled ? " OFF" : ""}
                      </Badge>
                    ) : (
                      <span className="font-mono text-[11px] text-[var(--ink-muted)]">
                        None
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-1.5 md:col-span-3">
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={busy}
                      onClick={() => handleTogglePublish(topic)}
                    >
                      {topic.isPublished ? "Unpublish" : "Publish"}
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      disabled={busy}
                      onClick={() => handleDelete(topic)}
                    >
                      Delete
                    </Button>
                    <Link
                      href={`/admin/courses/${course.id}/topics/${topic.id}`}
                      className="inline-flex h-8 items-center gap-1 rounded-lg bg-[var(--ink-primary)] px-3 text-xs font-medium text-[var(--bg-canvas)] transition-opacity duration-150 hover:opacity-90"
                    >
                      <span>Studio</span>
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
