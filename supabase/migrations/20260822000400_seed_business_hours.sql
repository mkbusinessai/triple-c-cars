-- Triple C Car Sales — opening hours baseline
--
-- Config data rather than sample data, so it belongs in a migration: the "open
-- now" indicator and the viewing-slot picker both return nothing until all
-- seven days exist, and public bookings are rejected outright by
-- is_within_business_hours().
--
-- TODO: these times are a placeholder for a typical Ipswich dealer — confirm
-- the real hours with the client. After launch, staff edit them from the
-- dashboard; this migration only establishes the starting rows.
--
-- day_of_week: 0 = Sunday through 6 = Saturday.

insert into public.business_hours (day_of_week, open_time, close_time, is_closed)
values
  (0, null, null, true),           -- Sunday: closed
  (1, '09:00', '18:00', false),    -- Monday
  (2, '09:00', '18:00', false),    -- Tuesday
  (3, '09:00', '18:00', false),    -- Wednesday
  (4, '09:00', '18:00', false),    -- Thursday
  (5, '09:00', '18:00', false),    -- Friday
  (6, '09:00', '17:00', false)     -- Saturday
on conflict (day_of_week) do nothing;
