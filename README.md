# Triple C Car Sales

Website for Triple C Car Sales Ltd — used cars and vans, Ipswich.

See `CLAUDE.md` for the full brief: features, database schema, RLS rules and
design direction.

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill in the Supabase and Resend keys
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
  app/
    (public)/              Homepage, /cars, /cars/[id] — shared header/footer
    admin/
      login/                /admin/login
      (protected)/          Everything else under /admin — shared auth guard + nav
  components/               Shared UI (carousels, vehicle card, header, footer)
  lib/
    business.ts             Static business details (address, phone, email)
    email.ts                Resend notification helper, server-only
    vehicle-format.ts       Price/mileage formatting, enum → label maps
    vehicle-schema.ts       Zod schema shared by the vehicle add/edit forms
    env.ts                  Public env, Zod-validated, safe in the browser
    env.server.ts           Secrets, Zod-validated, `server-only`
    supabase/
      client.ts             Browser client (anon key, RLS applies)
      server.ts             RSC / route handler / server action client;
                             also requireAdmin(), the staff-page auth guard
      admin.ts               Service-role client — bypasses RLS, server only
      proxy.ts                Session refresh + staff-route guard
      storage.ts              Vehicle-photo bucket helpers
  types/
    database.ts              Hand-written schema types — regenerate over
                              these once you have a project ref (see below)
  proxy.ts                    Next 16 proxy entrypoint (was `middleware.ts`)
supabase/migrations/          Full schema — see below
```

## Public site

- `/` — hero, featured-vehicle carousel (curated via the "Show in homepage
  carousel" checkbox on each vehicle, falls back to latest stock if nothing's
  curated yet), About/Services, customer reviews carousel
- `/cars` — full stock listing
- `/cars/[id]` — photo gallery, specs, Express Interest enquiry form (writes
  to `enquiries`, emails staff via Resend)

## Staff admin (`/admin`)

Auth-protected via Supabase Auth. Sign-in at `/admin/login`; everything else
requires a session **and** a matching `admin_users` row — see
`requireAdmin()` in `src/lib/supabase/server.ts`. Membership of `admin_users`
is what grants admin rights, and there's deliberately no insert policy on
that table — create the first staff account through the Supabase dashboard
(auth user, then a matching `admin_users` row).

| Route | Does |
| ----- | ---- |
| `/admin` | Overview: stock counts, upcoming viewings, who's on-site |
| `/admin/vehicles` | List, add, edit, delete — photo upload to Storage |
| `/admin/enquiries` | Express Interest submissions |
| `/admin/reviews` | Customer testimonials shown in the homepage carousel |
| `/admin/settings` | Social link URLs shown in the site header |

## Supabase clients — which one

- **Client Component** → `createClient()` from `@/lib/supabase/client`
- **Server Component, Route Handler, Server Action** → `await createClient()`
  from `@/lib/supabase/server`. Create it per request, never at module scope.
- **Trusted server work that genuinely can't run under a user's permissions**
  (storage cleanup on delete) → `createAdminClient()` from
  `@/lib/supabase/admin`. It bypasses RLS, so never hand its results straight
  to the browser.

Auth checks use `supabase.auth.getUser()`, not `getSession()` — `getUser()`
revalidates the token with Supabase rather than trusting a cookie.

`src/proxy.ts` refreshes the session on every request. Server Components can't
write cookies, so without it staff get logged out at random. Its route guard is
optimistic only — every staff page and Server Action must still check the
user itself; RLS is the real boundary.

## Database

Migrations live in `supabase/migrations/`, applied in filename order — the
live project is currently caught up through
`20260823000500_relax_legacy_reviews_columns.sql`. To apply a new one:

```bash
npx supabase link --project-ref <ref>
npx supabase db push       # review the diff it prints first
```

Then regenerate types over the hand-written ones:

```bash
npx supabase gen types typescript --project-id <ref> > src/types/database.ts
```

## Not set up yet

- Finance calculator, book-a-viewing flow, contact page, business-hours "open
  now" indicator (the `business_hours` table and seed data exist; nothing
  reads them yet)
- SMS notifications — no provider configured; Express Interest currently
  emails staff only
- AI concierge
- Netlify deploy config
