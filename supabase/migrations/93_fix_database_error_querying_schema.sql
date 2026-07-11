-- ============================================================
-- FIX COMPLETO: Database error querying schema
-- Ejecutar TODO este script en el SQL Editor de Supabase
-- ============================================================

-- ============================================================
-- PASO 1: Eliminar funciones y triggers ROTOS del directorio migrations/
-- Estas funciones referencian columnas que no existen en profiles
-- ============================================================

DROP TRIGGER IF EXISTS trg_calculate_buying_potential ON public.profiles CASCADE;
DROP TRIGGER IF EXISTS trg_buyer_analytics ON public.profiles CASCADE;
DROP FUNCTION IF EXISTS calculate_buying_potential() CASCADE;
DROP FUNCTION IF EXISTS update_buyer_score() CASCADE;
DROP FUNCTION IF EXISTS create_buyer_analytics() CASCADE;

-- ============================================================
-- PASO 2: Eliminar vistas ROTAS que referencian columnas inexistentes
-- ============================================================

DROP VIEW IF EXISTS potential_buyers CASCADE;
DROP VIEW IF EXISTS peru_buyers_summary CASCADE;

-- ============================================================
-- PASO 3: Agregar columnas faltantes si no existen
-- ============================================================

-- email (para el trigger handle_new_user)
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema='public' AND table_name='profiles' AND column_name='email'
  ) THEN
    ALTER TABLE public.profiles ADD COLUMN email TEXT;
  END IF;
END $$;

-- contact_email (para las vistas de buyers)
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema='public' AND table_name='profiles' AND column_name='contact_email'
  ) THEN
    ALTER TABLE public.profiles ADD COLUMN contact_email TEXT;
  END IF;
END $$;

-- Poblar email desde auth.users
UPDATE public.profiles p
SET email = au.email
FROM auth.users au
WHERE p.id = au.id AND p.email IS NULL;

-- ============================================================
-- PASO 4: Corregir la función handle_new_user
-- ============================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  v_role public.user_role;
  v_name TEXT;
  v_country TEXT;
  v_company TEXT;
BEGIN
  BEGIN
    v_role := COALESCE((NEW.raw_user_meta_data->>'role')::public.user_role, 'buyer'::public.user_role);
  EXCEPTION WHEN invalid_text_representation THEN
    v_role := 'buyer'::public.user_role;
  END;

  v_name := COALESCE(NULLIF(NEW.raw_user_meta_data->>'full_name', ''), NEW.email);
  v_country := COALESCE(NULLIF(NEW.raw_user_meta_data->>'country', ''), 'Peru');
  v_company := COALESCE(NEW.raw_user_meta_data->>'company_name', '');

  INSERT INTO public.profiles (id, full_name, role, company_name, country, email)
  VALUES (NEW.id, v_name, v_role, v_company, v_country, NEW.email);

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- ============================================================
-- PASO 5: Asegurar que el trigger esté correctamente creado
-- ============================================================

DROP TRIGGER IF EXISTS trg_on_auth_user_created ON auth.users;
CREATE TRIGGER trg_on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================
-- PASO 6: Corregir admin_create_user_profile
-- ============================================================

CREATE OR REPLACE FUNCTION admin_create_user_profile(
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
    confirmation_sent_at, raw_user_meta_data, created_at, updated_at, aud, role
  ) VALUES (
    v_user_id, p_email, crypt(v_temp_password, gen_salt('bf', 10)),
    NOW(), NOW(), jsonb_build_object('full_name', p_full_name, 'role', p_role),
    NOW(), NOW(), 'authenticated', 'authenticated'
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
-- PASO 7: Recargar schema cache de PostgREST
-- ============================================================

NOTIFY pgrst, 'reload schema';

-- ============================================================
-- PASO 8: VERIFICACIÓN
-- Verifica que no queden funciones rotas
-- ============================================================

-- Verificar que no existan funciones con user_type
SELECT proname, 'OK' AS status FROM pg_proc
WHERE pronamespace = 'public'::regnamespace
  AND prosrc NOT LIKE '%user_type%'
ORDER BY proname;

-- Verificar que handle_new_user esté correcto
SELECT prosrc FROM pg_proc WHERE proname = 'handle_new_user';
