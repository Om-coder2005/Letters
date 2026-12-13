import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { LetterEditorClient } from "@/components/admin/LetterEditorClient";
import { getAdminSession } from "@/lib/auth";
import { isServiceRoleConfigured, isSupabaseConfigured } from "@/lib/env";
import { getRecipientDetail } from "@/services/admin-service";

async function RecipientEditorLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const configured = isSupabaseConfigured() && isServiceRoleConfigured();
  if (!configured) {
    redirect("/admin");
  }

  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const { id } = await params;
  const detail = await getRecipientDetail(id);
  if (!detail) {
    notFound();
  }

  return (
    <div className="min-h-dvh desk-surface">
      <AdminHeader
        userEmail={session.email}
        breadcrumbs={[
          { label: "People", href: "/admin" },
          { label: detail.recipient.name },
        ]}
      />
      <LetterEditorClient initialDetail={detail} />
    </div>
  );
}

export default function AdminRecipientEditorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-dvh desk-surface flex items-center justify-center">
          <p className="font-serif italic text-sm text-[var(--ink-muted)]">
            Opening notes…
          </p>
        </div>
      }
    >
      <RecipientEditorLoader params={params} />
    </Suspense>
  );
}
