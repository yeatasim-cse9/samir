"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";

const THEME_STORAGE_KEY = "theme";
const THEME_EVENT = "atelier-theme-change";

type ThemeMode = "light" | "dark";

function subscribeTheme(callback: () => void): () => void {
  window.addEventListener("storage", callback);
  window.addEventListener(THEME_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(THEME_EVENT, callback);
  };
}

function getThemeSnapshot(): ThemeMode {
  if (typeof document === "undefined") return "light";
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function getServerThemeSnapshot(): ThemeMode {
  return "light";
}

interface ThemeToggleProps {
  variant?: "icon" | "sidebar";
  className?: string;
}

export function ThemeToggle({
  variant = "icon",
  className = "",
}: ThemeToggleProps) {
  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getServerThemeSnapshot,
  );

  function handleToggle() {
    const next: ThemeMode = theme === "dark" ? "light" : "dark";
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Ignore storage restriction errors
    }
    document.documentElement.classList.toggle("dark", next === "dark");
    window.dispatchEvent(new Event(THEME_EVENT));
  }

  const isDark = theme === "dark";

  if (variant === "sidebar") {
    return (
      <button
        type="button"
        onClick={handleToggle}
        aria-label={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
        className={`flex min-h-[44px] w-full cursor-pointer items-center justify-between rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--ink-primary)] transition-colors duration-150 hover:border-[var(--border-strong)] lg:min-h-0 ${className}`}
      >
        <span className="flex items-center gap-2">
          {isDark ? (
            <Sun className="h-3.5 w-3.5 text-[var(--status-amber)]" strokeWidth={1.6} />
          ) : (
            <Moon className="h-3.5 w-3.5 text-[var(--ink-secondary)]" strokeWidth={1.6} />
          )}
          <span>{isDark ? "Light Theme" : "Dark Theme"}</span>
        </span>
        <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
          {isDark ? "DARK" : "LIGHT"}
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
      title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
      className={`inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)] transition-colors duration-150 hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)] sm:h-9 sm:w-9 ${className}`}
    >
      {isDark ? (
        <Sun className="h-4 w-4 text-[var(--status-amber)]" strokeWidth={1.6} />
      ) : (
        <Moon className="h-4 w-4 text-[var(--ink-secondary)]" strokeWidth={1.6} />
      )}
    </button>
  );
}
