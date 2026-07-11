-- ============================================================
-- DIAGNÓSTICO AVANZADO: Encontrar el error exacto en la base de datos
-- Ejecuta esto en el SQL Editor de Supabase
-- ============================================================

CREATE OR REPLACE FUNCTION public.diagnose_login_error_v2(p_email TEXT)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_user_id UUID;
  v_session_id UUID;
  v_error_message TEXT;
  v_error_detail TEXT;
  v_error_hint TEXT;
BEGIN
  -- 1. Encontrar el usuario
  SELECT id INTO v_user_id FROM auth.users WHERE email = p_email LIMIT 1;
  IF v_user_id IS NULL THEN RETURN 'Usuario no encontrado'; END IF;

  v_session_id := gen_random_uuid();

  -- 2. Probar insertar sesión
  BEGIN
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, factor_id, aal, not_after)
    VALUES (v_session_id, v_user_id, NOW(), NOW(), NULL, 'aal1', NOW() + INTERVAL '1 day');
  EXCEPTION WHEN OTHERS THEN
    GET STACKED DIAGNOSTICS v_error_message = MESSAGE_TEXT;
    RETURN 'ERROR EN auth.sessions: ' || v_error_message;
  END;

  -- 3. Probar insertar refresh token
  BEGIN
    INSERT INTO auth.refresh_tokens (instance_id, id, token, user_id, revoked, created_at, updated_at, parent, session_id)
    VALUES ('00000000-0000-0000-0000-000000000000', nextval('auth.refresh_tokens_id_seq'), 'test_token', v_user_id, false, NOW(), NOW(), NULL, v_session_id);
  EXCEPTION WHEN OTHERS THEN
    GET STACKED DIAGNOSTICS v_error_message = MESSAGE_TEXT;
    RETURN 'ERROR EN auth.refresh_tokens: ' || v_error_message;
  END;

  -- 4. Probar insertar audit log
  BEGIN
    INSERT INTO auth.audit_log_entries (instance_id, id, payload, created_at, ip_address)
    VALUES ('00000000-0000-0000-0000-000000000000', gen_random_uuid(), '{"action":"login"}', NOW(), '127.0.0.1');
  EXCEPTION WHEN OTHERS THEN
    GET STACKED DIAGNOSTICS v_error_message = MESSAGE_TEXT;
    RETURN 'ERROR EN auth.audit_log_entries: ' || v_error_message;
  END;

  -- Limpiar la prueba
  DELETE FROM auth.sessions WHERE id = v_session_id;

  RETURN 'TODO OK: Todas las inserciones (sessions, refresh_tokens, audit_log) pasaron con éxito.';
END;
$$;
