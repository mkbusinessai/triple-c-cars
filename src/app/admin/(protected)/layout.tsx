import Link from "next/link";
import type { ReactNode } from "react";

import { requireAdmin } from "@/lib/supabase/server";

import { signOut } from "./actions";

/**
 * Shared shell for every staff page except /admin/login: the auth guard
 * (redirects if there's no session or the session isn't staff — see
 * requireAdmin) plus the nav header. src/proxy.ts already redirects
 * unauthenticated visitors away from /admin, but only checks that *a*
 * session exists; this is what actually confirms admin_users membership.
 */
export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const { admin } = await requireAdmin();

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <nav className="flex items-center gap-6">
            <Link href="/admin" className="text-sm font-semibold text-zinc-900">
              Staff dashboard
            </Link>
            <Link
              href="/admin/vehicles"
              className="text-sm text-zinc-600 hover:text-zinc-900"
            >
              Vehicles
            </Link>
            <Link
              href="/admin/enquiries"
              className="text-sm text-zinc-600 hover:text-zinc-900"
            >
              Enquiries
            </Link>
            <Link
              href="/admin/reviews"
              className="text-sm text-zinc-600 hover:text-zinc-900"
            >
              Reviews
            </Link>
            <Link
              href="/admin/settings"
              className="text-sm text-zinc-600 hover:text-zinc-900"
            >
              Settings
            </Link>
          </nav>
          <div className="flex items-center gap-4">
            <span className="text-sm text-zinc-500">
              {admin.full_name || admin.email}
            </span>
            <form action={signOut}>
              <button
                type="submit"
                className="text-sm text-zinc-500 hover:text-zinc-900"
              >
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>
      {children}
    </div>
  );
}
