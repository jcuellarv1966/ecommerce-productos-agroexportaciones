-- ============================================================
-- MIGRATION: Admin function to create auth user + profile
-- Execute this in Supabase Dashboard > SQL Editor
-- ============================================================

-- Ensure pgcrypto extension is available (provides crypt/gen_salt)
CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

-- Drop existing function if any (ignoring parameter changes)
DROP FUNCTION IF EXISTS admin_create_user_profile;

-- Create the admin function
CREATE FUNCTION admin_create_user_profile(
  p_email TEXT,
  p_full_name TEXT,
  p_company_name TEXT DEFAULT '',
  p_phone TEXT DEFAULT '',
  p_country TEXT DEFAULT '',
  p_role TEXT DEFAULT 'producer',
  p_avatar_url TEXT DEFAULT '',
  p_bio TEXT DEFAULT '',
  p_is_verified BOOLEAN DEFAULT false
)
RETURNS UUID
SECURITY DEFINER
SET search_path = public, extensions
LANGUAGE plpgsql
AS $$
DECLARE
  v_user_id UUID;
  v_temp_password TEXT;
BEGIN
  -- Verify the caller is an admin
  IF NOT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  ) THEN
    RAISE EXCEPTION 'Only administrators can create user profiles';
  END IF;

  -- Generate IDs
  v_user_id := gen_random_uuid();
  v_temp_password := 'TEMP_' || encode(gen_random_bytes(9), 'hex');

  -- Create user in auth.users
  INSERT INTO auth.users (
    id,
    email,
    encrypted_password,
    email_confirmed_at,
    confirmation_sent_at,
    raw_user_meta_data,
    created_at,
    updated_at,
    aud,
    role
  ) VALUES (
    v_user_id,
    p_email,
    crypt(v_temp_password, gen_salt('bf', 10)),
    NOW(),
    NOW(),
    jsonb_build_object('full_name', p_full_name, 'role', p_role),
    NOW(),
    NOW(),
    'authenticated',
    'authenticated'
  );

  -- Create identity record (required by Supabase auth)
  INSERT INTO auth.identities (
    id,
    user_id,
    identity_data,
    provider,
    provider_id,
    created_at,
    updated_at,
    last_sign_in_at
  ) VALUES (
    v_user_id,
    v_user_id,
    jsonb_build_object('sub', v_user_id, 'email', p_email),
    'email',
    p_email,
    NOW(),
    NOW(),
    NOW()
  );

  -- Create/update profile
  INSERT INTO public.profiles (
    id, full_name, company_name, phone, country,
    role, avatar_url, bio, is_verified
  ) VALUES (
    v_user_id, p_full_name, p_company_name, p_phone, p_country,
    p_role::user_role, p_avatar_url, p_bio, p_is_verified
  )
  ON CONFLICT (id) DO UPDATE SET
    full_name      = EXCLUDED.full_name,
    company_name   = EXCLUDED.company_name,
    phone          = EXCLUDED.phone,
    country        = EXCLUDED.country,
    role           = EXCLUDED.role,
    avatar_url     = EXCLUDED.avatar_url,
    bio            = EXCLUDED.bio,
    is_verified    = EXCLUDED.is_verified;

  RETURN v_user_id;
END;
$$;
