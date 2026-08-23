-- Triple C Car Sales — homepage content: social links, featured stock,
-- customer reviews.
--
-- Grants are included directly in this migration rather than as a follow-up
-- — 20260823000100 had to patch missing anon/authenticated grants after the
-- fact because this database doesn't auto-grant new tables the way a
-- dashboard-created project normally does. Baking them in here avoids
-- repeating that.

-- ---------------------------------------------------------------------------
-- site_settings — singleton row for homepage-wide content staff can edit
-- ---------------------------------------------------------------------------

create table public.site_settings (
  -- A boolean PK that can only be `true` guarantees exactly one row ever
  -- exists — simpler than a key/value table for a small, known set of
  -- settings that isn't expected to grow much.
  id boolean primary key default true,
  instagram_url text,
  facebook_url text,
  updated_at timestamptz not null default now(),
  constraint site_settings_singleton check (id)
);

comment on table public.site_settings is
  'Single-row table of homepage-wide settings staff can edit — currently just
   the social links shown in the site header.';

insert into public.site_settings (id) values (true);

create trigger site_settings_set_updated_at
  before update on public.site_settings
  for each row
  execute function public.set_updated_at();

alter table public.site_settings enable row level security;

create policy "Anyone can read site settings"
  on public.site_settings for select
  to anon, authenticated
  using (true);

create policy "Admins can update site settings"
  on public.site_settings for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- No insert/delete policies — the single row is seeded above and never
-- removed, so the app only ever needs to read or update it.
grant select on public.site_settings to anon, authenticated;
grant update on public.site_settings to authenticated;

-- ---------------------------------------------------------------------------
-- vehicles.featured — curated homepage carousel, distinct from "in stock"
-- ---------------------------------------------------------------------------

alter table public.vehicles
  add column featured boolean not null default false;

comment on column public.vehicles.featured is
  'Shown in the homepage carousel when true. Staff-curated — not simply "is
   this in stock", so the carousel highlights specific vehicles rather than
   listing everything.';

create index vehicles_featured_idx
  on public.vehicles (featured, created_at desc)
  where featured;

-- ---------------------------------------------------------------------------
-- reviews — staff-entered customer testimonials
-- ---------------------------------------------------------------------------

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  author_name text not null check (length(trim(author_name)) > 0),
  rating smallint check (rating between 1 and 5),
  body text not null check (length(trim(body)) > 0),
  -- Hidden rather than deleted, so staff can pull a review without losing it.
  is_published boolean not null default true,
  sort_order smallint not null default 0,
  created_at timestamptz not null default now()
);

comment on table public.reviews is
  'Staff-entered customer testimonials shown in the homepage reviews
   carousel. These are NOT pulled live from Google — the app has no Google
   Places integration. Display copy must say "Customer Reviews", not "Google
   Reviews", or it misrepresents the source.';

create index reviews_published_sort_idx
  on public.reviews (is_published, sort_order);

alter table public.reviews enable row level security;

create policy "Public can read published reviews"
  on public.reviews for select
  to anon, authenticated
  using (is_published or public.is_admin());

create policy "Admins can insert reviews"
  on public.reviews for insert
  to authenticated
  with check (public.is_admin());

create policy "Admins can update reviews"
  on public.reviews for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins can delete reviews"
  on public.reviews for delete
  to authenticated
  using (public.is_admin());

grant select on public.reviews to anon, authenticated;
grant insert, update, delete on public.reviews to authenticated;
