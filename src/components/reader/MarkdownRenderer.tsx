"use client";

import { useState, type ReactNode } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import { Check, Copy } from "lucide-react";
import "katex/dist/katex.min.css";

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

function CopyablePre({ children }: { children: ReactNode }) {
  const [copied, setCopied] = useState(false);

  function extractText(node: ReactNode): string {
    if (typeof node === "string" || typeof node === "number") {
      return String(node);
    }
    if (Array.isArray(node)) {
      return node.map(extractText).join("");
    }
    if (
      typeof node === "object" &&
      node !== null &&
      "props" in node &&
      typeof (node as { props?: { children?: ReactNode } }).props === "object"
    ) {
      return extractText(
        (node as { props?: { children?: ReactNode } }).props?.children,
      );
    }
    return "";
  }

  async function handleCopy() {
    const raw = extractText(children);
    if (!raw) return;
    try {
      await navigator.clipboard.writeText(raw);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore clipboard failures
    }
  }

  return (
    <div className="group relative my-6 max-w-full overflow-hidden rounded-xl border border-[#1E2636] bg-[#0B0F17]">
      <button
        type="button"
        onClick={() => void handleCopy()}
        aria-label="Copy code"
        className="absolute top-2 right-2 inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-md border border-white/15 bg-white/10 px-2.5 py-1 font-mono text-[10px] text-[#E2E8F0] transition hover:bg-white/15 sm:top-2.5 sm:right-2.5 sm:min-h-0"
      >
        {copied ? (
          <>
            <Check className="h-3 w-3 text-[#34D399]" strokeWidth={1.6} />
            <span>Copied</span>
          </>
        ) : (
          <>
            <Copy className="h-3 w-3" strokeWidth={1.6} />
            <span>Copy</span>
          </>
        )}
      </button>
      <pre className="max-w-full overflow-x-auto p-4 pr-20 font-mono text-[13px] leading-relaxed text-[#F8FAFC]">
        {children}
      </pre>
    </div>
  );
}

const MARKDOWN_COMPONENTS: Components = {
  h1: ({ children }) => (
    <h1 className="mt-8 mb-4 font-display text-3xl font-medium tracking-[-0.02em] leading-[1.25] text-[var(--ink-primary)] sm:text-4xl">
      {children}
    </h1>
  ),
  h2: ({ children }) => (
    <h2 className="mt-10 mb-4 border-b border-[var(--border-hairline)] pb-2 font-display text-2xl font-medium tracking-[-0.015em] leading-[1.25] text-[var(--ink-primary)]">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="mt-7 mb-2.5 text-lg font-semibold leading-[1.3] text-[var(--ink-primary)]">
      {children}
    </h3>
  ),
  p: ({ children }) => (
    <p className="my-4 text-[17px] leading-[1.82] text-[var(--ink-secondary)]">
      {children}
    </p>
  ),
  ul: ({ children }) => (
    <ul className="my-4 list-disc space-y-2 pl-6 text-[17px] leading-[1.8] text-[var(--ink-secondary)]">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="my-4 list-decimal space-y-2 pl-6 text-[17px] leading-[1.8] text-[var(--ink-secondary)]">
      {children}
    </ol>
  ),
  li: ({ children }) => <li className="pl-1">{children}</li>,
  blockquote: ({ children }) => (
    <blockquote className="my-6 rounded-r-lg border-l-2 border-[var(--accent-primary)] bg-[var(--bg-subtle)] px-5 py-3 text-[15px] leading-[1.75] text-[var(--ink-secondary)]">
      {children}
    </blockquote>
  ),
  code: ({ className, children }) => {
    const isBlock = Boolean(className);
    if (isBlock) {
      return (
        <code className={`${className ?? ""} font-mono text-[13px]`}>
          {children}
        </code>
      );
    }
    return (
      <code className="rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[0.86em] text-[var(--ink-primary)]">
        {children}
      </code>
    );
  },
  pre: ({ children }) => <CopyablePre>{children}</CopyablePre>,
  table: ({ children }) => (
    <div className="my-6 max-w-full overflow-x-auto rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
      <table className="min-w-full divide-y divide-[var(--border-hairline)] text-sm">
        {children}
      </table>
    </div>
  ),
  thead: ({ children }) => (
    <thead className="bg-[var(--bg-subtle)]">{children}</thead>
  ),
  th: ({ children }) => (
    <th className="px-4 py-2.5 text-left font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-primary)]">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="border-t border-[var(--border-hairline)] px-4 py-2.5 text-[var(--ink-secondary)]">
      {children}
    </td>
  ),
  a: ({ href, children }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="font-medium text-[var(--accent-primary)] underline decoration-[var(--accent-primary)]/45 underline-offset-4 transition-colors hover:decoration-[var(--accent-primary)]"
    >
      {children}
    </a>
  ),
  img: ({ src, alt }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src ?? ""}
      alt={alt ?? "Lesson figure"}
      loading="lazy"
      className="my-6 max-h-[500px] w-auto max-w-full rounded-xl border border-[var(--border-hairline)] object-contain"
    />
  ),
  hr: () => <hr className="my-8 border-[var(--border-hairline)]" />,
};

/**
 * Shared GFM + KaTeX Markdown renderer used in Admin Live Preview and Student Topic Reader.
 * Renders via React element tree (never dangerouslySetInnerHTML) with English + Bengali typography.
 */
export function MarkdownRenderer({
  content,
  className = "",
}: MarkdownRendererProps) {
  if (!content.trim()) {
    return (
      <p className="text-sm italic text-[var(--ink-muted)]">
        Nothing to preview yet. Start writing Markdown or KaTeX math...
      </p>
    );
  }

  return (
    <article
      className={`min-w-0 max-w-full break-words font-sans text-[var(--ink-primary)] ${className}`}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={MARKDOWN_COMPONENTS}
      >
        {content}
      </ReactMarkdown>
    </article>
  );
}
