-- ============================================================
-- DIAGNÓSTICO FINAL: Usuarios duplicados o identidades rotas
-- ============================================================

CREATE OR REPLACE FUNCTION public.check_auth_issues(p_email TEXT)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_count INT;
  v_id UUID;
  v_identities_count INT;
BEGIN
  -- 1. Verificar si hay correos duplicados en auth.users
  SELECT COUNT(*) INTO v_count FROM auth.users WHERE email = p_email;
  
  IF v_count > 1 THEN
    RETURN 'ERROR FATAL: Tienes ' || v_count || ' usuarios con el mismo correo (' || p_email || ') en auth.users. GoTrue colapsa porque espera solo 1.';
  END IF;

  IF v_count = 0 THEN
    RETURN 'El usuario no existe en auth.users.';
  END IF;

  -- 2. Verificar identidades
  SELECT id INTO v_id FROM auth.users WHERE email = p_email LIMIT 1;
  SELECT COUNT(*) INTO v_identities_count FROM auth.identities WHERE user_id = v_id;

  IF v_identities_count = 0 THEN
    RETURN 'ERROR FATAL: El usuario existe pero NO TIENE identidad en auth.identities. GoTrue falla al intentar vincularlo.';
  END IF;

  -- 3. Verificar si el hash de la contraseña está nulo
  IF EXISTS (SELECT 1 FROM auth.users WHERE id = v_id AND encrypted_password IS NULL) THEN
    RETURN 'ERROR FATAL: El usuario no tiene contraseña (encrypted_password es NULL).';
  END IF;

  RETURN 'El usuario ' || p_email || ' existe y no está duplicado. Su identidad está presente. El problema de esquema DEBE ser una columna faltante en auth.mfa_factors o una incompatibilidad de GoTrue.';
END;
$$;
