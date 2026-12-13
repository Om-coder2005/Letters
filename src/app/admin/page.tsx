import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { getAdminSession } from "@/lib/auth";
import { isServiceRoleConfigured, isSupabaseConfigured } from "@/lib/env";
import { listAllPeople } from "@/services/admin-service";

async function AdminDashboardLoader() {
  await connection();
  const configured = isSupabaseConfigured() && isServiceRoleConfigured();
  const session = configured ? await getAdminSession() : null;

  if (configured && !session) {
    redirect("/admin/login");
  }

  const people = configured ? await listAllPeople() : [];

  return (
    <div className="min-h-dvh desk-surface">
      <AdminHeader userEmail={session?.email ?? null} />
      <AdminDashboardClient
        initialPeople={people}
        supabaseConfigured={configured}
      />
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-dvh desk-surface flex items-center justify-center">
          <p className="font-serif italic text-sm text-[var(--ink-muted)]">
            Loading notes…
          </p>
        </div>
      }
    >
      <AdminDashboardLoader />
    </Suspense>
  );
}
