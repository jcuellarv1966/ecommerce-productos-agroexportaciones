-- ============================================================
-- DIAGNÓSTICO FINALÍSIMO 2: auth.identities y raw_user_meta_data
-- ============================================================

-- 1. Arreglar raw_user_meta_data nulo (GoTrue puede fallar si es nulo)
UPDATE auth.users
SET raw_user_meta_data = '{}'::jsonb
WHERE raw_user_meta_data IS NULL;

-- 2. Función para volcar la identidad del usuario y ver si le falta alguna columna (ej. email)
CREATE OR REPLACE FUNCTION public.dump_auth_identities(p_email TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_user_id UUID;
  v_identity JSONB;
BEGIN
  SELECT id INTO v_user_id FROM auth.users WHERE email = p_email LIMIT 1;
  
  -- Si falta una columna nueva en identidades (como el campo `email` añadido en 2024)
  -- y está en NULL, GoTrue colapsa en el mapeo de la identidad.
  SELECT to_jsonb(i.*) INTO v_identity
  FROM auth.identities i
  WHERE user_id = v_user_id LIMIT 1;

  RETURN jsonb_build_object(
    'identity_row', COALESCE(v_identity, 'null'::jsonb)
  );
END;
$$;
