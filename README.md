# Triple C Car Sales

Website for Triple C Car Sales Ltd — used cars and vans, Ipswich.

See `CLAUDE.md` for the full brief: features, database schema, RLS rules and
design direction.

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill in the Supabase keys
npm run dev
```

The app refuses to start without `NEXT_PUBLIC_SUPABASE_URL` and
`NEXT_PUBLIC_SUPABASE_ANON_KEY` — that's deliberate, so a missing key fails
loudly at boot instead of silently at runtime.

## Scripts

| Command             | Does                        |
| ------------------- | --------------------------- |
| `npm run dev`       | Dev server on :3000         |
| `npm run build`     | Production build            |
| `npm run typecheck` | `tsc --noEmit`              |
| `npm run lint`      | ESLint                      |

## Structure

```
src/
  app/                    App Router routes
  lib/
    business.ts           Static business details (address, locale, currency)
    env.ts                Public env, Zod-validated, safe in the browser
    env.server.ts         Secrets, Zod-validated, `server-only`
    supabase/
      client.ts           Browser client (anon key, RLS applies)
      server.ts           RSC / route handler / server action client
      admin.ts            Service-role client — bypasses RLS, server only
      proxy.ts            Session refresh + staff-route guard
  types/
    database.ts           Schema types; regenerate once migrations land
  proxy.ts                Next 16 proxy entrypoint (was `middleware.ts`)
```

## Supabase clients — which one

- **Client Component** → `createClient()` from `@/lib/supabase/client`
- **Server Component, Route Handler, Server Action** → `await createClient()`
  from `@/lib/supabase/server`. Create it per request, never at module scope.
- **Trusted server work that genuinely can't run under a user's permissions**
  (the concierge's deterministic stock/availability lookups, storage cleanup)
  → `createAdminClient()` from `@/lib/supabase/admin`. It bypasses RLS, so
  never hand its results straight to the browser.

Auth checks use `supabase.auth.getUser()`, not `getSession()` — `getUser()`
revalidates the token with Supabase rather than trusting a cookie.

`src/proxy.ts` refreshes the session on every request. Server Components can't
write cookies, so without it staff get logged out at random. Its route guard is
optimistic only: pages and route handlers must still check the user themselves,
and RLS is the real boundary.

## Database

Migrations live in `supabase/migrations/`, applied in filename order:

| Migration              | Does                                                  |
| ---------------------- | ----------------------------------------------------- |
| `..._initial_schema`   | Enums, tables, constraints, indexes                   |
| `..._row_level_security` | `is_admin()` and every RLS policy                   |
| `..._storage`          | `vehicle-photos` bucket and its policies              |
| `..._seed_business_hours` | The seven opening-hours rows                       |

They have not been applied to any project yet. To apply:

```bash
npx supabase init          # creates supabase/config.toml alongside migrations/
npx supabase link --project-ref <ref>
npx supabase db push       # review the diff it prints first
```

Then regenerate types over the hand-written ones:

```bash
npx supabase gen types typescript --project-id <ref> > src/types/database.ts
```

Admin rights come from a row in `admin_users`, and there is deliberately no
insert policy on that table — create the first staff account through the
Supabase dashboard (auth user, then a matching `admin_users` row).

## Not set up yet

- Routes: listings, vehicle detail, contact, `/login`, `/dashboard`
- Resend email templates, rate limiting, AI concierge
- Netlify deploy config

`src/lib/business.ts` has a `TODO` for the phone number and email — those aren't
in the brief and need confirming with the client.
