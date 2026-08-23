-- Triple C Car Sales — initial schema
--
-- Creates the enums, tables, constraints and indexes for stock, enquiries,
-- viewing bookings, opening hours, concierge conversations and staff accounts.
-- Row Level Security is enabled in the next migration; nothing here is
-- reachable by the public until those policies exist.

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------

create type public.vehicle_status as enum ('available', 'reserved', 'sold');

create type public.vehicle_fuel_type as enum (
  'petrol',
  'diesel',
  'hybrid',
  'plug_in_hybrid',
  'electric'
);

create type public.vehicle_gearbox as enum ('manual', 'automatic');

create type public.vehicle_body_type as enum (
  'hatchback',
  'saloon',
  'estate',
  'suv',
  'coupe',
  'convertible',
  'mpv',
  'van',
  'pickup'
);

create type public.booking_status as enum (
  'pending',
  'confirmed',
  'cancelled',
  'completed'
);

-- ---------------------------------------------------------------------------
-- vehicles
-- ---------------------------------------------------------------------------

create table public.vehicles (
  id uuid primary key default gen_random_uuid(),
  make text not null check (length(trim(make)) > 0),
  model text not null check (length(trim(model)) > 0),
  -- Upper bound is a fixed constant: check constraints must be immutable, so
  -- `extract(year from now())` can't be used here.
  year smallint not null check (year between 1900 and 2100),
  price integer not null check (price >= 0),
  mileage integer not null check (mileage >= 0),
  fuel_type public.vehicle_fuel_type not null,
  gearbox public.vehicle_gearbox not null,
  body_type public.vehicle_body_type not null,
  description text,
  status public.vehicle_status not null default 'available',
  created_at timestamptz not null default now()
);

comment on table public.vehicles is 'Stock listings — cars and vans.';
comment on column public.vehicles.price is
  'Asking price in pence (GBP minor units), to avoid float rounding on money.';
comment on column public.vehicles.mileage is 'Odometer reading in miles.';

-- The listings page is always "newest first, not sold".
create index vehicles_status_created_at_idx
  on public.vehicles (status, created_at desc);

-- Filter columns (make, price, year, mileage, fuel_type, body_type, gearbox)
-- are deliberately left unindexed: a dealership of this size holds tens of
-- rows, where a sequential scan beats an index. Add them if stock grows.

-- ---------------------------------------------------------------------------
-- vehicle_images
-- ---------------------------------------------------------------------------

create table public.vehicle_images (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid not null references public.vehicles (id) on delete cascade,
  url text not null check (length(trim(url)) > 0),
  sort_order smallint not null default 0
);

comment on table public.vehicle_images is
  'Gallery photos, stored in the vehicle-photos storage bucket.';
comment on column public.vehicle_images.sort_order is
  'Ascending display order; the lowest value is the listing thumbnail. Not
   unique per vehicle, so drag-to-reorder does not need deferred constraints.';

create index vehicle_images_vehicle_id_sort_order_idx
  on public.vehicle_images (vehicle_id, sort_order);

-- ---------------------------------------------------------------------------
-- business_hours
-- ---------------------------------------------------------------------------

create table public.business_hours (
  id uuid primary key default gen_random_uuid(),
  day_of_week smallint not null unique check (day_of_week between 0 and 6),
  open_time time,
  close_time time,
  is_closed boolean not null default false,
  -- An open day must have a sane pair of times; a closed day may have neither.
  constraint business_hours_times_valid check (
    is_closed
    or (open_time is not null and close_time is not null and close_time > open_time)
  )
);

comment on table public.business_hours is
  'Staffed opening hours. Drives the live "open now" indicator and the viewing
   slots offered to buyers.';
comment on column public.business_hours.day_of_week is
  '0 = Sunday through 6 = Saturday, matching Postgres extract(dow) and JS
   Date#getDay().';

-- ---------------------------------------------------------------------------
-- Business-hours helper
-- ---------------------------------------------------------------------------

-- Used by the viewing-booking RLS policy and by the concierge's deterministic
-- availability check, so both answer from the same source of truth.
--
-- security definer: the answer must not change if business_hours policies are
-- ever tightened. It reads nothing sensitive — opening hours are public.
create or replace function public.is_within_business_hours(check_time timestamptz)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.business_hours h
    where h.day_of_week = extract(dow from (check_time at time zone 'Europe/London'))::smallint
      and not h.is_closed
      and (check_time at time zone 'Europe/London')::time >= h.open_time
      and (check_time at time zone 'Europe/London')::time < h.close_time
  );
$$;

comment on function public.is_within_business_hours(timestamptz) is
  'True when the given instant falls inside staffed opening hours, evaluated in
   Europe/London so British Summer Time is handled correctly.';

-- ---------------------------------------------------------------------------
-- viewing_bookings
-- ---------------------------------------------------------------------------

create table public.viewing_bookings (
  id uuid primary key default gen_random_uuid(),
  -- Kept as a record even if the vehicle is later deleted.
  vehicle_id uuid references public.vehicles (id) on delete set null,
  name text not null check (length(trim(name)) > 0),
  email text not null check (email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  phone text,
  start_time timestamptz not null,
  status public.booking_status not null default 'pending',
  created_at timestamptz not null default now()
);

comment on table public.viewing_bookings is
  'Booked viewing slots. A slot is staff time, not vehicle time — one member of
   staff can only show one buyer at a time.';

-- The database-level guard against double-booking. Cancelling frees the slot.
create unique index viewing_bookings_unique_slot_idx
  on public.viewing_bookings (start_time)
  where status <> 'cancelled';

create index viewing_bookings_vehicle_id_idx
  on public.viewing_bookings (vehicle_id);

create index viewing_bookings_start_time_idx
  on public.viewing_bookings (start_time);

-- ---------------------------------------------------------------------------
-- enquiries
-- ---------------------------------------------------------------------------

create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid references public.vehicles (id) on delete set null,
  name text not null check (length(trim(name)) > 0),
  email text not null check (email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  phone text,
  message text not null check (length(trim(message)) > 0),
  created_at timestamptz not null default now()
);

comment on table public.enquiries is 'Buyer enquiries, per vehicle or general.';

create index enquiries_vehicle_id_idx on public.enquiries (vehicle_id);
create index enquiries_created_at_idx on public.enquiries (created_at desc);

-- ---------------------------------------------------------------------------
-- conversations
-- ---------------------------------------------------------------------------

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  session_id text not null unique check (length(trim(session_id)) between 1 and 128),
  messages jsonb not null default '[]'::jsonb
    check (jsonb_typeof(messages) = 'array'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.conversations is
  'AI concierge sessions. Written only by the server route using the service
   role — session_id is a bearer token and must never be queryable by the
   public.';

create index conversations_updated_at_idx on public.conversations (updated_at desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger conversations_set_updated_at
  before update on public.conversations
  for each row
  execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- admin_users
-- ---------------------------------------------------------------------------

create table public.admin_users (
  -- Same id as the Supabase auth user; deleting the login deletes the profile.
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  full_name text,
  is_on_site boolean not null default false,
  created_at timestamptz not null default now()
);

comment on table public.admin_users is
  'Staff accounts. Membership of this table is what grants admin rights — see
   public.is_admin().';
comment on column public.admin_users.is_on_site is
  'Powers the "who is in today" indicator on the dashboard.';
