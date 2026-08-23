-- Triple C Car Sales — reviews.author_name / reviews.body were still missing
-- after 20260823000300.
--
-- Root cause: that migration's `create table if not exists public.reviews`
-- was a no-op (the table already existed from some earlier, unrelated
-- creation), so author_name/body — only defined inside that CREATE TABLE
-- block — never got added. The `alter table add column if not exists`
-- calls for rating/is_published/sort_order worked correctly, which is why
-- only these two were still broken. Confirmed live: querying each expected
-- column individually against the anon role showed exactly these two
-- missing, everything else present.
--
-- Idempotent, as before: safe to run regardless of current column state, no
-- data loss for any existing rows.

alter table public.reviews add column if not exists author_name text;
alter table public.reviews add column if not exists body text;

-- Backfill only matters if stray rows exist from whatever created this
-- table originally; on an empty table these are no-ops.
update public.reviews set author_name = 'Unknown' where author_name is null;
update public.reviews set body = '' where body is null;

alter table public.reviews alter column author_name set not null;
alter table public.reviews alter column body set not null;
