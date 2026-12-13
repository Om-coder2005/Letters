import { NextResponse } from "next/server";
import { z } from "zod";
import { ensureAdminApiReady } from "@/lib/api-helpers";
import { collectionInputSchema } from "@/lib/validators";
import {
  deleteCollection,
  getCollectionWithRecipients,
  updateCollection,
} from "@/services/admin-service";

const idSchema = z.object({ id: z.string().uuid() });
const patchSchema = collectionInputSchema.partial();

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guardError = await ensureAdminApiReady();
  if (guardError) return guardError;

  const parsedId = idSchema.safeParse(await context.params);
  if (!parsedId.success) {
    return NextResponse.json({ error: "Invalid collection ID." }, { status: 400 });
  }

  const detail = await getCollectionWithRecipients(parsedId.data.id);
  if (!detail) {
    return NextResponse.json({ error: "Collection not found." }, { status: 404 });
  }
  return NextResponse.json(detail);
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guardError = await ensureAdminApiReady();
  if (guardError) return guardError;

  const parsedId = idSchema.safeParse(await context.params);
  if (!parsedId.success) {
    return NextResponse.json({ error: "Invalid collection ID." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Validation failed." },
      { status: 400 }
    );
  }

  try {
    const collection = await updateCollection(parsedId.data.id, parsed.data);
    if (!collection) {
      return NextResponse.json({ error: "Collection not found." }, { status: 404 });
    }
    return NextResponse.json({ collection });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Update failed." },
      { status: 400 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guardError = await ensureAdminApiReady();
  if (guardError) return guardError;

  const parsedId = idSchema.safeParse(await context.params);
  if (!parsedId.success) {
    return NextResponse.json({ error: "Invalid collection ID." }, { status: 400 });
  }

  const deleted = await deleteCollection(parsedId.data.id);
  if (!deleted) {
    return NextResponse.json({ error: "Failed to delete collection." }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}
