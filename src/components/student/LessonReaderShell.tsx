"use client";

import { MarkdownRenderer } from "@/components/reader/MarkdownRenderer";
import { ReadingProgressBar } from "@/components/reader/ReadingProgressBar";

interface LessonReaderShellProps {
  contentMarkdown: string;
}

export function LessonReaderShell({ contentMarkdown }: LessonReaderShellProps) {
  return (
    <>
      <ReadingProgressBar />

      <section className="min-w-0 max-w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 transition-colors duration-150 sm:p-10">
        <MarkdownRenderer content={contentMarkdown} />
      </section>
    </>
  );
}
