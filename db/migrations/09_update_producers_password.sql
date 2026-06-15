-- ============================================================
-- Actualizar contraseñas de todos los productores
-- Cambiar la contraseña a "12345678" para todos los usuarios con rol de productor
-- ============================================================

-- Actualizar contraseñas en auth.users para todos los productores
-- Nota: En Supabase, las contraseñas se almacenan en la columna encrypted_password
UPDATE auth.users
SET encrypted_password = crypt('12345678', gen_salt('bf'))
WHERE id IN (
  SELECT p.id FROM public.profiles p
  WHERE p.role = 'producer'
);

-- Verificar los cambios realizados
SELECT 
  u.id,
  u.email,
  p.role,
  p.full_name,
  p.company_name
FROM auth.users u
JOIN public.profiles p ON u.id = p.id
WHERE p.role = 'producer'
ORDER BY p.full_name;

-- Mostrar resumen
SELECT 
  COUNT(*) as productores_actualizados,
  'Contraseña actualizada a: 12345678' as nota
FROM auth.users u
JOIN public.profiles p ON u.id = p.id
WHERE p.role = 'producer';