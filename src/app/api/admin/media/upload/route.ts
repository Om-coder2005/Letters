import { NextResponse } from "next/server";
import { z } from "zod";
import { ensureAdminApiReady } from "@/lib/api-helpers";
import {
  createSignedImageUrl,
  deletePrivateCardImage,
  uploadPrivateCardImage,
} from "@/lib/storage";

const idsSchema = z.object({
  collectionId: z.string().uuid(),
  recipientId: z.string().uuid(),
});

const deleteSchema = z.object({
  imagePath: z.string().min(1).max(300),
});

export async function POST(request: Request) {
  const guardError = await ensureAdminApiReady();
  if (guardError) return guardError;

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Expected multipart form data." },
      { status: 400 }
    );
  }

  const file = formData.get("file");
  const collectionId = formData.get("collectionId");
  const recipientId = formData.get("recipientId");

  const parsedIds = idsSchema.safeParse({ collectionId, recipientId });
  if (!parsedIds.success) {
    return NextResponse.json(
      { error: "Valid collectionId and recipientId are required." },
      { status: 400 }
    );
  }

  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "Image file is required." },
      { status: 400 }
    );
  }

  try {
    const arrayBuffer = await file.arrayBuffer();
    const { path } = await uploadPrivateCardImage({
      collectionId: parsedIds.data.collectionId,
      recipientId: parsedIds.data.recipientId,
      fileBuffer: new Uint8Array(arrayBuffer),
      mimeType: file.type,
      fileName: file.name,
    });

    const signedUrl = await createSignedImageUrl(path);
    return NextResponse.json({ imagePath: path, signedUrl }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Image upload failed." },
      { status: 400 }
    );
  }
}

export async function DELETE(request: Request) {
  const guardError = await ensureAdminApiReady();
  if (guardError) return guardError;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = deleteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid image path." }, { status: 400 });
  }

  const removed = await deletePrivateCardImage(parsed.data.imagePath);
  if (!removed) {
    return NextResponse.json(
      { error: "Failed to remove image." },
      { status: 400 }
    );
  }

  return NextResponse.json({ ok: true });
}
