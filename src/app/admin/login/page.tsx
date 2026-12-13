import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { getAdminSession } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/env";

export default async function AdminLoginPage() {
  const configured = isSupabaseConfigured();
  if (configured) {
    const session = await getAdminSession();
    if (session) {
      redirect("/admin");
    }
  }

  return <AdminLoginForm supabaseConfigured={configured} />;
}
