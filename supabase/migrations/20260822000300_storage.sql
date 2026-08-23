-- Triple C Car Sales — vehicle photo storage
--
-- A public bucket: listing photos are served straight from the CDN, so pages
-- don't pay for a signed URL round trip per image. Only staff can write.
--
-- The size and MIME limits are enforced by Storage itself, so a forged
-- multipart request cannot get past them even if the client-side check is
-- bypassed. The upload route should still validate, to fail fast with a
-- readable error.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'vehicle-photos',
  'vehicle-photos',
  true,
  10485760, -- 10 MB; phone photos of a forecourt car land well under this
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "Anyone can view vehicle photos"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'vehicle-photos');

create policy "Admins can upload vehicle photos"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'vehicle-photos' and public.is_admin());

create policy "Admins can replace vehicle photos"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'vehicle-photos' and public.is_admin())
  with check (bucket_id = 'vehicle-photos' and public.is_admin());

create policy "Admins can delete vehicle photos"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'vehicle-photos' and public.is_admin());
