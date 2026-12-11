import type {
  StorageProvider,
  StoredAssetResult,
  UploadBlogImageParams,
  UploadHtmlSimulationParams,
} from "./provider";

/**
 * Cloudflare R2 adapter stub (ADR-003).
 * Ready for future swap when migrating beyond Phase 1 free-tier Supabase Storage.
 */
export class R2StorageAdapter implements StorageProvider {
  private readonly notConfiguredError = new Error(
    "Cloudflare R2 storage adapter is not configured yet. Set STORAGE_PROVIDER=supabase for Phase 1 or wire R2 SDK & credentials (R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME, R2_PUBLIC_URL).",
  );

  async uploadHtmlSimulation(
    _params: UploadHtmlSimulationParams,
  ): Promise<StoredAssetResult> {
    void _params;
    throw this.notConfiguredError;
  }

  async uploadBlogImage(
    _params: UploadBlogImageParams,
  ): Promise<StoredAssetResult> {
    void _params;
    throw this.notConfiguredError;
  }

  async downloadAsset(_storagePath: string): Promise<Buffer> {
    void _storagePath;
    throw this.notConfiguredError;
  }

  async deleteAsset(_storagePath: string): Promise<void> {
    void _storagePath;
    throw this.notConfiguredError;
  }
}
