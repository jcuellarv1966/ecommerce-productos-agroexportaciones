-- ============================================================
-- FIX: Database error querying schema (NULL tokens en auth.users)
-- ============================================================
-- Este error ocurre porque los usuarios fueron insertados manualmente
-- vía SQL y GoTrue (el servidor de Auth) espera que los tokens vacíos
-- sean cadenas vacías ('') y NO valores nulos (NULL).

-- 1. Actualizar los usuarios existentes que tienen tokens nulos
UPDATE auth.users
SET 
  confirmation_token = COALESCE(confirmation_token, ''),
  recovery_token = COALESCE(recovery_token, ''),
  email_change_token_new = COALESCE(email_change_token_new, ''),
  email_change_token_current = COALESCE(email_change_token_current, ''),
  phone_change_token = COALESCE(phone_change_token, ''),
  reauthentication_token = COALESCE(reauthentication_token, '')
WHERE 
  confirmation_token IS NULL OR
  recovery_token IS NULL OR
  email_change_token_new IS NULL OR
  email_change_token_current IS NULL OR
  phone_change_token IS NULL OR
  reauthentication_token IS NULL;

-- 2. Actualizar la función de administrador para crear perfiles correctamente
CREATE OR REPLACE FUNCTION public.admin_create_user_profile(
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
  IF NOT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  ) THEN
    RAISE EXCEPTION 'Only administrators can create user profiles';
  END IF;

  v_user_id := gen_random_uuid();
  v_temp_password := 'TEMP_' || encode(gen_random_bytes(9), 'hex');

  -- INSERT con los tokens explícitamente vacíos para evitar el bug de GoTrue
  INSERT INTO auth.users (
    id, email, encrypted_password, email_confirmed_at,
    confirmation_sent_at, raw_user_meta_data, created_at, updated_at, aud, role,
    confirmation_token, recovery_token, email_change_token_new, email_change_token_current,
    phone_change_token, reauthentication_token
  ) VALUES (
    v_user_id, p_email, crypt(v_temp_password, gen_salt('bf', 10)),
    NOW(), NOW(), jsonb_build_object('full_name', p_full_name, 'role', p_role),
    NOW(), NOW(), 'authenticated', 'authenticated',
    '', '', '', '', '', ''
  );

  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id,
    created_at, updated_at, last_sign_in_at
  ) VALUES (
    v_user_id, v_user_id,
    jsonb_build_object('sub', v_user_id, 'email', p_email),
    'email', p_email, NOW(), NOW(), NOW()
  );

  INSERT INTO public.profiles (
    id, full_name, email, company_name, phone, country,
    role, avatar_url, bio, is_verified
  ) VALUES (
    v_user_id, p_full_name, p_email, p_company_name, p_phone, p_country,
    p_role::user_role, p_avatar_url, p_bio, p_is_verified
  )
  ON CONFLICT (id) DO UPDATE SET
    full_name      = EXCLUDED.full_name,
    email          = EXCLUDED.email,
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
