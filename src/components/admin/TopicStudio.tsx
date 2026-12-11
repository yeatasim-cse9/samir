"use client";

import {
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from "react";
import Link from "next/link";
import {
  slugifyTitle,
  type SerializedTopic,
} from "@/lib/db/types";
import {
  runHtmlPreflightCheck,
  type HtmlPreflightResult,
} from "@/lib/simulation/preflight";
import { MarkdownRenderer } from "@/components/reader/MarkdownRenderer";
import { SimulationRunner } from "@/components/simulation/SimulationRunner";

interface TopicStudioProps {
  courseId: string;
  courseTitle: string;
  initialTopic: SerializedTopic;
  preferDirectCdn: boolean;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function TopicStudio({
  courseId,
  courseTitle,
  initialTopic,
  preferDirectCdn,
}: TopicStudioProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const simInputRef = useRef<HTMLInputElement | null>(null);

  const [title, setTitle] = useState(initialTopic.title);
  const [slug, setSlug] = useState(initialTopic.slug);
  const [summary, setSummary] = useState(initialTopic.summary);
  const [order, setOrder] = useState(initialTopic.order);
  const [readingTimeMin, setReadingTimeMin] = useState(
    initialTopic.readingTimeMin,
  );
  const [isPublished, setIsPublished] = useState(initialTopic.isPublished);
  const [contentMarkdown, setContentMarkdown] = useState(
    initialTopic.contentMarkdown,
  );
  const [simulation, setSimulation] = useState(initialTopic.simulation);

  const [savingTopic, setSavingTopic] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingSim, setUploadingSim] = useState(false);
  const [isDraggingSim, setIsDraggingSim] = useState(false);

  const [selectedSimFile, setSelectedSimFile] = useState<File | null>(null);
  const [preflight, setPreflight] = useState<HtmlPreflightResult | null>(null);
  const [serverSimWarnings, setServerSimWarnings] = useState<string[]>([]);
  const [previewOpen, setPreviewOpen] = useState(false);

  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSaveTopic(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    setSavingTopic(true);
    setErrorMessage(null);
    setStatusMessage(null);

    try {
      const res = await fetch(
        `/api/admin/courses/${courseId}/topics/${initialTopic.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title,
            slug,
            summary,
            order: Number(order) || 0,
            readingTimeMin: Math.max(1, Number(readingTimeMin) || 1),
            isPublished,
            contentMarkdown,
            simulationEnabled: simulation.enabled,
          }),
        },
      );

      const payload = (await res.json().catch(() => ({}))) as {
        topic?: SerializedTopic;
        error?: string;
      };

      if (!res.ok || !payload.topic) {
        setErrorMessage(payload.error ?? "Failed to save topic.");
        return;
      }

      setReadingTimeMin(payload.topic.readingTimeMin);
      setSimulation(payload.topic.simulation);
      setStatusMessage("Topic saved successfully.");
    } finally {
      setSavingTopic(false);
    }
  }

  function insertMarkdownAtCursor(snippet: string) {
    const el = textareaRef.current;
    if (!el) {
      setContentMarkdown((prev) => `${prev}\n${snippet}\n`);
      return;
    }

    const start = el.selectionStart ?? contentMarkdown.length;
    const end = el.selectionEnd ?? contentMarkdown.length;
    const next =
      contentMarkdown.slice(0, start) +
      snippet +
      contentMarkdown.slice(end);
    setContentMarkdown(next);
  }

  async function handleImageSelected(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setUploadingImage(true);
    setErrorMessage(null);
    setStatusMessage(null);

    try {
      const formData = new FormData();
      formData.append("courseId", courseId);
      formData.append("topicId", initialTopic.id);
      formData.append("file", file);

      const res = await fetch("/api/admin/media/upload", {
        method: "POST",
        body: formData,
      });

      const payload = (await res.json().catch(() => ({}))) as {
        publicUrl?: string;
        error?: string;
      };

      if (!res.ok || !payload.publicUrl) {
        setErrorMessage(payload.error ?? "Image upload failed.");
        return;
      }

      const altText = file.name.replace(/\.[^.]+$/, "") || "figure";
      insertMarkdownAtCursor(`\n![${altText}](${payload.publicUrl})\n`);
      setStatusMessage("Image uploaded and inserted into Markdown.");
    } finally {
      setUploadingImage(false);
    }
  }

  async function inspectHtmlFile(file: File) {
    setErrorMessage(null);
    setStatusMessage(null);
    setServerSimWarnings([]);

    const lower = file.name.toLowerCase();
    if (
      !lower.endsWith(".html") &&
      !lower.endsWith(".htm") &&
      file.type !== "text/html"
    ) {
      setSelectedSimFile(null);
      setPreflight({
        valid: false,
        errors: ["Only standalone .html simulation files are allowed."],
        warnings: [],
        byteSize: file.size,
      });
      return;
    }

    const text = await file.text();
    const result = runHtmlPreflightCheck(text);
    setSelectedSimFile(file);
    setPreflight(result);
  }

  function handleSimDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDraggingSim(false);
    const file = event.dataTransfer.files?.[0];
    if (file) {
      void inspectHtmlFile(file);
    }
  }

  function handleSimInputChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) {
      void inspectHtmlFile(file);
    }
  }

  async function handleUploadSimulation() {
    if (!selectedSimFile || !preflight?.valid) return;

    setUploadingSim(true);
    setErrorMessage(null);
    setStatusMessage(null);

    try {
      const formData = new FormData();
      formData.append("courseId", courseId);
      formData.append("topicId", initialTopic.id);
      formData.append("file", selectedSimFile);

      const res = await fetch("/api/admin/simulations/upload", {
        method: "POST",
        body: formData,
      });

      const payload = (await res.json().catch(() => ({}))) as {
        simulation?: SerializedTopic["simulation"];
        warnings?: string[];
        errors?: string[];
        error?: string;
      };

      if (!res.ok || !payload.simulation) {
        setErrorMessage(
          payload.errors?.[0] ??
            payload.error ??
            "Failed to upload simulation.",
        );
        return;
      }

      setSimulation(payload.simulation);
      setServerSimWarnings(payload.warnings ?? []);
      setSelectedSimFile(null);
      setPreflight(null);
      setStatusMessage(
        `Uploaded simulation v${payload.simulation.version} (previous version cleaned up).`,
      );
    } finally {
      setUploadingSim(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href={`/admin/courses/${courseId}`}
            className="text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200"
          >
            &larr; Back to {courseTitle}
          </Link>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">
            Topic &amp; Simulation Studio
          </h1>
          <p className="text-xs font-mono text-zinc-500">
            Topic ID: {initialTopic.id}
          </p>
        </div>

        <button
          type="button"
          disabled={savingTopic}
          onClick={() => void handleSaveTopic()}
          className="rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          {savingTopic ? "Saving..." : "Save Changes"}
        </button>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
        >
          {errorMessage}
        </div>
      )}

      {statusMessage && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300"
        >
          {statusMessage}
        </div>
      )}

      <form
        onSubmit={handleSaveTopic}
        className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
      >
        <h2 className="text-base font-semibold">Lesson Metadata</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Slug
              </label>
              <button
                type="button"
                onClick={() => setSlug(slugifyTitle(title))}
                className="text-[11px] font-medium text-indigo-600 hover:underline dark:text-indigo-400"
              >
                Auto-slug
              </button>
            </div>
            <input
              type="text"
              required
              value={slug}
              onChange={(e) => setSlug(e.target.value.toLowerCase())}
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 font-mono text-sm outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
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

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Read (min)
              </label>
              <input
                type="number"
                min={1}
                value={readingTimeMin}
                onChange={(e) => setReadingTimeMin(Number(e.target.value))}
                className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-950"
              />
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Summary
            </label>
            <input
              type="text"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Short description shown on course syllabus"
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>

          <div className="flex flex-wrap items-center gap-5 pt-4">
            <label className="flex cursor-pointer items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="h-4 w-4 rounded border-zinc-300"
              />
              Published
            </label>

            <label className="flex cursor-pointer items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={simulation.enabled}
                disabled={!simulation.storagePath}
                onChange={(e) =>
                  setSimulation((prev) => ({
                    ...prev,
                    enabled: e.target.checked,
                  }))
                }
                className="h-4 w-4 rounded border-zinc-300 disabled:opacity-40"
              />
              Simulation Enabled
            </label>
          </div>
        </div>
      </form>

      {/* Split-Pane Blog Editor + Live KaTeX/GFM Preview */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold">
              Blog Lesson Editor (Markdown + KaTeX)
            </h2>
            <p className="text-xs text-zinc-500">
              Supports inline math ($H_2O$), display math ($$E = mc^2$$), GFM tables, and Bengali/English prose.
            </p>
          </div>

          <div>
            <input
              ref={imageInputRef}
              type="file"
              accept="image/webp,image/png,image/jpeg,image/gif"
              onChange={(e) => void handleImageSelected(e)}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploadingImage}
              onClick={() => imageInputRef.current?.click()}
              className="rounded-lg border border-zinc-300 px-3.5 py-2 text-xs font-medium transition hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
            >
              {uploadingImage ? "Uploading image..." : "Upload Image"}
            </button>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <textarea
            ref={textareaRef}
            rows={18}
            value={contentMarkdown}
            onChange={(e) => setContentMarkdown(e.target.value)}
            placeholder="# Lesson Title&#10;&#10;Write your lesson here..."
            className="h-[460px] w-full rounded-xl border border-zinc-300 bg-zinc-50 p-4 font-mono text-sm leading-relaxed outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-950"
          />

          <div className="h-[460px] overflow-y-auto rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
            <MarkdownRenderer content={contentMarkdown} />
          </div>
        </div>
      </section>

      {/* HTML Simulation Drag-and-Drop Uploader + Live Sandboxed Preview */}
      <section className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold">
              Interactive HTML Simulation
            </h2>
            <p className="text-xs text-zinc-500">
              Standalone .html file (&le; 10 MB). Served securely via sandboxed iframe (Three.js CDN &amp; Google Fonts permitted).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {simulation.storagePath ? (
              <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300">
                Current: v{simulation.version}
              </span>
            ) : (
              <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs text-zinc-500 dark:bg-zinc-800">
                No simulation uploaded
              </span>
            )}

            {simulation.storagePath && (
              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                className="rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-indigo-500"
              >
                Preview Simulation
              </button>
            )}
          </div>
        </div>

        {simulation.storagePath && (
          <p className="truncate font-mono text-xs text-zinc-500">
            Storage key: {simulation.storagePath}
          </p>
        )}

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDraggingSim(true);
          }}
          onDragLeave={() => setIsDraggingSim(false)}
          onDrop={handleSimDrop}
          className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-8 text-center transition ${
            isDraggingSim
              ? "border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/20"
              : "border-zinc-300 dark:border-zinc-700"
          }`}
        >
          <input
            ref={simInputRef}
            type="file"
            accept=".html,.htm,text/html"
            onChange={handleSimInputChange}
            className="hidden"
          />
          <p className="text-sm font-medium text-zinc-700 dark:text-zinc-200">
            Drag and drop a standalone <span className="font-mono">.html</span> file here
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            Runs instant client-side pre-flight checks before uploading
          </p>
          <button
            type="button"
            onClick={() => simInputRef.current?.click()}
            className="mt-4 rounded-lg border border-zinc-300 px-4 py-2 text-xs font-medium transition hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
          >
            Choose HTML File
          </button>
        </div>

        {preflight && (
          <div className="space-y-3 rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-medium">
                {selectedSimFile?.name ?? "Selected file"} (
                {formatBytes(preflight.byteSize)})
              </p>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  preflight.valid
                    ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                    : "bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300"
                }`}
              >
                {preflight.valid ? "Pre-flight Passed" : "Pre-flight Blocked"}
              </span>
            </div>

            {preflight.errors.length > 0 && (
              <ul className="list-disc space-y-1 pl-5 text-xs text-red-600 dark:text-red-400">
                {preflight.errors.map((err) => (
                  <li key={err}>{err}</li>
                ))}
              </ul>
            )}

            {preflight.warnings.length > 0 && (
              <ul className="list-disc space-y-1 pl-5 text-xs text-amber-700 dark:text-amber-400">
                {preflight.warnings.map((warn) => (
                  <li key={warn}>{warn}</li>
                ))}
              </ul>
            )}

            {preflight.valid && selectedSimFile && (
              <button
                type="button"
                disabled={uploadingSim}
                onClick={() => void handleUploadSimulation()}
                className="rounded-lg bg-zinc-900 px-4 py-2 text-xs font-medium text-white transition hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
              >
                {uploadingSim
                  ? "Uploading version..."
                  : "Upload Versioned Simulation"}
              </button>
            )}
          </div>
        )}

        {serverSimWarnings.length > 0 && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-300">
            <p className="font-semibold">Upload warnings:</p>
            <ul className="mt-1 list-disc pl-4">
              {serverSimWarnings.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {previewOpen && simulation.storagePath && (
        <div className="fixed inset-0 z-50 bg-slate-950">
          <SimulationRunner
            title={`${title} (Preview v${simulation.version})`}
            courseId={courseId}
            topicId={initialTopic.id}
            version={simulation.version}
            publicUrl={simulation.publicUrl}
            preferDirectCdn={preferDirectCdn}
            onClose={() => setPreviewOpen(false)}
          />
        </div>
      )}
    </div>
  );
}
