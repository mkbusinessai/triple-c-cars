import { env } from "@/lib/env";

export const VEHICLE_PHOTOS_BUCKET = "vehicle-photos";

// Mirrors the bucket config in
// supabase/migrations/20260822000300_storage.sql — keep both in sync.
export const MAX_PHOTO_BYTES = 10 * 1024 * 1024;
export const ALLOWED_PHOTO_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
] as const;

const PUBLIC_URL_PREFIX = `${env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${VEHICLE_PHOTOS_BUCKET}/`;

/**
 * Recovers a storage object's bucket-relative path from its public URL.
 * `vehicle_images.url` only stores the full URL, so this is how deletion
 * code gets back to the path `.remove()` needs.
 */
export function storagePathFromPublicUrl(url: string): string | null {
  return url.startsWith(PUBLIC_URL_PREFIX)
    ? url.slice(PUBLIC_URL_PREFIX.length)
    : null;
}

export function extensionFromMimeType(mimeType: string): string {
  switch (mimeType) {
    case "image/jpeg":
      return "jpg";
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    case "image/avif":
      return "avif";
    default:
      return "bin";
  }
}
