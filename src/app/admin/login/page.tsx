import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { getAdminSession } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/env";

async function AdminLoginLoader() {
  await connection();
  const configured = isSupabaseConfigured();
  if (configured) {
    const session = await getAdminSession();
    if (session) {
      redirect("/admin");
    }
  }

  return <AdminLoginForm supabaseConfigured={configured} />;
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-dvh desk-surface flex items-center justify-center">
          <p className="font-serif italic text-sm text-[var(--ink-muted)]">
            Loading Creator Desk…
          </p>
        </div>
      }
    >
      <AdminLoginLoader />
    </Suspense>
  );
}
