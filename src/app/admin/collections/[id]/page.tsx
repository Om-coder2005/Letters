import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { CollectionDetailClient } from "@/components/admin/CollectionDetailClient";
import { getAdminSession } from "@/lib/auth";
import { isServiceRoleConfigured, isSupabaseConfigured } from "@/lib/env";
import { getCollectionWithRecipients } from "@/services/admin-service";

async function CollectionDetailLoader({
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
  const data = await getCollectionWithRecipients(id);
  if (!data) {
    notFound();
  }

  return (
    <div className="min-h-dvh desk-surface">
      <AdminHeader
        userEmail={session.email}
        breadcrumbs={[
          { label: "Collections", href: "/admin" },
          { label: data.collection.title },
        ]}
      />
      <CollectionDetailClient
        initialCollection={data.collection}
        initialRecipients={data.recipients}
      />
    </div>
  );
}

export default function AdminCollectionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-dvh desk-surface flex items-center justify-center">
          <p className="font-serif italic text-sm text-[var(--ink-muted)]">
            Loading collection…
          </p>
        </div>
      }
    >
      <CollectionDetailLoader params={params} />
    </Suspense>
  );
}
