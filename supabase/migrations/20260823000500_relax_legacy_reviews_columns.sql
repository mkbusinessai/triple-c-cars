-- Triple C Car Sales — reviews.name / reviews.message
--
-- The reviews table was created outside any of these migrations, before any
-- of them ran, and turned out to have two more columns than expected: `name`
-- and `message`, both apparently NOT NULL with no default. This only
-- surfaced now because `anon` has no INSERT grant at all on this table (by
-- design) and so never got far enough to hit the constraint — a real
-- signed-in admin's insert attempt did, which is how `name` was caught.
-- `message` is presumed to be in the same boat (same unexplained-legacy
-- pattern) though unconfirmed directly.
--
-- Nothing in this app reads or writes `name` or `message` — author_name and
-- body are what's actually used. Not dropping them: their origin and
-- whether any existing data in them matters is unclear, and dropping is a
-- one-way door. Relaxing NOT NULL is non-destructive either way — a column
-- that's already nullable is unaffected by this.

alter table public.reviews alter column name drop not null;
alter table public.reviews alter column message drop not null;
