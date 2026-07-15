-- ============================================================
-- MIGRACIÓN 113: Avatares monograma SVG para los 20 productores
-- ------------------------------------------------------------
-- Genera avatares de marka (iniciales sobre color) en el bucket
-- público `producer-avatars` (Storage) y asigna `producers.logo_url`.
-- Es IDEMPOTENTE: el bucket se crea con ON CONFLICT DO NOTHING y los
-- UPDATE usan los UUID de cada productor.
-- Nota: PURIFOR ya contaba con un logo en Cloudinary y se conserva.
-- ============================================================

-- 1) Bucket público de avatares de productores
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('producer-avatars', 'producer-avatars', true, 1048576, NULL)
ON CONFLICT (id) DO NOTHING;

-- 2) Asignar logo_url (avatares monograma) a cada productor
UPDATE producers SET logo_url = 'https://agroexportaciones-ancash-supabase.educadigital.cloud/storage/v1/object/public/producer-avatars/b0000002-0000-0000-0000-000000000002.svg' WHERE id = 'b0000002-0000-0000-0000-000000000002';
UPDATE producers SET logo_url = 'https://agroexportaciones-ancash-supabase.educadigital.cloud/storage/v1/object/public/producer-avatars/b1000001-0000-0000-0000-000000000001.svg' WHERE id = 'b1000001-0000-0000-0000-000000000001';
UPDATE producers SET logo_url = 'https://agroexportaciones-ancash-supabase.educadigital.cloud/storage/v1/object/public/producer-avatars/b2000002-0000-0000-0000-000000000002.svg' WHERE id = 'b2000002-0000-0000-0000-000000000002';
UPDATE producers SET logo_url = 'https://agroexportaciones-ancash-supabase.educadigital.cloud/storage/v1/object/public/producer-avatars/b0000010-0000-0000-0000-000000000010.svg' WHERE id = 'b0000010-0000-0000-0000-000000000010';
UPDATE producers SET logo_url = 'https://agroexportaciones-ancash-supabase.educadigital.cloud/storage/v1/object/public/producer-avatars/b2000005-0000-0000-0000-000000000005.svg' WHERE id = 'b2000005-0000-0000-0000-000000000005';
UPDATE producers SET logo_url = 'https://agroexportaciones-ancash-supabase.educadigital.cloud/storage/v1/object/public/producer-avatars/3e86d626-c654-47e5-956b-8d0a982839f8.svg' WHERE id = '3e86d626-c654-47e5-956b-8d0a982839f8';
UPDATE producers SET logo_url = 'https://agroexportaciones-ancash-supabase.educadigital.cloud/storage/v1/object/public/producer-avatars/608b10d1-7db7-4e49-9972-830134bd2859.svg' WHERE id = '608b10d1-7db7-4e49-9972-830134bd2859';
UPDATE producers SET logo_url = 'https://agroexportaciones-ancash-supabase.educadigital.cloud/storage/v1/object/public/producer-avatars/b0000008-0000-0000-0000-000000000008.svg' WHERE id = 'b0000008-0000-0000-0000-000000000008';
UPDATE producers SET logo_url = 'https://agroexportaciones-ancash-supabase.educadigital.cloud/storage/v1/object/public/producer-avatars/b0000009-0000-0000-0000-000000000009.svg' WHERE id = 'b0000009-0000-0000-0000-000000000009';
UPDATE producers SET logo_url = 'https://agroexportaciones-ancash-supabase.educadigital.cloud/storage/v1/object/public/producer-avatars/bc77363d-4ab3-4243-8320-56e9491a1818.svg' WHERE id = 'bc77363d-4ab3-4243-8320-56e9491a1818';
UPDATE producers SET logo_url = 'https://agroexportaciones-ancash-supabase.educadigital.cloud/storage/v1/object/public/producer-avatars/b1000003-0000-0000-0000-000000000003.svg' WHERE id = 'b1000003-0000-0000-0000-000000000003';
UPDATE producers SET logo_url = 'https://agroexportaciones-ancash-supabase.educadigital.cloud/storage/v1/object/public/producer-avatars/b2000001-0000-0000-0000-000000000001.svg' WHERE id = 'b2000001-0000-0000-0000-000000000001';
UPDATE producers SET logo_url = 'https://agroexportaciones-ancash-supabase.educadigital.cloud/storage/v1/object/public/producer-avatars/b1000002-0000-0000-0000-000000000002.svg' WHERE id = 'b1000002-0000-0000-0000-000000000002';
UPDATE producers SET logo_url = 'https://agroexportaciones-ancash-supabase.educadigital.cloud/storage/v1/object/public/producer-avatars/d4bff1f7-301e-45c2-b51b-03a85cae6bff.svg' WHERE id = 'd4bff1f7-301e-45c2-b51b-03a85cae6bff';
UPDATE producers SET logo_url = 'https://agroexportaciones-ancash-supabase.educadigital.cloud/storage/v1/object/public/producer-avatars/b2000006-0000-0000-0000-000000000006.svg' WHERE id = 'b2000006-0000-0000-0000-000000000006';
UPDATE producers SET logo_url = 'https://agroexportaciones-ancash-supabase.educadigital.cloud/storage/v1/object/public/producer-avatars/b2000004-0000-0000-0000-000000000004.svg' WHERE id = 'b2000004-0000-0000-0000-000000000004';
UPDATE producers SET logo_url = 'https://agroexportaciones-ancash-supabase.educadigital.cloud/storage/v1/object/public/producer-avatars/b2000003-0000-0000-0000-000000000003.svg' WHERE id = 'b2000003-0000-0000-0000-000000000003';
UPDATE producers SET logo_url = 'https://agroexportaciones-ancash-supabase.educadigital.cloud/storage/v1/object/public/producer-avatars/d4a66109-126c-44a6-8625-e5c4081f25e9.svg' WHERE id = 'd4a66109-126c-44a6-8625-e5c4081f25e9';
UPDATE producers SET logo_url = 'https://agroexportaciones-ancash-supabase.educadigital.cloud/storage/v1/object/public/producer-avatars/b0000004-0000-0000-0000-000000000004.svg' WHERE id = 'b0000004-0000-0000-0000-000000000004';
-- PURIFOR (a87dd199-...) conserva su logo existente en Cloudinary (no se toca).
