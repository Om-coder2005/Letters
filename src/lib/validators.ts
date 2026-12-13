import { z } from "zod";

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export const publishStatusSchema = z.enum(["draft", "published"]);
export const cardTypeSchema = z.enum(["text", "image", "quote"]);

export const collectionInputSchema = z.object({
  title: z.string().trim().min(1).max(160),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(100)
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, or hyphens"),
  description: z.string().trim().max(500).nullable().optional(),
  status: publishStatusSchema.default("draft"),
  postmarkDate: z.string().trim().min(1).max(40).default("DEC 09 · YR 01"),
  postmarkLocation: z
    .string()
    .trim()
    .min(1)
    .max(40)
    .default("PIVOTNPRESS POST"),
});

export const recipientInputSchema = z.object({
  collectionId: z.string().uuid().optional(),
  name: z.string().trim().min(1).max(120),
  roleOrTitle: z.string().trim().max(120).optional().default(""),
  envelopeNote: z.string().trim().max(280).optional().default(""),
  salutation: z.string().trim().min(1).max(120).optional(),
  signature: z.string().trim().min(1).max(200).optional(),
  status: publishStatusSchema.default("draft"),
  tokenExpiresAt: z.string().datetime().nullable().optional(),
});

export const cardInputSchema = z.object({
  recipientId: z.string().uuid(),
  orderIndex: z.number().int().min(0).max(50),
  type: cardTypeSchema,
  title: z.string().trim().min(1).max(160),
  body: z.string().trim().min(1).max(3000),
  caption: z.string().trim().max(240).nullable().optional(),
  imagePath: z.string().trim().max(300).nullable().optional(),
  isClosing: z.boolean().default(false),
});

export const adminLoginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(8).max(128),
});

export const tokenActionSchema = z.object({
  action: z.enum(["revoke", "regenerate"]),
  expiresAt: z.string().datetime().nullable().optional(),
});

export const imageUploadSchema = z.object({
  mimeType: z.enum(ALLOWED_IMAGE_MIME_TYPES),
  sizeBytes: z.number().int().positive().max(MAX_IMAGE_SIZE_BYTES),
  fileName: z.string().trim().min(1).max(180),
});
