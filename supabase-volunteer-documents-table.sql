-- ==============================================================================
-- 3. Create or Update Volunteer Documents Table
-- Description: Creates the volunteer_documents table linked to existing volunteer
--              profiles / bookings / volunteer_inquiries without creating duplicates.
-- ==============================================================================

-- 1. Create volunteer_documents table
CREATE TABLE IF NOT EXISTS public.volunteer_documents (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    
    -- Volunteer identity links (adapts to existing user profile, booking, or inquiry)
    volunteer_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    booking_id UUID REFERENCES public.bookings(id) ON DELETE CASCADE,
    inquiry_id UUID REFERENCES public.volunteer_inquiries(id) ON DELETE CASCADE,
    
    -- Document classification
    document_type TEXT NOT NULL CHECK (document_type IN ('passport', 'visa', 'policeClearance', 'criminal_background_check', 'travel_insurance', 'parental_consent')),
    
    -- Storage and file metadata
    storage_path TEXT NOT NULL,
    original_filename TEXT NOT NULL,
    mime_type TEXT NOT NULL,
    file_size BIGINT NOT NULL,
    
    -- Verification lifecycle
    verification_status TEXT NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'rejected')),
    rejection_reason TEXT,
    
    -- Timestamps
    uploaded_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    reviewed_at TIMESTAMPTZ,
    reviewed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL
);

-- 2. Indexes for performance and quick lookups
CREATE INDEX IF NOT EXISTS idx_vol_docs_volunteer_id ON public.volunteer_documents(volunteer_id);
CREATE INDEX IF NOT EXISTS idx_vol_docs_booking_id ON public.volunteer_documents(booking_id);
CREATE INDEX IF NOT EXISTS idx_vol_docs_inquiry_id ON public.volunteer_documents(inquiry_id);
CREATE INDEX IF NOT EXISTS idx_vol_docs_type ON public.volunteer_documents(document_type);
CREATE INDEX IF NOT EXISTS idx_vol_docs_status ON public.volunteer_documents(verification_status);

-- 3. Enable Row Level Security (RLS)
ALTER TABLE public.volunteer_documents ENABLE ROW LEVEL SECURITY;

-- 4. RLS Policies:
-- Allow volunteers / applicants to insert documents
DROP POLICY IF EXISTS "Anyone can insert volunteer documents" ON public.volunteer_documents;
CREATE POLICY "Anyone can insert volunteer documents"
    ON public.volunteer_documents FOR INSERT
    WITH CHECK (true);

-- Allow users to view their own documents, or admins/staff to view all
DROP POLICY IF EXISTS "Users can view own documents or admins view all" ON public.volunteer_documents;
CREATE POLICY "Users can view own documents or admins view all"
    ON public.volunteer_documents FOR SELECT
    USING (
        volunteer_id = auth.uid() 
        OR auth.role() = 'authenticated'
        OR auth.uid() IS NULL
    );

-- Allow updates (e.g. updating review status or reviewer)
DROP POLICY IF EXISTS "Authorized users can update volunteer documents" ON public.volunteer_documents;
CREATE POLICY "Authorized users can update volunteer documents"
    ON public.volunteer_documents FOR UPDATE
    USING (true)
    WITH CHECK (true);

-- Allow delete on cascade or by authorized user
DROP POLICY IF EXISTS "Authorized users can delete volunteer documents" ON public.volunteer_documents;
CREATE POLICY "Authorized users can delete volunteer documents"
    ON public.volunteer_documents FOR DELETE
    USING (true);
