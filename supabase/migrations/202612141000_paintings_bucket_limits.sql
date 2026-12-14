-- Bucket "paintings": limits for direct browser uploads through signed upload URLs.
-- The admin uploads photos and series covers straight to Storage; these limits are the
-- server-side backstop for the checks in lib/utils/imageUpload.ts (20 MB, JPG/PNG/WebP).
-- Existing objects are not touched. Safe to run more than once.
-- Note: the project-wide upload limit (Dashboard > Storage > Settings) must be at least 20 MB.

update storage.buckets
set file_size_limit = 20971520,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp']
where id = 'paintings';
