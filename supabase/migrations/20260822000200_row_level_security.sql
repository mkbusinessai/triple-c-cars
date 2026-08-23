-- Triple C Car Sales — Row Level Security
--
-- Every table below is deny-by-default once RLS is enabled: a table with no
-- matching policy returns nothing and accepts nothing. The service role
-- (server-side only, via createAdminClient) bypasses all of this.

-- ---------------------------------------------------------------------------
-- Admin check
-- ---------------------------------------------------------------------------

-- security definer is required, not just convenient: this function is used in
-- admin_users' own policies, and without it the policy would recurse into the
-- table it is protecting.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admin_users a where a.id = (select auth.uid())
  );
$$;

comment on function public.is_admin() is
  'True when the current request is authenticated as a member of staff.';

alter table public.vehicles enable row level security;
alter table public.vehicle_images enable row level security;
alter table public.business_hours enable row level security;
alter table public.viewing_bookings enable row level security;
alter table public.enquiries enable row level security;
alter table public.conversations enable row level security;
alter table public.admin_users enable row level security;

-- ---------------------------------------------------------------------------
-- vehicles — public reads current stock; staff manage everything
-- ---------------------------------------------------------------------------

create policy "Public can read unsold vehicles"
  on public.vehicles for select
  to anon, authenticated
  using (status <> 'sold' or public.is_admin());

create policy "Admins can insert vehicles"
  on public.vehicles for insert
  to authenticated
  with check (public.is_admin());

create policy "Admins can update vehicles"
  on public.vehicles for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins can delete vehicles"
  on public.vehicles for delete
  to authenticated
  using (public.is_admin());

-- ---------------------------------------------------------------------------
-- vehicle_images — visible exactly when the parent listing is
-- ---------------------------------------------------------------------------

create policy "Public can read images of visible vehicles"
  on public.vehicle_images for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.vehicles v
      where v.id = vehicle_id
        and (v.status <> 'sold' or public.is_admin())
    )
  );

create policy "Admins can insert vehicle images"
  on public.vehicle_images for insert
  to authenticated
  with check (public.is_admin());

create policy "Admins can update vehicle images"
  on public.vehicle_images for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins can delete vehicle images"
  on public.vehicle_images for delete
  to authenticated
  using (public.is_admin());

-- ---------------------------------------------------------------------------
-- business_hours — public reads, staff edit
-- ---------------------------------------------------------------------------

create policy "Anyone can read business hours"
  on public.business_hours for select
  to anon, authenticated
  using (true);

create policy "Admins can insert business hours"
  on public.business_hours for insert
  to authenticated
  with check (public.is_admin());

create policy "Admins can update business hours"
  on public.business_hours for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins can delete business hours"
  on public.business_hours for delete
  to authenticated
  using (public.is_admin());

-- ---------------------------------------------------------------------------
-- viewing_bookings — insert-only for buyers, read/manage for staff
-- ---------------------------------------------------------------------------

-- A buyer may only create a pending booking, in the future, inside staffed
-- hours. The unique index on start_time stops them taking a slot that is
-- already gone. They can never read a booking back, so the confirmation must
-- come from the server route that created it.
create policy "Public can request a viewing"
  on public.viewing_bookings for insert
  to anon, authenticated
  with check (
    status = 'pending'
    and start_time > now()
    and public.is_within_business_hours(start_time)
  );

-- Staff book on a buyer's behalf, including outside the published hours.
create policy "Admins can insert viewing bookings"
  on public.viewing_bookings for insert
  to authenticated
  with check (public.is_admin());

create policy "Admins can read viewing bookings"
  on public.viewing_bookings for select
  to authenticated
  using (public.is_admin());

create policy "Admins can update viewing bookings"
  on public.viewing_bookings for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins can delete viewing bookings"
  on public.viewing_bookings for delete
  to authenticated
  using (public.is_admin());

-- ---------------------------------------------------------------------------
-- enquiries — insert-only for buyers, read for staff
-- ---------------------------------------------------------------------------

create policy "Public can submit an enquiry"
  on public.enquiries for insert
  to anon, authenticated
  with check (true);

create policy "Admins can read enquiries"
  on public.enquiries for select
  to authenticated
  using (public.is_admin());

create policy "Admins can update enquiries"
  on public.enquiries for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins can delete enquiries"
  on public.enquiries for delete
  to authenticated
  using (public.is_admin());

-- ---------------------------------------------------------------------------
-- conversations — no public access at all
-- ---------------------------------------------------------------------------

-- session_id is a bearer token: anyone holding one could read someone else's
-- chat. So the concierge route reads and writes these with the service role,
-- and the public gets no policy whatsoever.
create policy "Admins can read conversations"
  on public.conversations for select
  to authenticated
  using (public.is_admin());

create policy "Admins can delete conversations"
  on public.conversations for delete
  to authenticated
  using (public.is_admin());

-- ---------------------------------------------------------------------------
-- admin_users — locked to staff
-- ---------------------------------------------------------------------------

create policy "Admins can read staff accounts"
  on public.admin_users for select
  to authenticated
  using (public.is_admin());

-- Covers the on-site toggle and name changes.
create policy "Admins can update staff accounts"
  on public.admin_users for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Deliberately no insert or delete policy. Granting admin rights is a
-- privilege escalation, so it happens out-of-band — via the Supabase dashboard
-- or a server-side script using the service role — never from a browser
-- session. Removing that restriction would let any compromised staff login
-- mint new admins.
