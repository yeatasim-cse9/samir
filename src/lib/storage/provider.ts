export const IMMUTABLE_CACHE_CONTROL_SECONDS = "31536000";
export const IMMUTABLE_CACHE_CONTROL_HEADER = "public, max-age=31536000, immutable";

export interface UploadHtmlSimulationParams {
  courseId: string;
  topicId: string;
  htmlBuffer: Buffer;
}

export interface UploadBlogImageParams {
  courseId: string;
  topicId: string;
  buffer: Buffer;
  mimeType: string;
  ext: string;
}

export interface StoredAssetResult {
  storagePath: string;
  publicUrl: string;
}

/**
 * Provider-agnostic object storage contract (ADR-003).
 * Phase 1 uses Supabase Storage; future phases can swap to Cloudflare R2
 * with zero changes to API routes or UI components.
 */
export interface StorageProvider {
  uploadHtmlSimulation(params: UploadHtmlSimulationParams): Promise<StoredAssetResult>;
  uploadBlogImage(params: UploadBlogImageParams): Promise<StoredAssetResult>;
  downloadAsset(storagePath: string): Promise<Buffer>;
  deleteAsset(storagePath: string): Promise<void>;
}

/**
 * Sanitizes an ID segment before constructing object storage paths.
 */
export function assertSafeStorageSegment(segment: string, label: string): string {
  const cleaned = segment.trim();
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(cleaned)) {
    throw new Error(`Invalid storage ${label}: must be 1-128 alphanumeric, '-' or '_' characters.`);
  }
  return cleaned;
}

export function buildSimulationStoragePath(
  courseId: string,
  topicId: string,
  timestamp: number = Date.now(),
): string {
  const safeCourseId = assertSafeStorageSegment(courseId, "courseId");
  const safeTopicId = assertSafeStorageSegment(topicId, "topicId");
  return `simulations/${safeCourseId}/${safeTopicId}/v${timestamp}.html`;
}

export function buildBlogImageStoragePath(
  courseId: string,
  topicId: string,
  assetId: string,
  ext: string,
): string {
  const safeCourseId = assertSafeStorageSegment(courseId, "courseId");
  const safeTopicId = assertSafeStorageSegment(topicId, "topicId");
  const safeAssetId = assertSafeStorageSegment(assetId, "assetId");
  const safeExt = ext.trim().toLowerCase().replace(/^\./, "");
  if (!/^[a-z0-9]{2,8}$/.test(safeExt)) {
    throw new Error("Invalid image file extension.");
  }
  return `blog-media/${safeCourseId}/${safeTopicId}/${safeAssetId}.${safeExt}`;
}
