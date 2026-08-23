-- Triple C Car Sales — table-level privileges for anon / authenticated
--
-- Postgres has two independent gates: a table-level GRANT decides whether a
-- role can attempt an operation at all, and RLS policies then decide which
-- rows it can see or touch. The initial schema migration created RLS
-- policies but never issued the matching GRANTs — on most Supabase projects
-- the dashboard sets `alter default privileges ... grant ... to anon,
-- authenticated` at project creation, so new tables inherit access
-- automatically, but that default was not in effect here, so anon/
-- authenticated get "permission denied" before RLS is ever evaluated.
--
-- Each grant below exists only to match an RLS policy already defined in
-- 20260822000200_row_level_security.sql — a role granted here without a
-- matching policy still sees zero rows.

grant select on public.vehicles to anon, authenticated;
grant insert, update, delete on public.vehicles to authenticated;

grant select on public.vehicle_images to anon, authenticated;
grant insert, update, delete on public.vehicle_images to authenticated;

grant select on public.business_hours to anon, authenticated;
grant insert, update, delete on public.business_hours to authenticated;

grant insert on public.viewing_bookings to anon, authenticated;
grant select, update, delete on public.viewing_bookings to authenticated;

grant insert on public.enquiries to anon, authenticated;
grant select, update, delete on public.enquiries to authenticated;

-- No anon grant, and no insert/update at all: conversations are written only
-- by the server route using the service role, which bypasses grants and RLS
-- alike. See 20260822000200_row_level_security.sql for why.
grant select, delete on public.conversations to authenticated;

-- No insert/delete: granting staff admin rights from the client would be a
-- privilege escalation path. See 20260822000200_row_level_security.sql.
grant select, update on public.admin_users to authenticated;
