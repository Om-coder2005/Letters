import { NextResponse } from "next/server";
import { ensureAdminApiReady } from "@/lib/api-helpers";
import { collectionInputSchema } from "@/lib/validators";
import {
  createCollection,
  getDashboardOverview,
} from "@/services/admin-service";

export async function GET() {
  const guardError = await ensureAdminApiReady();
  if (guardError) return guardError;

  const overview = await getDashboardOverview();
  return NextResponse.json(overview);
}

export async function POST(request: Request) {
  const guardError = await ensureAdminApiReady();
  if (guardError) return guardError;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = collectionInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Validation failed." },
      { status: 400 }
    );
  }

  try {
    const collection = await createCollection(parsed.data);
    return NextResponse.json({ collection }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create collection." },
      { status: 400 }
    );
  }
}
