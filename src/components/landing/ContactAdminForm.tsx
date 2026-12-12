"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { createContactMessageInputSchema } from "@/lib/validation/message";
import { Button, Input, Textarea } from "@/components/ui";

export function ContactAdminForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const parsed = createContactMessageInputSchema.safeParse({
      name,
      email,
      subject,
      message,
      website,
    });

    if (!parsed.success) {
      setError(
        parsed.error.issues[0]?.message ??
          "Please fill out all fields validly before sending.",
      );
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        error?: string;
      };

      if (!response.ok) {
        setError(
          payload.error ??
            "Could not deliver your message right now. Please try again.",
        );
        return;
      }

      setSubmitted(true);
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
      setWebsite("");
    } catch {
      setError("Network error while sending message. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div
        role="status"
        className="space-y-4 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 sm:p-8"
      >
        <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#0F766E]/25 bg-[#0F766E]/10 text-[#0F766E] dark:border-emerald-400/35 dark:bg-emerald-500/15 dark:text-emerald-300">
          <CheckCircle2 className="h-5 w-5" strokeWidth={1.6} />
        </div>
        <div className="space-y-1.5">
          <h3 className="font-display text-2xl font-medium leading-[1.25] text-[var(--ink-primary)]">
            Message delivered
          </h3>
          <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
            Your note has been saved directly to the Pangea Atlas Admin Studio
            inbox. If you shared a topic request or issue report, we will follow
            up at your email address.
          </p>
        </div>
        <Button
          type="button"
          variant="secondary"
          size="md"
          onClick={() => setSubmitted(false)}
        >
          Send another message
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="relative space-y-4 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 sm:p-8"
    >
      {/* Hidden spam honeypot field — invisible to real visitors */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
      >
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-[#BE123C]/25 bg-[#BE123C]/8 px-3.5 py-2.5 text-sm text-[#BE123C] dark:border-rose-400/35 dark:bg-rose-500/15 dark:text-rose-300"
        >
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-name"
            className="mb-1.5 block text-xs font-medium text-[var(--ink-secondary)]"
          >
            Your name
          </label>
          <Input
            id="contact-name"
            type="text"
            autoComplete="name"
            required
            minLength={2}
            maxLength={100}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
          />
        </div>

        <div>
          <label
            htmlFor="contact-email"
            className="mb-1.5 block text-xs font-medium text-[var(--ink-secondary)]"
          >
            Email address
          </label>
          <Input
            id="contact-email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="contact-subject"
          className="mb-1.5 block text-xs font-medium text-[var(--ink-secondary)]"
        >
          Subject
        </label>
        <Input
          id="contact-subject"
          type="text"
          required
          minLength={3}
          maxLength={160}
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Topic suggestion, simulation bug, or question"
        />
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="mb-1.5 block text-xs font-medium text-[var(--ink-secondary)]"
        >
          Message
        </label>
        <Textarea
          id="contact-message"
          rows={5}
          required
          minLength={10}
          maxLength={4000}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Share the concept, 3D simulation idea, or feedback in detail..."
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <p className="font-mono text-[11px] text-[var(--ink-muted)]">
          DELIVERED TO ADMIN INBOX
        </p>
        <Button type="submit" variant="ink" size="lg" disabled={submitting}>
          <Send className="h-4 w-4" strokeWidth={1.6} />
          <span>{submitting ? "Sending..." : "Send message"}</span>
        </Button>
      </div>
    </form>
  );
}
