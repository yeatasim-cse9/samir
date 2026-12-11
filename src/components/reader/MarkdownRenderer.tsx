"use client";

import ReactMarkdown, { type Components } from "react-markdown";
import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import "katex/dist/katex.min.css";

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

const markdownComponents: Components = {
  h1: ({ children }) => (
    <h1 className="mt-6 mb-4 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-50">
      {children}
    </h1>
  ),
  h2: ({ children }) => (
    <h2 className="mt-6 mb-3 border-b border-zinc-200 pb-1.5 text-xl font-semibold tracking-tight text-zinc-900 sm:text-2xl dark:border-zinc-800 dark:text-zinc-50">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="mt-5 mb-2 text-lg font-semibold text-zinc-900 dark:text-zinc-100">
      {children}
    </h3>
  ),
  p: ({ children }) => (
    <p className="my-3.5 text-base leading-[1.85] text-zinc-800 dark:text-zinc-200">
      {children}
    </p>
  ),
  ul: ({ children }) => (
    <ul className="my-3.5 list-disc space-y-1.5 pl-6 text-base leading-[1.8] text-zinc-800 dark:text-zinc-200">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="my-3.5 list-decimal space-y-1.5 pl-6 text-base leading-[1.8] text-zinc-800 dark:text-zinc-200">
      {children}
    </ol>
  ),
  li: ({ children }) => <li className="pl-1">{children}</li>,
  blockquote: ({ children }) => (
    <blockquote className="my-4 border-l-4 border-indigo-500 bg-indigo-50/60 px-4 py-2.5 text-sm leading-relaxed text-zinc-700 dark:border-indigo-400 dark:bg-indigo-950/30 dark:text-zinc-300">
      {children}
    </blockquote>
  ),
  code: ({ className, children }) => {
    const isBlock = Boolean(className);
    if (isBlock) {
      return (
        <code className={`${className ?? ""} font-mono text-xs sm:text-sm`}>
          {children}
        </code>
      );
    }
    return (
      <code className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[0.875em] text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100">
        {children}
      </code>
    );
  },
  pre: ({ children }) => (
    <pre className="my-4 overflow-x-auto rounded-xl border border-zinc-200 bg-zinc-950 p-4 text-zinc-100 dark:border-zinc-800">
      {children}
    </pre>
  ),
  table: ({ children }) => (
    <div className="my-4 overflow-x-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
      <table className="min-w-full divide-y divide-zinc-200 text-sm dark:divide-zinc-800">
        {children}
      </table>
    </div>
  ),
  thead: ({ children }) => (
    <thead className="bg-zinc-50 dark:bg-zinc-900">{children}</thead>
  ),
  th: ({ children }) => (
    <th className="px-4 py-2.5 text-left font-semibold text-zinc-900 dark:text-zinc-100">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="border-t border-zinc-200 px-4 py-2.5 text-zinc-700 dark:border-zinc-800 dark:text-zinc-300">
      {children}
    </td>
  ),
  a: ({ href, children }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="font-medium text-indigo-600 underline underline-offset-4 hover:text-indigo-500 dark:text-indigo-400"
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
      className="my-5 max-h-[480px] w-auto max-w-full rounded-xl border border-zinc-200 object-contain dark:border-zinc-800"
    />
  ),
  hr: () => <hr className="my-6 border-zinc-200 dark:border-zinc-800" />,
};

/**
 * Shared GFM + KaTeX Markdown renderer used in Admin Live Preview and Student Topic Reader.
 * Renders via React element tree (never dangerouslySetInnerHTML) with Bengali/English-friendly spacing.
 */
export function MarkdownRenderer({
  content,
  className = "",
}: MarkdownRendererProps) {
  if (!content.trim()) {
    return (
      <p className="text-sm italic text-zinc-400 dark:text-zinc-500">
        Nothing to preview yet. Start writing Markdown or KaTeX math...
      </p>
    );
  }

  return (
    <article
      className={`break-words font-sans text-zinc-900 dark:text-zinc-100 ${className}`}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={markdownComponents}
      >
        {content}
      </ReactMarkdown>
    </article>
  );
}
