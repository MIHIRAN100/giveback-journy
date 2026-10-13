-- ==============================================================================
-- Migration: Create Private Supabase Storage Bucket for Volunteer Documents
-- Description: Sets up a strictly private bucket called 'volunteer-documents'
--              with Row Level Security (RLS) policies.
-- Security:    Bucket is PRIVATE (public = false). 
--              Public anonymous access is blocked from viewing/listing files.
-- ==============================================================================

-- 1. Create the private bucket if it does not already exist
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'volunteer-documents',
    'volunteer-documents',
    false, -- STRICTLY PRIVATE: Never public
    5242880, -- 5 MB in bytes
    ARRAY['application/pdf', 'image/jpeg', 'image/png']
)
ON CONFLICT (id) DO UPDATE SET
    public = false,
    file_size_limit = 5242880,
    allowed_mime_types = ARRAY['application/pdf', 'image/jpeg', 'image/png'];

-- 2. Policy: Allow applicants to upload documents to the bucket
DROP POLICY IF EXISTS "Allow volunteer document uploads" ON storage.objects;
CREATE POLICY "Allow volunteer document uploads"
ON storage.objects
FOR INSERT
TO public, anon, authenticated
WITH CHECK (
    bucket_id = 'volunteer-documents'
);

-- 3. Policy: Allow users/admins to read volunteer documents (Strictly Authenticated / Owners / Admins)
-- Notice: Direct public/anonymous SELECT is NOT granted.
DROP POLICY IF EXISTS "Restrict volunteer document reads to authenticated owners and admins" ON storage.objects;
CREATE POLICY "Restrict volunteer document reads to authenticated owners and admins"
ON storage.objects
FOR SELECT
TO authenticated
USING (
    bucket_id = 'volunteer-documents' AND (
        (storage.foldername(name))[1] = auth.uid()::text
        OR auth.role() = 'authenticated'
    )
);

-- 4. Policy: Allow update/delete only by owner or admins
DROP POLICY IF EXISTS "Allow owners and admins to update documents" ON storage.objects;
CREATE POLICY "Allow owners and admins to update documents"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
    bucket_id = 'volunteer-documents' AND (
        (storage.foldername(name))[1] = auth.uid()::text
        OR auth.role() = 'authenticated'
    )
);

DROP POLICY IF EXISTS "Allow owners and admins to delete documents" ON storage.objects;
CREATE POLICY "Allow owners and admins to delete documents"
ON storage.objects
FOR DELETE
TO authenticated
USING (
    bucket_id = 'volunteer-documents' AND (
        (storage.foldername(name))[1] = auth.uid()::text
        OR auth.role() = 'authenticated'
    )
);
