import { z } from "zod";

export const simulationBridgeEventSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("SIM_READY"),
    version: z.number().optional(),
  }),
  z.object({
    type: z.literal("SIM_COMPLETE"),
    score: z.number().optional(),
    metadata: z.record(z.string(), z.unknown()).optional(),
  }),
  z.object({
    type: z.literal("SIM_TELEMETRY"),
    action: z.string().min(1).max(120),
    value: z.union([z.number(), z.string(), z.boolean()]).optional(),
  }),
]);

export type SimulationBridgeEvent = z.infer<typeof simulationBridgeEventSchema>;

function extractOrigin(urlOrOrigin?: string): string | null {
  const raw = urlOrOrigin?.trim();
  if (!raw) return null;
  try {
    if (typeof window !== "undefined" && raw.startsWith("/")) {
      return new URL(raw, window.location.origin).origin;
    }
    return new URL(raw).origin;
  } catch {
    return null;
  }
}

/**
 * Resolves the iframe `src` for a topic simulation.
 * Defaults to the authenticated `/api/simulations/serve` route (ADR-012) so Supabase
 * `text/plain` rewrites never break HTML rendering; supports direct CDN URLs for R2.
 */
export function resolveSimulationIframeSrc(params: {
  courseId?: string;
  topicId?: string;
  version?: number;
  publicUrl?: string;
  preferDirectCdn?: boolean;
}): string {
  if (params.preferDirectCdn && params.publicUrl) {
    return params.publicUrl;
  }
  if (params.courseId && params.topicId) {
    const query = new URLSearchParams({
      courseId: params.courseId,
      topicId: params.topicId,
      v: String(params.version ?? 0),
    });
    return `/api/simulations/serve?${query.toString()}`;
  }
  return params.publicUrl ?? "";
}

/**
 * Validates whether a `postMessage` origin matches the configured Object Storage origin
 * (`NEXT_PUBLIC_STORAGE_ORIGIN`) or the simulation URL's origin.
 *
 * Note: Under ADR-011 (`sandbox="allow-scripts allow-pointer-lock allow-forms"` without
 * `allow-same-origin`), browsers assign an opaque `"null"` origin to the iframe, so
 * callers should also verify `event.source === iframe.contentWindow`.
 */
export function isAllowedSimulationOrigin(
  origin: string,
  simulationPublicUrl?: string,
): boolean {
  const configuredOrigin = extractOrigin(process.env.NEXT_PUBLIC_STORAGE_ORIGIN);
  const assetOrigin = extractOrigin(simulationPublicUrl);

  if (configuredOrigin && origin === configuredOrigin) {
    return true;
  }

  if (assetOrigin && origin === assetOrigin) {
    return true;
  }

  return false;
}
