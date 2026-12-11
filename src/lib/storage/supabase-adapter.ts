import crypto from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import {
  IMMUTABLE_CACHE_CONTROL_SECONDS,
  buildBlogImageStoragePath,
  buildSimulationStoragePath,
  type StorageProvider,
  type StoredAssetResult,
  type UploadBlogImageParams,
  type UploadHtmlSimulationParams,
} from "./provider";

function getSupabaseConfig() {
  const url = process.env.SUPABASE_URL?.trim() ?? "";
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? "";
  const bucket = process.env.SUPABASE_STORAGE_BUCKET?.trim() || "edu-assets";

  return { url, serviceRoleKey, bucket };
}

/**
 * 100% card-free Phase 1 object storage adapter backed by Supabase Storage (ADR-003).
 */
export class SupabaseStorageAdapter implements StorageProvider {
  private client: SupabaseClient | null = null;

  private getClientAndBucket(): { client: SupabaseClient; bucket: string } {
    const { url, serviceRoleKey, bucket } = getSupabaseConfig();
    if (!url || !serviceRoleKey) {
      throw new Error(
        "Supabase storage environment variables are missing. Configure SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.",
      );
    }

    if (!this.client) {
      this.client = createClient(url, serviceRoleKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
    }

    return { client: this.client, bucket };
  }

  private async uploadBuffer(
    storagePath: string,
    body: Buffer,
    contentType: string,
  ): Promise<StoredAssetResult> {
    const { client, bucket } = this.getClientAndBucket();

    const { error } = await client.storage.from(bucket).upload(storagePath, body, {
      contentType,
      cacheControl: IMMUTABLE_CACHE_CONTROL_SECONDS,
      upsert: false,
    });

    if (error) {
      throw new Error(`Supabase upload failed (${storagePath}): ${error.message}`);
    }

    const { data } = client.storage.from(bucket).getPublicUrl(storagePath);
    if (!data?.publicUrl) {
      throw new Error(`Supabase did not return a public URL for ${storagePath}.`);
    }

    return {
      storagePath,
      publicUrl: data.publicUrl,
    };
  }

  async uploadHtmlSimulation({
    courseId,
    topicId,
    htmlBuffer,
  }: UploadHtmlSimulationParams): Promise<StoredAssetResult> {
    const storagePath = buildSimulationStoragePath(courseId, topicId);
    return this.uploadBuffer(storagePath, htmlBuffer, "text/html; charset=utf-8");
  }

  async uploadBlogImage({
    courseId,
    topicId,
    buffer,
    mimeType,
    ext,
  }: UploadBlogImageParams): Promise<StoredAssetResult> {
    const assetId = crypto.randomUUID();
    const storagePath = buildBlogImageStoragePath(courseId, topicId, assetId, ext);
    return this.uploadBuffer(storagePath, buffer, mimeType);
  }

  async downloadAsset(storagePath: string): Promise<Buffer> {
    const trimmed = storagePath.trim();
    if (!trimmed) {
      throw new Error("Storage path is required.");
    }

    const { client, bucket } = this.getClientAndBucket();
    const { data, error } = await client.storage.from(bucket).download(trimmed);
    if (error || !data) {
      throw new Error(
        `Supabase download failed (${trimmed}): ${error?.message ?? "No data returned"}`,
      );
    }

    return Buffer.from(await data.arrayBuffer());
  }

  async deleteAsset(storagePath: string): Promise<void> {
    const trimmed = storagePath.trim();
    if (!trimmed) {
      return;
    }

    const { client, bucket } = this.getClientAndBucket();
    const { error } = await client.storage.from(bucket).remove([trimmed]);
    if (error) {
      throw new Error(`Supabase delete failed (${trimmed}): ${error.message}`);
    }
  }
}
