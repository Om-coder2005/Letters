import { NextResponse } from "next/server";
import { z } from "zod";
import { ensureAdminApiReady } from "@/lib/api-helpers";
import { cardInputSchema } from "@/lib/validators";
import { deleteCard, updateCard } from "@/services/admin-service";

const idSchema = z.object({ id: z.string().uuid() });
const patchSchema = cardInputSchema
  .omit({ recipientId: true, orderIndex: true })
  .partial();

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guardError = await ensureAdminApiReady();
  if (guardError) return guardError;

  const parsedId = idSchema.safeParse(await context.params);
  if (!parsedId.success) {
    return NextResponse.json({ error: "Invalid card ID." }, { status: 400 });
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
    const card = await updateCard(parsedId.data.id, parsed.data);
    if (!card) {
      return NextResponse.json({ error: "Card not found." }, { status: 404 });
    }
    return NextResponse.json({ card });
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
    return NextResponse.json({ error: "Invalid card ID." }, { status: 400 });
  }

  const deleted = await deleteCard(parsedId.data.id);
  if (!deleted) {
    return NextResponse.json({ error: "Failed to delete card." }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}
