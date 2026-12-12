"use client";

import { useState } from "react";
import {
  Archive,
  ChevronLeft,
  ChevronRight,
  Mail,
  MailOpen,
  Reply,
  Trash2,
} from "lucide-react";
import type { MessagesPageData, SerializedContactMessage } from "@/lib/db/types";
import type { MessageStatus } from "@/lib/validation";
import { Badge, Button, EmptyState, Skeleton } from "@/components/ui";

interface MessagesInboxProps {
  initialData: MessagesPageData;
}

type StatusFilter = "all" | MessageStatus;

function formatTimestamp(iso: string | null): string {
  if (!iso) return "Just now";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Just now";
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function statusBadgeTone(status: MessageStatus) {
  if (status === "unread") return "cobalt";
  if (status === "archived") return "neutral";
  return "emerald";
}

export function MessagesInbox({ initialData }: MessagesInboxProps) {
  const [messages, setMessages] = useState<SerializedContactMessage[]>(
    initialData.messages,
  );
  const [unreadCount, setUnreadCount] = useState(initialData.unreadCount);
  const [nextCursor, setNextCursor] = useState<string | null>(
    initialData.nextCursor,
  );
  const [hasNextPage, setHasNextPage] = useState(initialData.hasNextPage);
  const [cursorHistory, setCursorHistory] = useState<(string | null)[]>([]);
  const [currentCursor, setCurrentCursor] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [selectedId, setSelectedId] = useState<string | null>(
    initialData.messages[0]?.id ?? null,
  );

  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const activeMessage =
    messages.find((item) => item.id === selectedId) ?? messages[0] ?? null;

  async function loadPage(nextStatus: StatusFilter, cursor: string | null) {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (nextStatus !== "all") {
        params.set("status", nextStatus);
      }
      if (cursor) {
        params.set("cursor", cursor);
      }
      const qs = params.toString();
      const res = await fetch(`/api/admin/messages${qs ? `?${qs}` : ""}`);
      const payload = (await res.json().catch(() => ({}))) as Partial<
        MessagesPageData & { error?: string }
      >;

      if (!res.ok) {
        setError(payload.error ?? "Failed to load inbox messages.");
        return;
      }

      const nextList = payload.messages ?? [];
      setMessages(nextList);
      setUnreadCount(payload.unreadCount ?? 0);
      setNextCursor(payload.nextCursor ?? null);
      setHasNextPage(Boolean(payload.hasNextPage));
      setCurrentCursor(cursor);
      setSelectedId(nextList[0]?.id ?? null);
    } finally {
      setLoading(false);
    }
  }

  function handleSelectTab(nextStatus: StatusFilter) {
    if (nextStatus === statusFilter) return;
    setStatusFilter(nextStatus);
    setCursorHistory([]);
    void loadPage(nextStatus, null);
  }

  function handleNextPage() {
    if (!hasNextPage || !nextCursor) return;
    setCursorHistory((prev) => [...prev, currentCursor]);
    void loadPage(statusFilter, nextCursor);
  }

  function handlePrevPage() {
    if (cursorHistory.length === 0) return;
    const prevCursor = cursorHistory[cursorHistory.length - 1] ?? null;
    setCursorHistory((prev) => prev.slice(0, -1));
    void loadPage(statusFilter, prevCursor);
  }

  async function handleStatusChange(
    msg: SerializedContactMessage,
    nextStatus: MessageStatus,
  ) {
    if (msg.status === nextStatus) return;
    setBusyId(msg.id);
    setError(null);

    try {
      const res = await fetch(`/api/admin/messages/${msg.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });

      const payload = (await res.json().catch(() => ({}))) as {
        error?: string;
      };

      if (!res.ok) {
        setError(payload.error ?? "Failed to update message status.");
        return;
      }

      if (msg.status === "unread" && nextStatus !== "unread") {
        setUnreadCount((prev) => Math.max(0, prev - 1));
      } else if (msg.status !== "unread" && nextStatus === "unread") {
        setUnreadCount((prev) => prev + 1);
      }

      setMessages((prev) => {
        if (statusFilter !== "all" && statusFilter !== nextStatus) {
          return prev.filter((item) => item.id !== msg.id);
        }
        return prev.map((item) =>
          item.id === msg.id ? { ...item, status: nextStatus } : item,
        );
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(msg: SerializedContactMessage) {
    if (!window.confirm(`Delete message "${msg.subject}" from ${msg.name}?`)) {
      return;
    }

    setBusyId(msg.id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/messages/${msg.id}`, {
        method: "DELETE",
      });
      const payload = (await res.json().catch(() => ({}))) as {
        error?: string;
      };

      if (!res.ok) {
        setError(payload.error ?? "Failed to delete message.");
        return;
      }

      if (msg.status === "unread") {
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }

      setMessages((prev) => prev.filter((item) => item.id !== msg.id));
    } finally {
      setBusyId(null);
    }
  }

  const tabs: { key: StatusFilter; label: string }[] = [
    { key: "all", label: "All" },
    { key: "unread", label: `Unread (${unreadCount})` },
    { key: "read", label: "Read" },
    { key: "archived", label: "Archived" },
  ];

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-hairline)] pb-6">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
            AUDIENCE INBOX
          </p>
          <h1 className="mt-1 font-display text-3xl font-medium leading-[1.25] tracking-tight text-[var(--ink-primary)]">
            Messages
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">
            Topic suggestions, 3D simulation feedback, and contact inquiries
            submitted from the public portal.
          </p>
        </div>

        <Badge tone={unreadCount > 0 ? "cobalt" : "neutral"} className="font-mono">
          {unreadCount} UNREAD
        </Badge>
      </header>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-[#BE123C]/25 bg-[#BE123C]/8 px-4 py-3 text-sm text-[#BE123C] dark:border-rose-400/35 dark:bg-rose-500/15 dark:text-rose-300"
        >
          {error}
        </div>
      )}

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Filter messages by status"
          className="inline-flex flex-wrap rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1"
        >
          {tabs.map((tab) => {
            const active = statusFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectTab(tab.key)}
                className={`min-h-[44px] cursor-pointer rounded-lg px-3.5 font-mono text-xs font-medium transition-colors sm:min-h-0 sm:py-1.5 ${
                  active
                    ? "bg-[var(--ink-primary)] text-[var(--bg-canvas)]"
                    : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {loading ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-5">
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="space-y-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4"
              >
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-3 w-24" />
              </div>
            ))}
          </div>
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 lg:col-span-7">
            <Skeleton className="h-7 w-64" />
            <Skeleton className="mt-4 h-36 w-full" />
          </div>
        </div>
      ) : messages.length === 0 ? (
        <EmptyState
          icon={<Mail className="h-5 w-5" strokeWidth={1.6} />}
          title="No messages in this view"
          description={
            statusFilter === "all"
              ? "Messages sent from the Pangea Atlas contact form will appear here."
              : `No ${statusFilter} messages on this page.`
          }
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Message List */}
          <div className="divide-y divide-[var(--border-hairline)] overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] lg:col-span-5">
            {messages.map((item) => {
              const isSelected = activeMessage?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`flex min-h-[44px] w-full cursor-pointer flex-col items-start gap-1.5 px-4 py-4 text-left transition-colors ${
                    isSelected
                      ? "bg-[var(--bg-subtle)]"
                      : "hover:bg-[var(--bg-subtle)]/55"
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="truncate text-sm font-semibold text-[var(--ink-primary)]">
                      {item.name}
                    </span>
                    <Badge
                      tone={statusBadgeTone(item.status)}
                      className="shrink-0 font-mono text-[10px] uppercase"
                    >
                      {item.status}
                    </Badge>
                  </div>

                  <p className="line-clamp-1 w-full text-xs font-medium text-[var(--ink-primary)]">
                    {item.subject}
                  </p>

                  <div className="flex w-full items-center justify-between gap-2 font-mono text-[11px] text-[var(--ink-muted)]">
                    <span className="truncate">{item.email}</span>
                    <span className="shrink-0 tabular-nums">
                      {item.createdAt
                        ? new Date(item.createdAt).toLocaleDateString(undefined, {
                            month: "short",
                            day: "numeric",
                          })
                        : ""}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Full Message Detail Viewer */}
          {activeMessage && (
            <div className="flex flex-col justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-7 lg:col-span-7">
              <div className="space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-hairline)] pb-5">
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        tone={statusBadgeTone(activeMessage.status)}
                        className="font-mono text-[10px] uppercase"
                      >
                        {activeMessage.status}
                      </Badge>
                      <span className="font-mono text-[11px] text-[var(--ink-muted)]">
                        {formatTimestamp(activeMessage.createdAt)}
                      </span>
                    </div>
                    <h2 className="font-display text-2xl font-medium leading-[1.25] text-[var(--ink-primary)]">
                      {activeMessage.subject}
                    </h2>
                    <p className="text-xs text-[var(--ink-secondary)]">
                      From{" "}
                      <strong className="font-semibold text-[var(--ink-primary)]">
                        {activeMessage.name}
                      </strong>{" "}
                      &lt;{activeMessage.email}&gt;
                      {activeMessage.uid ? (
                        <span className="ml-2 font-mono text-[10px] text-[var(--ink-muted)]">
                          UID: {activeMessage.uid}
                        </span>
                      ) : null}
                    </p>
                  </div>
                </div>

                <div className="whitespace-pre-wrap break-words text-sm leading-[1.8] text-[var(--ink-primary)]">
                  {activeMessage.message}
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-[var(--border-hairline)] pt-5">
                <a
                  href={`mailto:${activeMessage.email}?subject=${encodeURIComponent(`Re: ${activeMessage.subject}`)}`}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3.5 text-xs font-medium text-[var(--accent-primary-ink)] transition-colors hover:bg-[var(--accent-primary-hover)] sm:h-8 sm:min-h-0"
                >
                  <Reply className="h-3.5 w-3.5" strokeWidth={1.6} />
                  <span>Reply via Email</span>
                </a>

                <Button
                  size="sm"
                  variant="secondary"
                  disabled={busyId === activeMessage.id}
                  onClick={() =>
                    void handleStatusChange(
                      activeMessage,
                      activeMessage.status === "unread" ? "read" : "unread",
                    )
                  }
                >
                  {activeMessage.status === "unread" ? (
                    <>
                      <MailOpen className="h-3.5 w-3.5" strokeWidth={1.6} />
                      <span>Mark Read</span>
                    </>
                  ) : (
                    <>
                      <Mail className="h-3.5 w-3.5" strokeWidth={1.6} />
                      <span>Mark Unread</span>
                    </>
                  )}
                </Button>

                {activeMessage.status !== "archived" ? (
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={busyId === activeMessage.id}
                    onClick={() =>
                      void handleStatusChange(activeMessage, "archived")
                    }
                  >
                    <Archive className="h-3.5 w-3.5" strokeWidth={1.6} />
                    <span>Archive</span>
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={busyId === activeMessage.id}
                    onClick={() =>
                      void handleStatusChange(activeMessage, "read")
                    }
                  >
                    <MailOpen className="h-3.5 w-3.5" strokeWidth={1.6} />
                    <span>Move to Read</span>
                  </Button>
                )}

                <Button
                  size="sm"
                  variant="danger"
                  disabled={busyId === activeMessage.id}
                  className="ml-auto"
                  onClick={() => void handleDelete(activeMessage)}
                >
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                  <span>Delete</span>
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="flex items-center justify-between">
        <Button
          variant="secondary"
          size="sm"
          disabled={loading || cursorHistory.length === 0}
          onClick={handlePrevPage}
        >
          <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.6} />
          <span>Previous</span>
        </Button>

        <span className="font-mono text-xs tabular-nums text-[var(--ink-muted)]">
          PAGE {cursorHistory.length + 1}
        </span>

        <Button
          variant="secondary"
          size="sm"
          disabled={loading || !hasNextPage}
          onClick={handleNextPage}
        >
          <span>Next</span>
          <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.6} />
        </Button>
      </div>
    </div>
  );
}
