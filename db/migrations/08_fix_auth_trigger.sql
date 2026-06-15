-- ============================================================
-- SCRIPT DE CORRECCIÓN: Trigger de registro de usuarios
-- ============================================================

-- El error "Database error saving new user" ocurre frecuentemente porque
-- el tipo ENUM "user_role" no se encuentra en el search_path por defecto 
-- cuando Supabase Auth ejecuta el trigger, o porque el casteo falla.

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  v_role public.user_role;
  v_name TEXT;
BEGIN
  -- 1. Extraer el rol de forma segura, con manejo de excepciones por si envían un rol inválido
  BEGIN
    -- Forzamos la ruta public.user_role para evitar errores de search_path
    v_role := COALESCE((NEW.raw_user_meta_data->>'role')::public.user_role, 'buyer'::public.user_role);
  EXCEPTION WHEN invalid_text_representation THEN
    v_role := 'buyer'::public.user_role;
  END;

  -- 2. Extraer el nombre, cayendo al email si está vacío
  v_name := COALESCE(NULLIF(NEW.raw_user_meta_data->>'full_name', ''), NEW.email);

  -- 3. Insertar el perfil
  INSERT INTO public.profiles (id, full_name, role)
  VALUES (NEW.id, v_name, v_role);

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Asegurar que el trigger sigue asociado a la tabla (opcional si no se borró, pero es buena práctica en un script de fix)
DROP TRIGGER IF EXISTS trg_on_auth_user_created ON auth.users;
CREATE TRIGGER trg_on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
