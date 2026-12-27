-- ============================================================================
-- VibeRoom Migration 0004: Storage Bucket & Policies for Immutable Snapshots
-- ============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'snapshots',
  'snapshots',
  FALSE,
  5242880, -- 5 MiB hard ceiling
  ARRAY['image/png', 'image/jpeg', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Only service_role / Edge Worker uploads after magic-byte check + EXIF strip
-- Viewers access via short-lived or CDN-cached signed URLs
DROP POLICY IF EXISTS "Snapshots signed or host read" ON storage.objects;
CREATE POLICY "Snapshots signed or host read"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'snapshots'
    AND (
      auth.role() = 'service_role'
      OR EXISTS (
        SELECT 1 FROM public.snapshots sn
        WHERE sn.storage_key = name
          AND sn.deleted_at IS NULL
          AND public.can_view_session(sn.session_id)
      )
    )
  );
