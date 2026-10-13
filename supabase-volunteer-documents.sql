-- Migration: Add volunteer document columns to volunteer_inquiries
ALTER TABLE public.volunteer_inquiries 
    ADD COLUMN IF NOT EXISTS passport_file_name TEXT,
    ADD COLUMN IF NOT EXISTS passport_file_url TEXT,
    ADD COLUMN IF NOT EXISTS visa_file_name TEXT,
    ADD COLUMN IF NOT EXISTS visa_file_url TEXT,
    ADD COLUMN IF NOT EXISTS police_clearance_file_name TEXT,
    ADD COLUMN IF NOT EXISTS police_clearance_file_url TEXT,
    ADD COLUMN IF NOT EXISTS documents_verified BOOLEAN DEFAULT TRUE;
