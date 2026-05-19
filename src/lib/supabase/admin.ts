import { createClient } from "@supabase/supabase-js";

import { publicEnv, serverEnv } from "@/lib/env";
import type { Database } from "@/lib/supabase/database";

export function createSupabaseAdminClient() {
  if (
    !publicEnv.supabaseUrl ||
    !serverEnv.SUPABASE_SERVICE_ROLE_KEY
  ) {
    return null;
  }

  return createClient<Database>(
    publicEnv.supabaseUrl,
    serverEnv.SUPABASE_SERVICE_ROLE_KEY,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    },
  );
}
