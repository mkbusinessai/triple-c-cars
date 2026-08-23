import "server-only";

import { createClient as createSupabaseClient } from "@supabase/supabase-js";

import { env } from "@/lib/env";
import { serverEnv } from "@/lib/env.server";
import type { Database } from "@/types/database";

/**
 * Service-role Supabase client. **Bypasses RLS entirely.**
 *
 * Only for trusted server code that genuinely cannot work under a user's
 * permissions — e.g. the concierge's deterministic layer reading availability,
 * or storage cleanup. Never import this from anything a Client Component can
 * reach, and never forward its results to the browser unfiltered.
 *
 * No session persistence: this client has no user, so refresh and auto-refresh
 * would only churn tokens.
 */
export function createAdminClient() {
  return createSupabaseClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    serverEnv().SUPABASE_SERVICE_ROLE_KEY,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    },
  );
}
