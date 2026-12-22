-- ==============================================================================
-- Grant Admin Privileges to dhammikedissanayake@gmail.com in Supabase
-- Run this in the Supabase SQL Editor (Dashboard -> SQL Editor)
-- ==============================================================================

-- 1. Ensure the is_admin column exists on public.profiles
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_admin boolean DEFAULT false;

-- 2. Update existing profile for this email to be admin
UPDATE public.profiles
SET is_admin = true
WHERE lower(trim(email)) = 'dhammikedissanayake@gmail.com';

-- 3. Also update profile by user ID if already in auth.users
UPDATE public.profiles
SET is_admin = true
WHERE id IN (
    SELECT id FROM auth.users WHERE lower(trim(email)) = 'dhammikedissanayake@gmail.com'
);

-- 4. Update the handle_new_user trigger so if this user ever registers/re-registers,
-- they automatically receive is_admin = true
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, is_admin)
  VALUES (
    new.id,
    new.raw_user_meta_data->>'full_name',
    new.email,
    CASE 
      WHEN lower(trim(new.email)) = 'dhammikedissanayake@gmail.com' THEN true 
      ELSE false 
    END
  )
  ON CONFLICT (id) DO UPDATE
  SET 
    email = EXCLUDED.email,
    is_admin = CASE 
      WHEN lower(trim(EXCLUDED.email)) = 'dhammikedissanayake@gmail.com' THEN true 
      ELSE public.profiles.is_admin 
    END;
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
