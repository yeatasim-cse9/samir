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
  AlertTriangle,
  ArrowLeft,
  Box,
  CheckCircle2,
  Eye,
  ImagePlus,
  Upload,
  XCircle,
} from "lucide-react";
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
import { Badge, Button, Input } from "@/components/ui";

interface TopicStudioProps {
  courseId: string;
  courseTitle: string;
  initialTopic: SerializedTopic;
  preferDirectCdn: boolean;
}

type EditorMode = "split" | "write" | "preview";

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
  const [editorMode, setEditorMode] = useState<EditorMode>("split");
  const [mobileTab, setMobileTab] = useState<"write" | "preview">("write");

  const [savingTopic, setSavingTopic] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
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
      setLastSavedAt(
        new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      );
      setStatusMessage("Changes saved.");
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
    <div className="space-y-6">
      {/* Sticky Top Action Bar */}
      <div className="sticky top-0 z-20 -mx-5 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/95 px-5 py-3 backdrop-blur-xs sm:-mx-8 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href={`/admin/courses/${courseId}`}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--border-strong)] sm:h-8 sm:min-h-0 sm:px-2.5"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.6} />
              <span className="max-w-[140px] truncate sm:max-w-none">
                {courseTitle}
              </span>
            </Link>
            <h1 className="truncate font-display text-lg font-medium leading-[1.25] text-[var(--ink-primary)]">
              {title || "Untitled Topic"}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {lastSavedAt && (
              <span className="font-mono text-[11px] text-[var(--ink-muted)]">
                Saved {lastSavedAt}
              </span>
            )}

            <button
              type="button"
              onClick={() => setIsPublished((prev) => !prev)}
              className={`inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors sm:h-8 sm:min-h-0 ${
                isPublished
                  ? "border-[#0F766E]/30 bg-[#0F766E]/10 text-[#0F766E] dark:border-emerald-400/35 dark:bg-emerald-500/15 dark:text-emerald-300"
                  : "border-[#B45309]/30 bg-[#B45309]/10 text-[#B45309] dark:border-amber-400/35 dark:bg-amber-500/15 dark:text-amber-300"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isPublished
                    ? "bg-[var(--status-emerald)]"
                    : "bg-[var(--status-amber)]"
                }`}
              />
              {isPublished ? "Published" : "Draft"}
            </button>

            <Button
              variant="primary"
              size="sm"
              disabled={savingTopic}
              onClick={() => void handleSaveTopic()}
            >
              {savingTopic ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </div>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="rounded-lg border border-[#BE123C]/25 bg-[#BE123C]/8 px-4 py-3 text-sm text-[#BE123C] dark:border-rose-400/35 dark:bg-rose-500/15 dark:text-rose-300"
        >
          {errorMessage}
        </div>
      )}

      {statusMessage && (
        <div
          role="status"
          className="rounded-lg border border-[#0F766E]/25 bg-[#0F766E]/10 px-4 py-3 text-sm text-[#0F766E] dark:border-emerald-400/35 dark:bg-emerald-500/15 dark:text-emerald-300"
        >
          {statusMessage}
        </div>
      )}

      {/* Metadata Card */}
      <form
        onSubmit={handleSaveTopic}
        className="space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
            LESSON METADATA
          </h2>
          <span className="font-mono text-[11px] text-[var(--ink-muted)]">
            ID: {initialTopic.id}
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-medium text-[var(--ink-secondary)]">
              Title
            </label>
            <Input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-medium text-[var(--ink-secondary)]">
                Slug
              </label>
              <button
                type="button"
                onClick={() => setSlug(slugifyTitle(title))}
                className="inline-flex min-h-[44px] cursor-pointer items-center font-mono text-[10px] font-medium text-[var(--accent-primary)] hover:underline sm:min-h-0"
              >
                AUTO-SLUG
              </button>
            </div>
            <Input
              type="text"
              required
              value={slug}
              onChange={(e) => setSlug(e.target.value.toLowerCase())}
              className="font-mono"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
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

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--ink-secondary)]">
                Min
              </label>
              <Input
                type="number"
                min={1}
                value={readingTimeMin}
                onChange={(e) => setReadingTimeMin(Number(e.target.value))}
              />
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-medium text-[var(--ink-secondary)]">
              Summary
            </label>
            <Input
              type="text"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Short description shown on course syllabus"
            />
          </div>

          <div className="flex items-end pb-2.5">
            <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-xs font-medium text-[var(--ink-primary)] sm:min-h-0">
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
                className="h-4 w-4 rounded border-[var(--border-strong)] accent-[var(--accent-primary)] disabled:opacity-40"
              />
              Enable 3D Simulation Button
            </label>
          </div>
        </div>
      </form>

      {/* Markdown Write / Live Editorial Preview */}
      <section className="overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-4 py-3 sm:px-5">
          {/* Mobile & Tablet (< lg): Write / Preview Tab Switcher */}
          <div className="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-0.5 lg:hidden">
            {(["write", "preview"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setMobileTab(tab)}
                className={`min-h-[44px] cursor-pointer rounded-md px-4 font-mono text-xs font-medium capitalize transition-colors ${
                  mobileTab === tab
                    ? "bg-[var(--ink-primary)] text-[var(--bg-canvas)]"
                    : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Desktop (lg+): Write / Split / Preview Switcher */}
          <div className="hidden rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-0.5 lg:inline-flex">
            {(["write", "split", "preview"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setEditorMode(mode)}
                className={`cursor-pointer rounded-md px-3 py-1 font-mono text-[11px] font-medium capitalize transition-colors ${
                  editorMode === mode
                    ? "bg-[var(--ink-primary)] text-[var(--bg-canvas)]"
                    : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden font-mono text-[11px] text-[var(--ink-muted)] sm:inline">
              GFM + KaTeX ($H_2O$) + বাংলা
            </span>
            <input
              ref={imageInputRef}
              type="file"
              accept="image/webp,image/png,image/jpeg,image/gif"
              onChange={(e) => void handleImageSelected(e)}
              className="hidden"
            />
            <Button
              size="sm"
              variant="secondary"
              disabled={uploadingImage}
              onClick={() => imageInputRef.current?.click()}
            >
              <ImagePlus className="h-3.5 w-3.5" strokeWidth={1.6} />
              <span>{uploadingImage ? "Uploading..." : "Upload Image"}</span>
            </Button>
          </div>
        </div>

        <div
          className={`grid ${
            editorMode === "split"
              ? "lg:grid-cols-2 lg:divide-x lg:divide-[var(--border-hairline)]"
              : ""
          }`}
        >
          <textarea
            ref={textareaRef}
            value={contentMarkdown}
            onChange={(e) => setContentMarkdown(e.target.value)}
            placeholder="# Lesson Title&#10;&#10;Write your lesson in Markdown with KaTeX math..."
            className={`${
              mobileTab === "write" ? "block" : "hidden"
            } ${
              editorMode === "preview" ? "lg:hidden" : "lg:block"
            } h-[420px] w-full resize-y bg-[var(--bg-subtle)]/40 p-4 font-mono text-base leading-relaxed text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none sm:p-5 lg:h-[480px] lg:text-[13px]`}
          />

          <div
            className={`${
              mobileTab === "preview" ? "block" : "hidden"
            } ${
              editorMode === "write" ? "lg:hidden" : "lg:block"
            } h-[420px] min-w-0 overflow-y-auto bg-[var(--bg-surface)] p-4 sm:p-6 lg:h-[480px]`}
          >
            <MarkdownRenderer content={contentMarkdown} />
          </div>
        </div>
      </section>

      {/* Simulation Module Card */}
      <section className="space-y-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              INTERACTIVE HTML SIMULATION
            </p>
            <h2 className="mt-1 font-display text-xl font-medium leading-[1.25] text-[var(--ink-primary)]">
              Sandboxed Lab Asset
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {simulation.storagePath ? (
              <Badge tone="cinema" className="font-mono">
                <Box className="h-3 w-3" strokeWidth={1.6} />
                v{simulation.version}
              </Badge>
            ) : (
              <Badge tone="neutral" className="font-mono">
                No file uploaded
              </Badge>
            )}

            {simulation.storagePath && (
              <Button
                variant="ink"
                size="sm"
                onClick={() => setPreviewOpen(true)}
              >
                <Eye className="h-3.5 w-3.5" strokeWidth={1.6} />
                <span>Preview Simulation</span>
              </Button>
            )}
          </div>
        </div>

        {simulation.storagePath && (
          <p className="truncate rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3 py-2 font-mono text-[11px] text-[var(--ink-secondary)]">
            {simulation.storagePath}
          </p>
        )}

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDraggingSim(true);
          }}
          onDragLeave={() => setIsDraggingSim(false)}
          onDrop={handleSimDrop}
          className={`flex flex-col items-center justify-center rounded-xl border border-dashed px-6 py-9 text-center transition-colors duration-150 ${
            isDraggingSim
              ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/10"
              : "border-[var(--border-strong)] bg-[var(--bg-subtle)]/50 hover:border-[var(--ink-primary)]"
          }`}
        >
          <input
            ref={simInputRef}
            type="file"
            accept=".html,.htm,text/html"
            onChange={handleSimInputChange}
            className="hidden"
          />
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)]">
            <Upload className="h-4 w-4" strokeWidth={1.6} />
          </div>
          <p className="text-sm font-medium text-[var(--ink-primary)]">
            Drop a standalone <span className="font-mono">.html</span> lab file
            here
          </p>
          <p className="mt-1 text-xs text-[var(--ink-secondary)]">
            Max 10 MB &middot; Automatic client pre-flight &amp; orphan cleanup
          </p>
          <Button
            size="sm"
            variant="secondary"
            className="mt-4"
            onClick={() => simInputRef.current?.click()}
          >
            Select HTML File
          </Button>
        </div>

        {preflight && (
          <div className="space-y-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs font-medium text-[var(--ink-primary)]">
                {selectedSimFile?.name ?? "Selected file"} &middot;{" "}
                {formatBytes(preflight.byteSize)}
              </span>
              <Badge tone={preflight.valid ? "emerald" : "crimson"}>
                {preflight.valid ? (
                  <CheckCircle2 className="h-3 w-3" strokeWidth={1.8} />
                ) : (
                  <XCircle className="h-3 w-3" strokeWidth={1.8} />
                )}
                {preflight.valid ? "Pre-flight Passed" : "Pre-flight Blocked"}
              </Badge>
            </div>

            {preflight.errors.length > 0 && (
              <div className="space-y-1.5 border-t border-[var(--border-hairline)] pt-2.5">
                {preflight.errors.map((err) => (
                  <p
                    key={err}
                    className="flex items-start gap-2 text-xs text-[var(--status-crimson)]"
                  >
                    <XCircle
                      className="mt-0.5 h-3.5 w-3.5 shrink-0"
                      strokeWidth={1.6}
                    />
                    <span>{err}</span>
                  </p>
                ))}
              </div>
            )}

            {preflight.warnings.length > 0 && (
              <div className="space-y-1.5 border-t border-[var(--border-hairline)] pt-2.5">
                {preflight.warnings.map((warn) => (
                  <p
                    key={warn}
                    className="flex items-start gap-2 text-xs text-[var(--status-amber)]"
                  >
                    <AlertTriangle
                      className="mt-0.5 h-3.5 w-3.5 shrink-0"
                      strokeWidth={1.6}
                    />
                    <span>{warn}</span>
                  </p>
                ))}
              </div>
            )}

            {preflight.valid && selectedSimFile && (
              <div className="pt-1">
                <Button
                  variant="primary"
                  size="sm"
                  disabled={uploadingSim}
                  onClick={() => void handleUploadSimulation()}
                >
                  {uploadingSim
                    ? "Uploading version..."
                    : "Upload Versioned Simulation"}
                </Button>
              </div>
            )}
          </div>
        )}

        {serverSimWarnings.length > 0 && (
          <div className="space-y-1 rounded-xl border border-[#B45309]/25 bg-[#B45309]/8 p-3.5 text-xs text-[#B45309] dark:border-amber-400/35 dark:bg-amber-500/15 dark:text-amber-300">
            <p className="font-semibold">Upload notes:</p>
            {serverSimWarnings.map((w) => (
              <p key={w} className="flex items-start gap-1.5">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{w}</span>
              </p>
            ))}
          </div>
        )}
      </section>

      {previewOpen && simulation.storagePath && (
        <div className="fixed inset-0 z-50 bg-[#0B0F17]">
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
