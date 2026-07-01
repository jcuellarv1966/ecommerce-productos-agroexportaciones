-- ============================================================
-- MIGRATION: Fix handle_new_user trigger to populate mandatory fields
-- ============================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  v_role public.user_role;
  v_name TEXT;
  v_country TEXT;
  v_company TEXT;
BEGIN
  -- 1. Extraer el rol de forma segura
  BEGIN
    v_role := COALESCE((NEW.raw_user_meta_data->>'role')::public.user_role, 'buyer'::public.user_role);
  EXCEPTION WHEN invalid_text_representation THEN
    v_role := 'buyer'::public.user_role;
  END;

  -- 2. Extraer el nombre, cayendo al email si está vacío
  v_name := COALESCE(NULLIF(NEW.raw_user_meta_data->>'full_name', ''), NEW.email);

  -- 3. Extraer país y empresa desde la metadata del registro (signup)
  v_country := COALESCE(NULLIF(NEW.raw_user_meta_data->>'country', ''), 'Peru');
  v_company := COALESCE(NEW.raw_user_meta_data->>'company_name', '');

  -- 4. Insertar el perfil con los campos NOT NULL requeridos por la base de datos
  INSERT INTO public.profiles (
    id, 
    full_name, 
    role, 
    company_name, 
    country, 
    user_type,
    email
  ) VALUES (
    NEW.id, 
    v_name, 
    v_role,
    v_company,
    v_country,
    CASE 
      WHEN v_role = 'admin' THEN 'seller'
      WHEN v_role = 'producer' THEN 'seller'
      ELSE 'buyer'
    END,
    NEW.email
  );

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;
