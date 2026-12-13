import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin, UnauthorizedError } from "@/lib/auth";
import { tokenActionSchema } from "@/lib/validators";
import {
  regenerateRecipientToken,
  revokeRecipientToken,
} from "@/services/letter-service";

const paramsSchema = z.object({
  id: z.string().uuid(),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
  } catch (err) {
    if (err instanceof UnauthorizedError) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    throw err;
  }

  const rawParams = await context.params;
  const parsedParams = paramsSchema.safeParse(rawParams);
  if (!parsedParams.success) {
    return NextResponse.json(
      { error: "Invalid recipient ID." },
      { status: 400 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsedBody = tokenActionSchema.safeParse(body);
  if (!parsedBody.success) {
    return NextResponse.json(
      { error: "Invalid token action payload." },
      { status: 400 }
    );
  }

  const recipientId = parsedParams.data.id;

  if (parsedBody.data.action === "revoke") {
    const revoked = await revokeRecipientToken(recipientId);
    if (!revoked) {
      return NextResponse.json(
        { error: "Recipient not found." },
        { status: 404 }
      );
    }
    return NextResponse.json({ ok: true, isRevoked: true });
  }

  const result = await regenerateRecipientToken(
    recipientId,
    parsedBody.data.expiresAt ?? null
  );

  if (!result) {
    return NextResponse.json(
      { error: "Recipient not found." },
      { status: 404 }
    );
  }

  // Raw token is returned ONCE here so the creator can copy it.
  return NextResponse.json({
    ok: true,
    rawToken: result.rawToken,
  });
}
