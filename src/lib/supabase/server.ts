import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createServerClient } from "@supabase/ssr";

import { env } from "@/lib/env";
import type { AdminUser, Database } from "@/types/database";

/**
 * Supabase client for Server Components, Route Handlers and Server Actions.
 *
 * Anon key, so RLS still applies — this is the client for anything acting on
 * behalf of a visitor or a signed-in staff member. Create a fresh one per
 * request; never hoist it to module scope or share it across requests.
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            for (const { name, value, options } of cookiesToSet) {
              cookieStore.set(name, value, options);
            }
          } catch {
            // Server Components can't write cookies. The proxy refreshes the
            // session on every request, so it is safe to ignore here.
          }
        },
      },
    },
  );
}

/**
 * The signed-in staff user, or null.
 *
 * Uses `getUser()` rather than `getSession()` — it revalidates the token with
 * Supabase instead of trusting a cookie that anyone could have forged.
 */
export async function getCurrentUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return user;
}

/**
 * Guards a staff page. Redirects to /admin/login if there is no session, or
 * if the session isn't a staff account.
 *
 * `src/proxy.ts` already redirects unauthenticated visitors away from
 * /admin — but it only checks that *a* session exists, not that it belongs
 * to staff, since that would mean a database round trip on every request the
 * matcher covers. This is the defense-in-depth check every staff page must
 * still make itself, and the only place that actually confirms admin_users
 * membership.
 */
export async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/admin/login");
  }

  const { data: admin } = await supabase
    .from("admin_users")
    .select("*")
    .eq("id", user.id)
    .maybeSingle<AdminUser>();

  if (!admin) {
    // A session with no matching admin_users row — e.g. staff access was
    // revoked after they last signed in. Sign them out rather than leaving
    // a live session that every subsequent page load has to re-reject.
    await supabase.auth.signOut();
    redirect("/admin/login?error=not_authorized");
  }

  return { supabase, user, admin };
}
