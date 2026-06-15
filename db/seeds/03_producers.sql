-- ============================================================
-- Poblar tabla: producers
-- Datos específicos de 8 productores agrícolas de Ancash
-- ============================================================

INSERT INTO public.producers (id, profile_id, farm_name, zone, address, hectares, founded_year, export_since, is_active) VALUES
  ('3f2f59cf-b965-4ca3-ba1c-edda276fd247', '6183b275-abf3-4221-8bc3-251705a31625', 'Fundos Valle Fortaleza', 'recuay', 'Valle Fortaleza, Bolognesi, Ancash, Perú', 220, 2014, 2019, true),
  ('abdff1ec-9d86-4747-bb6d-b7ff89062226', 'a2e27385-585f-40c6-902d-733bd3ff7ae0', 'Irrigación Casma - Sechín', 'casma', 'Casma, Ancash, Perú', 5000, 2012, 2015, true),
  ('cd2dc3b4-33ce-4ea4-95b7-636ca10694ab', 'd896ac05-1fb2-403d-9e6b-8bd3b9bfc7eb', 'Fundos Callejón de Huaylas', 'callejon_de_huaylas', 'Callejón de Huaylas, Ancash, Perú', 180, 2016, 2018, true),
  ('dde6d4a4-9ca3-48c6-bf22-2eb0b23f4227', '3b69d71a-9463-4b3d-b630-42941eed9504', 'Fincas Conchucos Alta', 'marañon', 'Conchucos, Selva Central de Ancash, Perú', 320, 2010, 2013, true),
  ('7f9d4771-5def-4390-96a7-6ddf39dfb30b', '4812642b-851e-4a98-9c81-095a0fbc381c', 'Parcelas Andinas Conchucos', 'marañon', 'Conchucos, Ancash, Perú', 850, 2014, 2016, true),
  ('f10becab-103c-49e1-8335-19bbdab39df3', '4a936955-f085-4686-ad68-3b08b6f04027', 'Fundos Huarmey', 'huarmey', 'Huarmey, Ancash, Perú', 186, 2018, 2026, true),
  ('22c747f9-de61-4275-be63-33ff129da6d0', '50af6834-2777-42f9-a400-5722d763eb32', 'Parcelas Marco - Pamparomás', 'callejon_de_huaylas', 'Marco, Pamparomás, Huaylas, Ancash, Perú', 45, 2024, 2026, true),
  ('db3858bd-e3f9-4d2f-8174-26757b989f30', '7ffbb07e-2bed-46dd-943c-586769b808e4', 'Fundos Provincia del Santa', 'santa', 'Provincia del Santa, Ancash, Perú', 12, 2025, 2026, true)
ON CONFLICT (id) DO UPDATE SET
  profile_id = EXCLUDED.profile_id,
  farm_name = EXCLUDED.farm_name,
  zone = EXCLUDED.zone,
  address = EXCLUDED.address,
  hectares = EXCLUDED.hectares,
  founded_year = EXCLUDED.founded_year,
  export_since = EXCLUDED.export_since,
  is_active = EXCLUDED.is_active,
  updated_at = NOW();

-- Verificación
SELECT id, profile_id, farm_name, zone, hectares, is_active FROM public.producers ORDER BY farm_name;