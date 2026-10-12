-- ==============================================================================
-- FIX ROW LEVEL SECURITY (RLS) FOR BOOKINGS, TOUR INQUIRIES & VOLUNTEERS
-- Run this in Supabase SQL Editor
-- ==============================================================================

-- 1. FIX BOOKINGS TABLE POLICIES
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can insert bookings" ON public.bookings;
DROP POLICY IF EXISTS "Users can create own bookings" ON public.bookings;
DROP POLICY IF EXISTS "Enable insert for all users" ON public.bookings;

-- Allow public / guest / authenticated inserts
CREATE POLICY "Anyone can insert bookings"
    ON public.bookings FOR INSERT
    WITH CHECK (true);

-- Allow admins or anyone to view bookings in dashboard
DROP POLICY IF EXISTS "Anyone can view bookings" ON public.bookings;
DROP POLICY IF EXISTS "Users can view own bookings" ON public.bookings;
CREATE POLICY "Anyone can view bookings"
    ON public.bookings FOR SELECT
    USING (true);

-- Allow updates (e.g. changing status in admin dashboard)
DROP POLICY IF EXISTS "Anyone can update bookings" ON public.bookings;
CREATE POLICY "Anyone can update bookings"
    ON public.bookings FOR UPDATE
    USING (true)
    WITH CHECK (true);

-- Allow deletes (for cancelled bookings)
DROP POLICY IF EXISTS "Anyone can delete bookings" ON public.bookings;
CREATE POLICY "Anyone can delete bookings"
    ON public.bookings FOR DELETE
    USING (true);


-- 2. FIX TOUR INQUIRIES POLICIES
ALTER TABLE public.tour_inquiries ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can insert tour_inquiries" ON public.tour_inquiries;
CREATE POLICY "Anyone can insert tour_inquiries"
    ON public.tour_inquiries FOR INSERT
    WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can view tour_inquiries" ON public.tour_inquiries;
DROP POLICY IF EXISTS "Users can view own tour_inquiries" ON public.tour_inquiries;
CREATE POLICY "Anyone can view tour_inquiries"
    ON public.tour_inquiries FOR SELECT
    USING (true);


-- 3. FIX VOLUNTEER INQUIRIES POLICIES
ALTER TABLE public.volunteer_inquiries ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can insert volunteer_inquiries" ON public.volunteer_inquiries;
CREATE POLICY "Anyone can insert volunteer_inquiries"
    ON public.volunteer_inquiries FOR INSERT
    WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can view volunteer_inquiries" ON public.volunteer_inquiries;
DROP POLICY IF EXISTS "Users can view own volunteer_inquiries" ON public.volunteer_inquiries;
CREATE POLICY "Anyone can view volunteer_inquiries"
    ON public.volunteer_inquiries FOR SELECT
    USING (true);
