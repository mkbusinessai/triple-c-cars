-- Triple C Car Sales — fix for 20260823000200_homepage_content.sql
--
-- Live diagnostics (querying reviews/site_settings/vehicles.featured with the
-- anon key) showed: `reviews` exists but is missing is_published (and
-- probably sort_order) — it was created some other way, not from that
-- migration's CREATE TABLE — `site_settings` doesn't exist at all, and
-- `vehicles.featured` doesn't exist. All three combined broke vehicle
-- add/edit (every save sends `featured`) and /admin/reviews (queries
-- is_published).
--
-- Written defensively idempotent — `if not exists` / drop-then-recreate
-- throughout — because the actual current state is uncertain (this ended up
-- diverging from what 20260823000200 intended), and rerunning this migration
-- a second time, or running it against a database in a slightly different
-- partial state, must not error or touch existing data.

-- ---------------------------------------------------------------------------
-- reviews — bring the existing table up to the full intended shape
-- ---------------------------------------------------------------------------

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  author_name text not null,
  body text not null,
  created_at timestamptz not null default now()
);

alter table public.reviews add column if not exists rating smallint;
alter table public.reviews add column if not exists is_published boolean not null default true;
alter table public.reviews add column if not exists sort_order smallint not null default 0;

do $$
begin
  alter table public.reviews
    add constraint reviews_rating_check check (rating between 1 and 5);
exception
  when duplicate_object then null;
end $$;

comment on table public.reviews is
  'Staff-entered customer testimonials shown in the homepage reviews
   carousel. These are NOT pulled live from Google — the app has no Google
   Places integration. Display copy must say "Customer Reviews", not "Google
   Reviews", or it misrepresents the source.';

create index if not exists reviews_published_sort_idx
  on public.reviews (is_published, sort_order);

alter table public.reviews enable row level security;

drop policy if exists "Public can read published reviews" on public.reviews;
create policy "Public can read published reviews"
  on public.reviews for select
  to anon, authenticated
  using (is_published or public.is_admin());

drop policy if exists "Admins can insert reviews" on public.reviews;
create policy "Admins can insert reviews"
  on public.reviews for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update reviews" on public.reviews;
create policy "Admins can update reviews"
  on public.reviews for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete reviews" on public.reviews;
create policy "Admins can delete reviews"
  on public.reviews for delete
  to authenticated
  using (public.is_admin());

grant select on public.reviews to anon, authenticated;
grant insert, update, delete on public.reviews to authenticated;

-- ---------------------------------------------------------------------------
-- site_settings — didn't exist at all; create it
-- ---------------------------------------------------------------------------

create table if not exists public.site_settings (
  id boolean primary key default true,
  instagram_url text,
  facebook_url text,
  updated_at timestamptz not null default now(),
  constraint site_settings_singleton check (id)
);

comment on table public.site_settings is
  'Single-row table of homepage-wide settings staff can edit — currently just
   the social links shown in the site header.';

insert into public.site_settings (id)
values (true)
on conflict (id) do nothing;

drop trigger if exists site_settings_set_updated_at on public.site_settings;
create trigger site_settings_set_updated_at
  before update on public.site_settings
  for each row
  execute function public.set_updated_at();

alter table public.site_settings enable row level security;

drop policy if exists "Anyone can read site settings" on public.site_settings;
create policy "Anyone can read site settings"
  on public.site_settings for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can update site settings" on public.site_settings;
create policy "Admins can update site settings"
  on public.site_settings for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

grant select on public.site_settings to anon, authenticated;
grant update on public.site_settings to authenticated;

-- ---------------------------------------------------------------------------
-- vehicles.featured — didn't exist at all; add it
-- ---------------------------------------------------------------------------

alter table public.vehicles add column if not exists featured boolean not null default false;

comment on column public.vehicles.featured is
  'Shown in the homepage carousel when true. Staff-curated — not simply "is
   this in stock", so the carousel highlights specific vehicles rather than
   listing everything.';

create index if not exists vehicles_featured_idx
  on public.vehicles (featured, created_at desc)
  where featured;
