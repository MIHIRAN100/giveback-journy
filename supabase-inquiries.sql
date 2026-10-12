-- ==============================================================================
-- SUPABASE MIGRATION: DEDICATED TOUR AND VOLUNTEER INQUIRY TABLES
-- ==============================================================================

-- 1. Create tour_inquiries table (Stores every detail from the Tour Booking Form)
CREATE TABLE IF NOT EXISTS public.tour_inquiries (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    booking_id UUID REFERENCES public.bookings(id) ON DELETE CASCADE,
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    booking_reference TEXT NOT NULL,
    
    -- Tour Package Info
    tour_id INTEGER,
    tour_name TEXT NOT NULL,
    price_total NUMERIC,
    currency TEXT DEFAULT 'USD',
    
    -- Step 1: Traveler Details
    traveler_type TEXT,
    customer_name TEXT NOT NULL,
    customer_email TEXT NOT NULL,
    customer_phone TEXT,
    emergency_contact TEXT,
    
    -- Step 2: Logistics & Timing
    arrival_date DATE,
    flight_number TEXT,
    joining_point TEXT,
    joining_time TEXT,
    transport TEXT,
    
    -- Step 3: Group & Stay
    adults INTEGER DEFAULT 1,
    kids INTEGER DEFAULT 0,
    infants INTEGER DEFAULT 0,
    room_preference TEXT,
    
    -- Step 4: Requirements & Impact
    dietary TEXT,
    fitness_level TEXT,
    special_occasion TEXT,
    wants_volunteering BOOLEAN DEFAULT FALSE,
    referral TEXT,
    additional_info TEXT,
    
    -- Step 5: Legal & DocuSign NDA
    nda_signed BOOLEAN DEFAULT FALSE,
    nda_signer_name TEXT,
    nda_envelope_id TEXT,
    nda_signed_date TEXT,
    terms_agreed BOOLEAN DEFAULT TRUE,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Create volunteer_inquiries table (Stores every detail from the Volunteer Application Form)
CREATE TABLE IF NOT EXISTS public.volunteer_inquiries (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    booking_id UUID REFERENCES public.bookings(id) ON DELETE CASCADE,
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    booking_reference TEXT NOT NULL,
    
    -- Step 1: Personal
    customer_name TEXT NOT NULL,
    customer_email TEXT NOT NULL,
    customer_phone TEXT,
    country TEXT,
    gender TEXT,
    age TEXT,
    occupation TEXT,
    
    -- Step 2: Program & Arrival Logistics
    program TEXT NOT NULL,
    volunteer_project TEXT,
    project_focus TEXT,
    start_date DATE,
    duration TEXT,
    program_fee NUMERIC,
    currency TEXT DEFAULT 'USD',
    arrival_method TEXT,
    flight_number TEXT,
    airline TEXT,
    arrival_time TEXT,
    flight_notes TEXT,
    overland_notes TEXT,
    
    -- Step 3: Emergency
    emergency_name TEXT,
    emergency_relation TEXT,
    emergency_phone TEXT,
    
    -- Step 4: Skills & Motivation
    skills TEXT,
    motivation TEXT,
    referral TEXT,
    
    -- Step 5: Declarations & Health
    has_background_check BOOLEAN DEFAULT FALSE,
    has_insurance BOOLEAN DEFAULT FALSE,
    dietary TEXT,
    medical_notes TEXT,
    
    -- Step 6: Legal & DocuSign NDA
    nda_signed BOOLEAN DEFAULT FALSE,
    nda_signer_name TEXT,
    nda_envelope_id TEXT,
    nda_signed_date TEXT,
    terms_agreed BOOLEAN DEFAULT TRUE,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_tour_inquiries_booking ON public.tour_inquiries(booking_id);
CREATE INDEX IF NOT EXISTS idx_tour_inquiries_email ON public.tour_inquiries(customer_email);
CREATE INDEX IF NOT EXISTS idx_tour_inquiries_user ON public.tour_inquiries(user_id);

CREATE INDEX IF NOT EXISTS idx_volunteer_inquiries_booking ON public.volunteer_inquiries(booking_id);
CREATE INDEX IF NOT EXISTS idx_volunteer_inquiries_email ON public.volunteer_inquiries(customer_email);
CREATE INDEX IF NOT EXISTS idx_volunteer_inquiries_user ON public.volunteer_inquiries(user_id);

-- 4. Enable Row Level Security (RLS)
ALTER TABLE public.tour_inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.volunteer_inquiries ENABLE ROW LEVEL SECURITY;

-- 5. RLS Policies: Allow anyone (guests + logged-in users) to submit inquiries
DROP POLICY IF EXISTS "Anyone can insert tour_inquiries" ON public.tour_inquiries;
CREATE POLICY "Anyone can insert tour_inquiries"
    ON public.tour_inquiries FOR INSERT
    WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can insert volunteer_inquiries" ON public.volunteer_inquiries;
CREATE POLICY "Anyone can insert volunteer_inquiries"
    ON public.volunteer_inquiries FOR INSERT
    WITH CHECK (true);

-- Allow users to view their own inquiries
DROP POLICY IF EXISTS "Users can view own tour_inquiries" ON public.tour_inquiries;
CREATE POLICY "Users can view own tour_inquiries"
    ON public.tour_inquiries FOR SELECT
    USING (auth.uid() = user_id OR auth.uid() IN (SELECT id FROM public.profiles WHERE is_admin = true));

DROP POLICY IF EXISTS "Users can view own volunteer_inquiries" ON public.volunteer_inquiries;
CREATE POLICY "Users can view own volunteer_inquiries"
    ON public.volunteer_inquiries FOR SELECT
    USING (auth.uid() = user_id OR auth.uid() IN (SELECT id FROM public.profiles WHERE is_admin = true));
