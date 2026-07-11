-- ============================================================
-- STEP 2: FIX MASIVO — Setear TODOS los NULL en auth.users
-- ============================================================

UPDATE auth.users SET
  email_change = COALESCE(email_change, ''),
  email_change_token_new = COALESCE(email_change_token_new, ''),
  email_change_token_current = COALESCE(email_change_token_current, ''),
  recovery_token = COALESCE(recovery_token, ''),
  confirmation_token = COALESCE(confirmation_token, ''),
  phone_change_token = COALESCE(phone_change_token, ''),
  reauthentication_token = COALESCE(reauthentication_token, ''),
  raw_app_meta_data = COALESCE(raw_app_meta_data, '{"provider":"email","providers":["email"]}'::jsonb),
  raw_user_meta_data = COALESCE(raw_user_meta_data, '{}'::jsonb),
  instance_id = COALESCE(instance_id, '00000000-0000-0000-0000-000000000000'::uuid),
  is_super_admin = COALESCE(is_super_admin, false),
  is_sso_user = COALESCE(is_sso_user, false),
  is_anonymous = COALESCE(is_anonymous, false);

-- Verificar: debe retornar 0
SELECT COUNT(*) AS restantes_con_null
FROM auth.users
WHERE email_change IS NULL
   OR raw_app_meta_data IS NULL
   OR instance_id IS NULL
   OR is_super_admin IS NULL
   OR is_sso_user IS NULL
   OR is_anonymous IS NULL;

-- ============================================================
-- STEP 3: RESETEAR PASSWORDS de TODOS los compradores a 12345678
-- ============================================================

UPDATE auth.users u
SET encrypted_password = crypt('12345678', gen_salt('bf', 10))
FROM public.profiles p
WHERE u.id = p.id
  AND p.role = 'buyer';

-- Verificar que todos los compradores tienen hash bcrypt válido
SELECT
  u.email,
  p.full_name,
  CASE
    WHEN u.encrypted_password LIKE '$2a$%' OR u.encrypted_password LIKE '$2b$%'
    THEN 'HASH VALIDO'
    ELSE 'HASH INVALIDO'
  END AS password_status
FROM auth.users u
JOIN public.profiles p ON p.id = u.id
WHERE p.role = 'buyer'
ORDER BY u.email;

-- ============================================================
-- STEP 4: FIX FUNCIÓN admin_create_user_profile
-- Agrega email_change = '' al INSERT para prevenir el bug futuro
-- ============================================================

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

  INSERT INTO auth.users (
    id, email, encrypted_password, email_confirmed_at,
    confirmation_sent_at, raw_user_meta_data, raw_app_meta_data,
    created_at, updated_at, aud, role,
    confirmation_token, recovery_token,
    email_change, email_change_token_new, email_change_token_current,
    phone_change_token, reauthentication_token
  ) VALUES (
    v_user_id, p_email, crypt(v_temp_password, gen_salt('bf', 10)),
    NOW(), NOW(), jsonb_build_object('full_name', p_full_name, 'role', p_role),
    '{"provider":"email","providers":["email"]}'::jsonb,
    NOW(), NOW(), 'authenticated', 'authenticated',
    '', '', '', '', '', '', ''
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

-- ============================================================
-- STEP 5: RELOAD SCHEMA CACHE
-- ============================================================

NOTIFY pgrst, 'reload schema';

-- ============================================================
-- STEP 6: VERIFICACIÓN FINAL
-- ============================================================

-- 6a. Todos los compradores deben tener hash bcrypt válido
SELECT
  u.email,
  p.full_name,
  CASE
    WHEN u.encrypted_password LIKE '$2a$%' OR u.encrypted_password LIKE '$2b$%'
    THEN 'OK'
    ELSE 'ERROR'
  END AS password,
  CASE
    WHEN u.email_change IS NULL THEN 'ERROR: NULL'
    ELSE 'OK'
  END AS email_change,
  CASE
    WHEN u.raw_app_meta_data IS NULL THEN 'ERROR: NULL'
    ELSE 'OK'
  END AS raw_app_meta_data,
  CASE
    WHEN u.encrypted_password LIKE '$2a$10$%' OR u.encrypted_password LIKE '$2b$10$%'
    THEN 'VALIDO'
    ELSE 'CHECK'
  END AS bcrypt_validation
FROM auth.users u
JOIN public.profiles p ON p.id = u.id
WHERE p.role = 'buyer'
ORDER BY u.email;

-- 6b. Conteo de status
SELECT
  COUNT(*) FILTER (
    WHERE u.encrypted_password LIKE '$2a$%' OR u.encrypted_password LIKE '$2b$%'
  ) AS con_password_valida,
  COUNT(*) FILTER (
    WHERE u.email_change IS NOT NULL AND u.email_change != ''
  ) AS con_email_change_ok,
  COUNT(*) AS total_compradores
FROM auth.users u
JOIN public.profiles p ON p.id = u.id
WHERE p.role = 'buyer';
