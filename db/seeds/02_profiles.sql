-- ============================================================
-- Poblar tabla: profiles
-- Perfiles de usuarios (productores) - 8 registros
-- ============================================================

-- IMPORTANTE: Para evitar el error de llave foránea (foreign key), 
-- primero creamos los usuarios ficticios en la tabla auth.users de Supabase.
INSERT INTO auth.users (
  id, instance_id, aud, role, email, encrypted_password, 
  email_confirmed_at, created_at, updated_at
) VALUES
  ('6183b275-abf3-4221-8bc3-251705a31625', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'purifor@demo.com', 'invalid_password', NOW(), NOW(), NOW()),
  ('a2e27385-585f-40c6-902d-733bd3ff7ae0', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'casma@demo.com', 'invalid_password', NOW(), NOW(), NOW()),
  ('d896ac05-1fb2-403d-9e6b-8bd3b9bfc7eb', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'huaylas@demo.com', 'invalid_password', NOW(), NOW(), NOW()),
  ('3b69d71a-9463-4b3d-b630-42941eed9504', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'coffee@demo.com', 'invalid_password', NOW(), NOW(), NOW()),
  ('4812642b-851e-4a98-9c81-095a0fbc381c', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'sierra@demo.com', 'invalid_password', NOW(), NOW(), NOW()),
  ('4a936955-f085-4686-ad68-3b08b6f04027', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'frutos@demo.com', 'invalid_password', NOW(), NOW(), NOW()),
  ('50af6834-2777-42f9-a400-5722d763eb32', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'allmay@demo.com', 'invalid_password', NOW(), NOW(), NOW()),
  ('7ffbb07e-2bed-46dd-943c-586769b808e4', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'ediflor@demo.com', 'invalid_password', NOW(), NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profiles (id, role, full_name, email, company_name, country, phone, bio, is_verified) VALUES
  ('6183b275-abf3-4221-8bc3-251705a31625', 'producer', 'Gerencia Cooperativa PURIFOR', 'purifor@demo.com', 'Cooperativa Agraria PURIFOR', 'Perú', '+51 943 111 001', 'Cooperativa ancashina con 48 productores y 15 sectores del Valle Fortaleza. Proyecta exportar 350 toneladas de palta Hass en 2026 (+170% vs 2025). Alianza estratégica con Antamina, Talsa, Ayni y Cedepas Norte.', true),
  ('a2e27385-585f-40c6-902d-733bd3ff7ae0', 'producer', 'Gerencia Asociación Valle de Casma', 'casma@demo.com', 'Asociación Valle de Casma', 'Perú', '+51 943 111 002', 'Agrupa a productores del valle de Casma, principal zona agroexportadora de mango Kent de Áncash. Fijó precio mínimo de S/ 120/java para la campaña 2026.', true),
  ('d896ac05-1fb2-403d-9e6b-8bd3b9bfc7eb', 'producer', 'Gerencia Coop. Huaylas Premium', 'huaylas@demo.com', 'Coop. Huaylas Premium', 'Perú', '+51 943 111 003', 'Cooperativa especializada en berries finos del Callejón de Huaylas. 56 productores con certificaciones Global GAP, BRC y Orgánico.', true),
  ('3b69d71a-9463-4b3d-b630-42941eed9504', 'producer', 'Gerencia Ancash Coffee Growers', 'coffee@demo.com', 'Ancash Coffee Growers', 'Perú', '+51 943 111 004', 'Productores de café arábigo y cacao fino de aroma en la zona cafetalera de Conchucos a más de 1,800 msnm. Puntuación SCA 84-86. 124 socios.', true),
  ('4812642b-851e-4a98-9c81-095a0fbc381c', 'producer', 'Gerencia Sierra Exportadora Ancash', 'sierra@demo.com', 'Sierra Exportadora Ancash', 'Perú', '+51 943 111 005', 'Mayor productor de granos andinos de Ancash. 210 socios y 850 ha de quinua, kiwicha, cañihua y chía orgánica certificadas EU/USDA.', true),
  ('4a936955-f085-4686-ad68-3b08b6f04027', 'producer', 'Gerencia Frutos del Pacífico', 'frutos@demo.com', 'Frutos del Pacífico', 'Perú', '+51 943 111 006', 'Productores de mango Kent y palta Hass de Huarmey. En febrero 2026 concretaron su primera exportación de 19.6 t a Francia, España, Rusia y Países Bajos. 98 socios.', false),
  ('50af6834-2777-42f9-a400-5722d763eb32', 'producer', 'Gerencia Asociación Río Allmay', 'allmay@demo.com', 'Asociación Río Allmay', 'Perú', '+51 943 111 007', 'Pequeña organización de productores de palta Hass de Marco. En marzo 2026 realizó su primera venta directa de 5,034 kg a Añay Peruvian Fruits sin intermediarios. 38 socios.', false),
  ('7ffbb07e-2bed-46dd-943c-586769b808e4', 'producer', 'Gerencia Asociación Ediflor', 'ediflor@demo.com', 'Asociación Ediflor', 'Perú', '+51 943 111 008', 'Asociación de Agricultores Innovadores de Áncash con 13 productores y 12 ha de palta Hass. En 2026 realizó su primera exportación formal de 35 t a Países Bajos respaldada por SUNAT.', false)
ON CONFLICT (id) DO UPDATE SET
  role = EXCLUDED.role,
  full_name = EXCLUDED.full_name,
  email = EXCLUDED.email,
  company_name = EXCLUDED.company_name,
  country = EXCLUDED.country,
  phone = EXCLUDED.phone,
  bio = EXCLUDED.bio,
  is_verified = EXCLUDED.is_verified,
  updated_at = NOW();

-- Verificación
SELECT id, role, full_name, company_name, is_verified FROM public.profiles WHERE role = 'producer' ORDER BY company_name;