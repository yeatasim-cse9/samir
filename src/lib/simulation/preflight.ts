export const MAX_SIMULATION_HTML_BYTES = 10 * 1024 * 1024; // 10 MB

export const ALLOWED_SIMULATION_CDN_HOSTS = [
  "cdnjs.cloudflare.com",
  "fonts.googleapis.com",
  "fonts.gstatic.com",
  "cdn.jsdelivr.net",
  "unpkg.com",
] as const;

const ALLOWED_HOST_SET = new Set<string>(ALLOWED_SIMULATION_CDN_HOSTS);

export interface HtmlPreflightResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
  byteSize: number;
}

function getUtf8ByteLength(text: string): number {
  return new TextEncoder().encode(text).byteLength;
}

/**
 * Pure isomorphic pre-flight linter for standalone `.html` simulations (ADR-005).
 * Usable in both browser drag-and-drop preview and Next.js server upload routes.
 */
export function runHtmlPreflightCheck(htmlContent: string): HtmlPreflightResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const byteSize = getUtf8ByteLength(htmlContent);

  if (htmlContent.trim().length === 0 || byteSize === 0) {
    errors.push("Simulation HTML file is empty.");
    return { valid: false, errors, warnings, byteSize };
  }

  if (byteSize > MAX_SIMULATION_HTML_BYTES) {
    const sizeMb = (byteSize / (1024 * 1024)).toFixed(2);
    errors.push(
      `Simulation file size (${sizeMb} MB) exceeds the 10 MB maximum limit.`,
    );
  }

  if (!/<html\b/i.test(htmlContent)) {
    errors.push("Missing <html> root element.");
  }

  if (!/<body\b/i.test(htmlContent)) {
    errors.push("Missing <body> element.");
  }

  if (/\b(?:window\.)?top\.location\b/i.test(htmlContent)) {
    errors.push(
      "Disallowed parent-frame navigation pattern detected (window.top.location).",
    );
  }

  if (/\b(?:window\.)?(?:parent|top)\.document\.cookie\b/i.test(htmlContent)) {
    errors.push(
      "Disallowed parent-frame cookie access pattern detected (parent.document.cookie).",
    );
  }

  // Non-blocking warnings to protect mobile/iframe UX
  if (/\b100v[wh]\b/i.test(htmlContent)) {
    warnings.push(
      "Detected 100vw/100vh CSS sizing. Inside mobile iframes this can cause overflow or clipped controls; prefer 100% or 100dvh.",
    );
  }

  if (/(?:src|href)\s*=\s*["']\.\.?\//i.test(htmlContent)) {
    warnings.push(
      "Detected relative asset path (./ or ../). Standalone HTML uploads must inline local assets or use approved CDN URLs.",
    );
  }

  // Inspect external <script src="..."> and <link href="..."> URLs
  const externalAttrRegex =
    /<(?:script\b[^>]*\bsrc|link\b[^>]*\bhref)\s*=\s*["']([^"']+)["']/gi;
  const unallowlistedHosts = new Set<string>();

  for (const match of htmlContent.matchAll(externalAttrRegex)) {
    const rawUrl = match[1]?.trim() ?? "";
    if (!rawUrl) continue;

    const normalizedUrl = rawUrl.startsWith("//") ? `https:${rawUrl}` : rawUrl;
    if (!/^https?:\/\//i.test(normalizedUrl)) {
      continue;
    }

    try {
      const parsed = new URL(normalizedUrl);
      const hostname = parsed.hostname.toLowerCase();
      if (!ALLOWED_HOST_SET.has(hostname)) {
        unallowlistedHosts.add(hostname);
      }
    } catch {
      warnings.push(`Malformed external resource URL detected: ${rawUrl}`);
    }
  }

  if (unallowlistedHosts.size > 0) {
    warnings.push(
      `External origin(s) outside standard CDN allowlist (${Array.from(
        unallowlistedHosts,
      ).join(", ")}). Prefer cdnjs.cloudflare.com or fonts.googleapis.com.`,
    );
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    byteSize,
  };
}
