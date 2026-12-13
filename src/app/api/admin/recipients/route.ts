import { NextResponse } from "next/server";
import { ensureAdminApiReady } from "@/lib/api-helpers";
import { recipientInputSchema } from "@/lib/validators";
import { createRecipientWithToken } from "@/services/admin-service";

export async function POST(request: Request) {
  const guardError = await ensureAdminApiReady();
  if (guardError) return guardError;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = recipientInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Validation failed." },
      { status: 400 }
    );
  }

  try {
    // Raw token returned ONCE for creator to copy
    const result = await createRecipientWithToken(parsed.data);
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create recipient." },
      { status: 400 }
    );
  }
}
