import type { StorageProvider } from "./provider";
import { R2StorageAdapter } from "./r2-adapter";
import { SupabaseStorageAdapter } from "./supabase-adapter";

export * from "./provider";

let cachedProvider: StorageProvider | null = null;
let cachedProviderName: string | null = null;

/**
 * Factory returning the active Object Storage adapter (default: "supabase").
 */
export function getStorageProvider(): StorageProvider {
  const providerName = (process.env.STORAGE_PROVIDER ?? "supabase")
    .trim()
    .toLowerCase();

  if (cachedProvider && cachedProviderName === providerName) {
    return cachedProvider;
  }

  if (providerName === "supabase") {
    cachedProvider = new SupabaseStorageAdapter();
    cachedProviderName = providerName;
    return cachedProvider;
  }

  if (providerName === "r2") {
    cachedProvider = new R2StorageAdapter();
    cachedProviderName = providerName;
    return cachedProvider;
  }

  throw new Error(
    `Unsupported STORAGE_PROVIDER "${providerName}". Expected "supabase" or "r2".`,
  );
}
