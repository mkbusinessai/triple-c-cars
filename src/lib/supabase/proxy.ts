import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import { env } from "@/lib/env";
import type { Database } from "@/types/database";

/** Staff-only areas. Anything under these prefixes requires a session. */
const PROTECTED_PREFIXES = ["/admin"];

/** Where a signed-in user gets bounced away from. */
const AUTH_ROUTES = ["/admin/login"];

/**
 * Refreshes the Supabase session on every request and guards staff routes.
 *
 * Server Components can't write cookies, so this is the only place a rotated
 * refresh token can be persisted. Without it, staff get logged out at random.
 */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          for (const { name, value } of cookiesToSet) {
            request.cookies.set(name, value);
          }

          // Rebuild the response so downstream handlers see the new cookies.
          response = NextResponse.next({ request });

          for (const { name, value, options } of cookiesToSet) {
            response.cookies.set(name, value, options);
          }

          // Cache-Control etc. — keeps a CDN from serving one staff member's
          // refreshed session to somebody else.
          for (const [key, value] of Object.entries(headers)) {
            response.headers.set(key, value);
          }
        },
      },
    },
  );

  // Must run before the response is committed, or a refresh mid-request is lost.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;
  const isAuthRoute = AUTH_ROUTES.includes(pathname);
  // Excluding auth routes matters: /admin/login itself starts with /admin,
  // so without this an unauthenticated visit to the login page would match
  // "protected" and get redirected — to itself, forever.
  const isProtected =
    !isAuthRoute &&
    PROTECTED_PREFIXES.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
    );

  if (isProtected && !user) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/admin/login";
    loginUrl.searchParams.set("next", pathname);
    return redirectPreservingCookies(loginUrl, response);
  }

  if (user && isAuthRoute) {
    const dashboardUrl = request.nextUrl.clone();
    dashboardUrl.pathname = "/admin";
    dashboardUrl.search = "";
    return redirectPreservingCookies(dashboardUrl, response);
  }

  return response;
}

/**
 * Redirects while carrying over any cookies Supabase just wrote. Building a
 * fresh NextResponse would drop the refreshed session.
 */
function redirectPreservingCookies(url: URL, source: NextResponse) {
  const redirect = NextResponse.redirect(url);

  for (const cookie of source.cookies.getAll()) {
    redirect.cookies.set(cookie);
  }

  return redirect;
}
