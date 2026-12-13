import { redirect } from "next/navigation";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { getAdminSession } from "@/lib/auth";
import { isServiceRoleConfigured, isSupabaseConfigured } from "@/lib/env";
import { getDashboardOverview } from "@/services/admin-service";

export default async function AdminDashboardPage() {
  const configured = isSupabaseConfigured() && isServiceRoleConfigured();
  const session = configured ? await getAdminSession() : null;

  if (configured && !session) {
    redirect("/admin/login");
  }

  const overview = configured
    ? await getDashboardOverview()
    : { collections: [], recentActivity: [] };

  return (
    <div className="min-h-dvh desk-surface">
      <AdminHeader userEmail={session?.email ?? null} />
      <AdminDashboardClient
        initialCollections={overview.collections}
        initialActivity={overview.recentActivity}
        supabaseConfigured={configured}
      />
    </div>
  );
}
