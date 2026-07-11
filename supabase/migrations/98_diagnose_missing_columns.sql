-- ============================================================
-- DIAGNÓSTICO FINAL: Encontrar columnas y tablas faltantes
-- ============================================================

CREATE OR REPLACE FUNCTION public.check_auth_schema()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_missing_columns JSONB;
  v_missing_tables JSONB;
BEGIN
  -- 1. Check columnas que podrían faltar en auth.users
  SELECT jsonb_agg(required_col) INTO v_missing_columns
  FROM (
    VALUES 
      ('is_sso_user'), 
      ('deleted_at'), 
      ('is_anonymous'), 
      ('phone_change_sent_at'),
      ('email_change_token_current'),
      ('email_change_token_new')
  ) AS t(required_col)
  WHERE NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'auth' 
      AND table_name = 'users' 
      AND column_name = required_col
  );

  -- 2. Check tablas que podrían faltar en el esquema auth (como MFA)
  SELECT jsonb_agg(required_table) INTO v_missing_tables
  FROM (
    VALUES 
      ('mfa_factors'), 
      ('mfa_challenges'), 
      ('mfa_amr_claims'),
      ('sso_providers'),
      ('sso_domains'),
      ('saml_providers'),
      ('saml_relay_states'),
      ('flow_state'),
      ('identities'),
      ('sessions'),
      ('refresh_tokens')
  ) AS t(required_table)
  WHERE NOT EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_schema = 'auth' 
      AND table_name = required_table
  );

  RETURN jsonb_build_object(
    'missing_users_columns', COALESCE(v_missing_columns, '[]'::jsonb),
    'missing_auth_tables', COALESCE(v_missing_tables, '[]'::jsonb)
  );
END;
$$;

-- Instrucción: Luego de crear esta función, corre esto:
-- SELECT public.check_auth_schema();
