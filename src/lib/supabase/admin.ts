import "server-only";

import { createClient } from "@supabase/supabase-js";
import { getServiceRoleEnv } from "@/lib/env";

/**
 * Privileged Supabase client using SUPABASE_SERVICE_ROLE_KEY.
 * Strictly isolated to server-side modules; bypasses RLS only after
 * explicit server-side authorization or recipient token validation.
 */
export function createSupabaseAdminClient() {
  const { url, serviceRoleKey } = getServiceRoleEnv();
  return createClient(url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
