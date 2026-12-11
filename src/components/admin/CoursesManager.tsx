"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Plus, X } from "lucide-react";
import { slugifyTitle, type SerializedCourse } from "@/lib/db/types";
import { Button, EmptyState, Input, Textarea } from "@/components/ui";

interface CoursesManagerProps {
  initialCourses: SerializedCourse[];
}

export function CoursesManager({ initialCourses }: CoursesManagerProps) {
  const [courses, setCourses] = useState<SerializedCourse[]>(initialCourses);
  const [showCreate, setShowCreate] = useState(initialCourses.length === 0);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [description, setDescription] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [order, setOrder] = useState<number>(initialCourses.length + 1);
  const [isPublished, setIsPublished] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editSlug, setEditSlug] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editThumbnailUrl, setEditThumbnailUrl] = useState("");
  const [editOrder, setEditOrder] = useState(0);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleTitleChange(value: string) {
    setTitle(value);
    if (!slugEdited) {
      setSlug(slugifyTitle(value));
    }
  }

  async function handleCreateCourse(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setBusy(true);

    try {
      const res = await fetch("/api/admin/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          slug,
          description,
          thumbnailUrl,
          order: Number(order) || 0,
          isPublished,
        }),
      });

      const payload = (await res.json().catch(() => ({}))) as {
        course?: SerializedCourse;
        error?: string;
      };

      if (!res.ok || !payload.course) {
        setError(payload.error ?? "Failed to create course.");
        return;
      }

      const next = [...courses, payload.course].sort(
        (a, b) => a.order - b.order,
      );
      setCourses(next);
      setTitle("");
      setSlug("");
      setSlugEdited(false);
      setDescription("");
      setThumbnailUrl("");
      setOrder(next.length + 1);
      setIsPublished(false);
      setShowCreate(false);
    } finally {
      setBusy(false);
    }
  }

  function startEditing(course: SerializedCourse) {
    setEditingId(course.id);
    setEditTitle(course.title);
    setEditSlug(course.slug);
    setEditDescription(course.description);
    setEditThumbnailUrl(course.thumbnailUrl);
    setEditOrder(course.order);
    setError(null);
  }

  async function handleSaveEdit(courseId: string) {
    setError(null);
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/courses/${courseId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editTitle,
          slug: editSlug,
          description: editDescription,
          thumbnailUrl: editThumbnailUrl,
          order: Number(editOrder) || 0,
        }),
      });

      const payload = (await res.json().catch(() => ({}))) as {
        course?: SerializedCourse;
        error?: string;
      };

      if (!res.ok || !payload.course) {
        setError(payload.error ?? "Failed to update course.");
        return;
      }

      setCourses((prev) =>
        prev
          .map((c) => (c.id === courseId ? payload.course! : c))
          .sort((a, b) => a.order - b.order),
      );
      setEditingId(null);
    } finally {
      setBusy(false);
    }
  }

  async function handleTogglePublish(course: SerializedCourse) {
    setError(null);
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/courses/${course.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: !course.isPublished }),
      });

      const payload = (await res.json().catch(() => ({}))) as {
        course?: SerializedCourse;
        error?: string;
      };

      if (!res.ok || !payload.course) {
        setError(payload.error ?? "Failed to update publish status.");
        return;
      }

      setCourses((prev) =>
        prev.map((c) => (c.id === course.id ? payload.course! : c)),
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(course: SerializedCourse) {
    const confirmed = window.confirm(
      `Delete "${course.title}" and all ${course.topicCount} topic(s) + uploaded simulations?`,
    );
    if (!confirmed) return;

    setError(null);
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/courses/${course.id}`, {
        method: "DELETE",
      });

      const payload = (await res.json().catch(() => ({}))) as {
        error?: string;
      };

      if (!res.ok) {
        setError(payload.error ?? "Failed to delete course.");
        return;
      }

      setCourses((prev) => prev.filter((c) => c.id !== course.id));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-hairline)] pb-6">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
            CURRICULUM
          </p>
          <h1 className="mt-1 font-display text-3xl font-medium leading-[1.25] tracking-tight text-[var(--ink-primary)]">
            Courses &amp; Labs
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">
            Create, order, and publish courses. Open any course to edit chapters
            and simulations.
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
              <span>New Course</span>
            </>
          )}
        </Button>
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
          onSubmit={handleCreateCourse}
          className="space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6"
        >
          <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
            Create New Course
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--ink-secondary)]">
                Title
              </label>
              <Input
                type="text"
                required
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="e.g. Classical Mechanics & Waves"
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
                placeholder="classical-mechanics"
                className="font-mono"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--ink-secondary)]">
                Thumbnail URL (optional)
              </label>
              <Input
                type="url"
                value={thumbnailUrl}
                onChange={(e) => setThumbnailUrl(e.target.value)}
                placeholder="https://..."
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
                Publish immediately
              </label>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--ink-secondary)]">
              Description
            </label>
            <Textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief overview of what students will learn..."
            />
          </div>

          <div className="flex items-center gap-2">
            <Button type="submit" variant="ink" disabled={busy}>
              {busy ? "Creating..." : "Create Course"}
            </Button>
          </div>
        </form>
      )}

      {courses.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="h-5 w-5" strokeWidth={1.6} />}
          title="No courses created yet"
          description="Create your first course above to start adding Markdown lessons and 3D HTML simulations."
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          <div className="hidden grid-cols-12 border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-5 py-2.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--ink-muted)] md:grid">
            <div className="col-span-1">Order</div>
            <div className="col-span-5">Course</div>
            <div className="col-span-2">Status</div>
            <div className="col-span-1">Topics</div>
            <div className="col-span-3 text-right">Actions</div>
          </div>

          <div className="divide-y divide-[var(--border-hairline)]">
            {courses.map((course) => (
              <div key={course.id} className="px-5 py-4">
                {editingId === course.id ? (
                  <div className="space-y-3">
                    <div className="grid gap-3 sm:grid-cols-3">
                      <Input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                      />
                      <Input
                        type="text"
                        value={editSlug}
                        onChange={(e) =>
                          setEditSlug(e.target.value.toLowerCase())
                        }
                        className="font-mono"
                      />
                      <Input
                        type="number"
                        min={0}
                        value={editOrder}
                        onChange={(e) => setEditOrder(Number(e.target.value))}
                      />
                    </div>
                    <Input
                      type="url"
                      value={editThumbnailUrl}
                      onChange={(e) => setEditThumbnailUrl(e.target.value)}
                      placeholder="Thumbnail URL"
                    />
                    <Textarea
                      rows={2}
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                    />
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="ink"
                        disabled={busy}
                        onClick={() => handleSaveEdit(course.id)}
                      >
                        Save
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setEditingId(null)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Mobile stacked card (< md) */}
                    <div className="space-y-3 md:hidden">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs tabular-nums text-[var(--ink-muted)]">
                          COURSE {String(course.order).padStart(2, "0")} &middot;{" "}
                          {course.topicCount} TOPICS
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-secondary)]">
                          <span
                            className={`h-2 w-2 rounded-full ${
                              course.isPublished
                                ? "bg-[var(--status-emerald)]"
                                : "bg-[var(--status-amber)]"
                            }`}
                          />
                          {course.isPublished ? "Published" : "Draft"}
                        </span>
                      </div>

                      <div className="min-w-0">
                        <p className="font-display text-lg font-medium leading-[1.25] text-[var(--ink-primary)]">
                          {course.title}
                        </p>
                        <p className="truncate font-mono text-xs text-[var(--ink-muted)]">
                          /{course.slug}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <Button
                          size="sm"
                          variant="secondary"
                          disabled={busy}
                          onClick={() => handleTogglePublish(course)}
                        >
                          {course.isPublished ? "Unpublish" : "Publish"}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={busy}
                          onClick={() => startEditing(course)}
                        >
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          disabled={busy}
                          onClick={() => handleDelete(course)}
                        >
                          Delete
                        </Button>
                        <Link
                          href={`/admin/courses/${course.id}`}
                          className="ml-auto inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[var(--ink-primary)] px-3.5 text-xs font-medium text-[var(--bg-canvas)] transition-opacity duration-150 hover:opacity-90"
                        >
                          <span>Topics</span>
                          <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
                        </Link>
                      </div>
                    </div>

                    {/* Desktop table row (md+) */}
                    <div className="hidden items-center gap-4 md:grid md:grid-cols-12">
                      <div className="font-mono text-xs tabular-nums text-[var(--ink-muted)] md:col-span-1">
                        {String(course.order).padStart(2, "0")}
                      </div>

                      <div className="min-w-0 md:col-span-5">
                        <p className="truncate text-sm font-semibold text-[var(--ink-primary)]">
                          {course.title}
                        </p>
                        <p className="truncate font-mono text-[11px] text-[var(--ink-muted)]">
                          /{course.slug}
                        </p>
                      </div>

                      <div className="md:col-span-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-secondary)]">
                          <span
                            className={`h-2 w-2 rounded-full ${
                              course.isPublished
                                ? "bg-[var(--status-emerald)]"
                                : "bg-[var(--status-amber)]"
                            }`}
                          />
                          {course.isPublished ? "Published" : "Draft"}
                        </span>
                      </div>

                      <div className="font-mono text-xs tabular-nums text-[var(--ink-secondary)] md:col-span-1">
                        {course.topicCount}
                      </div>

                      <div className="flex flex-wrap items-center justify-end gap-1.5 md:col-span-3">
                        <Button
                          size="sm"
                          variant="secondary"
                          disabled={busy}
                          onClick={() => handleTogglePublish(course)}
                        >
                          {course.isPublished ? "Unpublish" : "Publish"}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={busy}
                          onClick={() => startEditing(course)}
                        >
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          disabled={busy}
                          onClick={() => handleDelete(course)}
                        >
                          Delete
                        </Button>
                        <Link
                          href={`/admin/courses/${course.id}`}
                          className="inline-flex h-8 items-center gap-1 rounded-lg bg-[var(--ink-primary)] px-3 text-xs font-medium text-[var(--bg-canvas)] transition-opacity duration-150 hover:opacity-90"
                        >
                          <span>Topics</span>
                          <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
                        </Link>
                      </div>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
