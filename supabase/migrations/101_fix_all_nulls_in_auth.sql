-- ============================================================
-- FIX DEFINITIVO 2: Nulos en booleanos nuevos de auth.users
-- ============================================================

-- Si alguna de estas columnas booleanas requeridas por GoTrue está en NULL
-- (porque no se insertaron con DEFAULT false), el mapeo en Go colapsa.

DO $$
BEGIN
  -- 1. is_sso_user
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='auth' AND table_name='users' AND column_name='is_sso_user') THEN
    EXECUTE 'UPDATE auth.users SET is_sso_user = false WHERE is_sso_user IS NULL';
  END IF;

  -- 2. is_anonymous
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='auth' AND table_name='users' AND column_name='is_anonymous') THEN
    EXECUTE 'UPDATE auth.users SET is_anonymous = false WHERE is_anonymous IS NULL';
  END IF;

  -- 3. is_super_admin
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='auth' AND table_name='users' AND column_name='is_super_admin') THEN
    EXECUTE 'UPDATE auth.users SET is_super_admin = false WHERE is_super_admin IS NULL';
  END IF;

  -- 4. phone
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='auth' AND table_name='users' AND column_name='phone') THEN
    -- A veces el GoTrue antiguo esperaba phone como string vacío en lugar de nulo
    -- EXECUTE 'UPDATE auth.users SET phone = '''' WHERE phone IS NULL'; 
    -- (Omitido por seguridad, ya que GoTrue suele permitir phone NULL, pero lo dejamos como nota).
    NULL;
  END IF;
  
  -- 5. Asegurar que no haya nulos en encrypted_password
  UPDATE auth.users SET encrypted_password = '' WHERE encrypted_password IS NULL;
  
END $$;
