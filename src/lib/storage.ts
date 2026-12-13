import "server-only";

import { randomUUID } from "node:crypto";
import path from "node:path";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_IMAGE_SIZE_BYTES,
  imageUploadSchema,
} from "@/lib/validators";

export const LETTER_IMAGES_BUCKET = "letter-images";
export const DEFAULT_SIGNED_URL_TTL_SECONDS = 3600;

const EXTENSION_BY_MIME: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

export function validateImageUpload(
  mimeType: string,
  sizeBytes: number,
  fileName: string
) {
  return imageUploadSchema.safeParse({
    mimeType,
    sizeBytes,
    fileName,
  });
}

/**
 * Builds an isolated, traversal-safe storage path inside the private bucket:
 * collections/{collectionId}/recipients/{recipientId}/{uuid}.{ext}
 */
export function buildSafeImagePath(
  collectionId: string,
  recipientId: string,
  mimeType: string
): string {
  const ext = EXTENSION_BY_MIME[mimeType];
  if (!ext || !ALLOWED_IMAGE_MIME_TYPES.includes(mimeType as (typeof ALLOWED_IMAGE_MIME_TYPES)[number])) {
    throw new Error("Unsupported image MIME type.");
  }

  const safeCollectionId = path.basename(collectionId);
  const safeRecipientId = path.basename(recipientId);
  return `collections/${safeCollectionId}/recipients/${safeRecipientId}/${randomUUID()}${ext}`;
}

export async function createSignedImageUrl(
  imagePath: string,
  expiresInSeconds = DEFAULT_SIGNED_URL_TTL_SECONDS
): Promise<string | null> {
  if (!imagePath || imagePath.includes("..")) {
    return null;
  }

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase.storage
    .from(LETTER_IMAGES_BUCKET)
    .createSignedUrl(imagePath, expiresInSeconds);

  if (error || !data?.signedUrl) {
    return null;
  }

  return data.signedUrl;
}

export async function uploadPrivateCardImage(params: {
  collectionId: string;
  recipientId: string;
  fileBuffer: Uint8Array;
  mimeType: string;
  fileName: string;
}): Promise<{ path: string }> {
  const validation = validateImageUpload(
    params.mimeType,
    params.fileBuffer.byteLength,
    params.fileName
  );

  if (!validation.success) {
    throw new Error(
      `Invalid image upload: must be JPEG/PNG/WEBP under ${MAX_IMAGE_SIZE_BYTES / (1024 * 1024)}MB.`
    );
  }

  const storagePath = buildSafeImagePath(
    params.collectionId,
    params.recipientId,
    params.mimeType
  );

  const supabase = createSupabaseAdminClient();
  const { error } = await supabase.storage
    .from(LETTER_IMAGES_BUCKET)
    .upload(storagePath, params.fileBuffer, {
      contentType: params.mimeType,
      upsert: false,
    });

  if (error) {
    throw new Error(`Storage upload failed: ${error.message}`);
  }

  return { path: storagePath };
}

export async function deletePrivateCardImage(
  imagePath: string
): Promise<boolean> {
  if (!imagePath || imagePath.includes("..")) {
    return false;
  }

  const supabase = createSupabaseAdminClient();
  const { error } = await supabase.storage
    .from(LETTER_IMAGES_BUCKET)
    .remove([imagePath]);

  return !error;
}
