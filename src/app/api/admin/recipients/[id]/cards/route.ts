import { NextResponse } from "next/server";
import { z } from "zod";
import { ensureAdminApiReady } from "@/lib/api-helpers";
import { cardInputSchema } from "@/lib/validators";
import { createCard, reorderCards } from "@/services/admin-service";

const idSchema = z.object({ id: z.string().uuid() });
const reorderSchema = z.object({
  orderedCardIds: z.array(z.string().uuid()).min(1).max(60),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guardError = await ensureAdminApiReady();
  if (guardError) return guardError;

  const parsedId = idSchema.safeParse(await context.params);
  if (!parsedId.success) {
    return NextResponse.json({ error: "Invalid recipient ID." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = cardInputSchema.safeParse({
    ...(typeof body === "object" && body !== null ? body : {}),
    recipientId: parsedId.data.id,
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Validation failed." },
      { status: 400 }
    );
  }

  try {
    const card = await createCard(parsed.data);
    return NextResponse.json({ card }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create card." },
      { status: 400 }
    );
  }
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guardError = await ensureAdminApiReady();
  if (guardError) return guardError;

  const parsedId = idSchema.safeParse(await context.params);
  if (!parsedId.success) {
    return NextResponse.json({ error: "Invalid recipient ID." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = reorderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid card order payload." },
      { status: 400 }
    );
  }

  try {
    await reorderCards(parsedId.data.id, parsed.data.orderedCardIds);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Reorder failed." },
      { status: 400 }
    );
  }
}
