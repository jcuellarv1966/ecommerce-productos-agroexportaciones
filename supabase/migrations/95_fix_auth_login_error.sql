-- ============================================================
-- FIX: Database error querying schema during Login
-- Ejecutar este script en el SQL Editor de Supabase
-- ============================================================

-- 1. Eliminar el trigger actual para asegurar que no se ejecute en UPDATE
DROP TRIGGER IF EXISTS trg_on_auth_user_created ON auth.users;
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- 2. Asegurarse de que el trigger handle_new_user SOLAMENTE se ejecute en INSERT
CREATE TRIGGER trg_on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 3. Por si acaso, actualizar la función para usar ON CONFLICT y evitar errores de duplicidad
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  v_role public.user_role;
  v_name TEXT;
  v_country TEXT;
  v_company TEXT;
BEGIN
  -- Extraer el rol de forma segura
  BEGIN
    v_role := COALESCE((NEW.raw_user_meta_data->>'role')::public.user_role, 'buyer'::public.user_role);
  EXCEPTION WHEN invalid_text_representation THEN
    v_role := 'buyer'::public.user_role;
  END;

  -- Extraer nombre, país y empresa
  v_name := COALESCE(NULLIF(NEW.raw_user_meta_data->>'full_name', ''), NEW.email);
  v_country := COALESCE(NULLIF(NEW.raw_user_meta_data->>'country', ''), 'Peru');
  v_company := COALESCE(NEW.raw_user_meta_data->>'company_name', '');

  -- Insertar o actualizar el perfil
  INSERT INTO public.profiles (
    id, full_name, role, company_name, country, email
  ) VALUES (
    NEW.id, v_name, v_role, v_company, v_country, NEW.email
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- 4. Opcional: limpiar triggers viejos en profiles que puedan estar causando conflictos en logins si hay cascadas
DROP TRIGGER IF EXISTS trg_calculate_buying_potential ON public.profiles CASCADE;
DROP TRIGGER IF EXISTS trg_buyer_analytics ON public.profiles CASCADE;
