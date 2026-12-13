import { notFound, redirect } from "next/navigation";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { LetterEditorClient } from "@/components/admin/LetterEditorClient";
import { getAdminSession } from "@/lib/auth";
import { isServiceRoleConfigured, isSupabaseConfigured } from "@/lib/env";
import { getRecipientDetail } from "@/services/admin-service";

export default async function AdminRecipientEditorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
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
          { label: "Collections", href: "/admin" },
          {
            label: detail.collection.title,
            href: `/admin/collections/${detail.collection.id}`,
          },
          { label: detail.recipient.name },
        ]}
      />
      <LetterEditorClient initialDetail={detail} />
    </div>
  );
}
