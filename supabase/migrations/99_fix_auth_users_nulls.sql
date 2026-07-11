-- ============================================================
-- FIX DEFINITIVO: Valores NULL en columnas críticas de auth.users
-- ============================================================
-- La inserción manual en auth.users dejó valores NULL en columnas
-- críticas (como raw_app_meta_data o instance_id), lo que hace que 
-- GoTrue colapse al mapearlas.

-- 1. Arreglar raw_app_meta_data (GoTrue espera que sea un JSON válido, no NULL)
UPDATE auth.users
SET raw_app_meta_data = '{"provider":"email","providers":["email"]}'::jsonb
WHERE raw_app_meta_data IS NULL;

-- 2. Arreglar instance_id (si existe la columna y es NULL)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='auth' AND table_name='users' AND column_name='instance_id') THEN
    EXECUTE 'UPDATE auth.users SET instance_id = ''00000000-0000-0000-0000-000000000000''::uuid WHERE instance_id IS NULL';
  END IF;
END $$;

-- 3. Arreglar is_super_admin (si es NULL)
UPDATE auth.users
SET is_super_admin = false
WHERE is_super_admin IS NULL;

-- 4. Actualizar nuestra función para que inserte raw_app_meta_data correctamente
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

  -- INSERT con todas las columnas no-nulas necesarias para GoTrue
  INSERT INTO auth.users (
    id, email, encrypted_password, email_confirmed_at,
    confirmation_sent_at, raw_user_meta_data, raw_app_meta_data,
    created_at, updated_at, aud, role,
    confirmation_token, recovery_token, email_change_token_new, email_change_token_current,
    phone_change_token, reauthentication_token
  ) VALUES (
    v_user_id, p_email, crypt(v_temp_password, gen_salt('bf', 10)),
    NOW(), NOW(), jsonb_build_object('full_name', p_full_name, 'role', p_role),
    '{"provider":"email","providers":["email"]}'::jsonb,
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
