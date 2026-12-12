/**
 * Resolve the canonical application origin with strict production precedence:
 * 1. Explicit NEXT_PUBLIC_APP_URL
 * 2. Vercel-injected VERCEL_PROJECT_PRODUCTION_URL (https://...)
 * 3. Local development fallback (http://localhost:3000)
 */
export function getAppOrigin(): string {
  const explicitUrl = process.env.NEXT_PUBLIC_APP_URL?.trim().replace(
    /\/+$/,
    "",
  );
  if (explicitUrl) {
    return explicitUrl;
  }

  const vercelProdHost = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim()
    .replace(/^https?:\/\//, "")
    .replace(/\/+$/, "");
  if (vercelProdHost) {
    return `https://${vercelProdHost}`;
  }

  return "http://localhost:3000";
}
