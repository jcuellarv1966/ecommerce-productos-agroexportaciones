-- ============================================================
-- MIGRATION: Fix handle_new_user trigger
-- The previous version (fix_handle_new_user_trigger.sql) references
-- a column `user_type` that does NOT exist in the profiles table.
-- This causes a 500 "Database error querying schema" on login/signup.
--
-- Fixes:
--   1. Removes `user_type` (not a column in the profiles table)
--   2. Adds `email` column (requires migration 91 to run first)
-- ============================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  v_role public.user_role;
  v_name TEXT;
  v_country TEXT;
  v_company TEXT;
BEGIN
  -- 1. Extract role safely, falling back to 'buyer'
  BEGIN
    v_role := COALESCE((NEW.raw_user_meta_data->>'role')::public.user_role, 'buyer'::public.user_role);
  EXCEPTION WHEN invalid_text_representation THEN
    v_role := 'buyer'::public.user_role;
  END;

  -- 2. Extract name, falling back to email
  v_name := COALESCE(NULLIF(NEW.raw_user_meta_data->>'full_name', ''), NEW.email);

  -- 3. Extract country and company from signup metadata
  v_country := COALESCE(NULLIF(NEW.raw_user_meta_data->>'country', ''), 'Peru');
  v_company := COALESCE(NEW.raw_user_meta_data->>'company_name', '');

  -- 4. Insert profile with correct columns only
  INSERT INTO public.profiles (
    id,
    full_name,
    role,
    company_name,
    country,
    email
  ) VALUES (
    NEW.id,
    v_name,
    v_role,
    v_company,
    v_country,
    NEW.email
  );

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Force PostgREST to reload schema cache
NOTIFY pgrst, 'reload schema';
