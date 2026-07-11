-- ============================================================
-- DIAGNÓSTICO FINALÍSIMO: Volcar la fila del usuario y versión
-- ============================================================

CREATE OR REPLACE FUNCTION public.dump_auth_user(p_email TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_user JSONB;
  v_version TEXT;
BEGIN
  -- 1. Obtener la fila completa como JSON para ver QUÉ falta
  SELECT to_jsonb(u.*) INTO v_user
  FROM auth.users u
  WHERE email = p_email LIMIT 1;

  -- 2. Obtener la versión de GoTrue
  SELECT version INTO v_version
  FROM auth.schema_migrations
  ORDER BY version DESC LIMIT 1;

  RETURN jsonb_build_object(
    'gotrue_schema_version', v_version,
    'user_row', COALESCE(v_user, 'null'::jsonb)
  );
END;
$$;
