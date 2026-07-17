-- ============================================================
-- Migración: añadir campos fiscales/contacto a profiles
-- Objetivo: separar tax_id, address y website del campo bio.
-- ============================================================

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS tax_id   TEXT,
  ADD COLUMN IF NOT EXISTS address  TEXT,
  ADD COLUMN IF NOT EXISTS website  TEXT;

COMMENT ON COLUMN public.profiles.tax_id  IS 'Número fiscal / RUC / VAT de la empresa (compradores/productores).';
COMMENT ON COLUMN public.profiles.address IS 'Dirección física / legal de la empresa.';
COMMENT ON COLUMN public.profiles.website IS 'Página web oficial de la empresa.';

-- Poblar las nuevas columnas con los datos verificados por websearch (2024-2026).
-- Se usa UPDATE por id para no sobreescribir otros perfiles.

-- 1) Corporación Tierra Brava S.A.C. (RUC 20539110172)
UPDATE public.profiles
SET tax_id = '20539110172',
    address = 'Urb. Las Casuarinas Mz J1 Lt 18, Piura, Perú',
    website = NULL
WHERE id = 'b4000001-0000-4000-a000-000000000001';

-- 2) Inversiones Frigoríficas PRC S.A.C. (RUC 20445735559)
UPDATE public.profiles
SET tax_id = '20445735559',
    address = 'Km 445 Carretera Panamericana Norte, Santa, Áncash, Perú',
    website = NULL
WHERE id = 'b4000012-0000-4000-a000-000000000012';

-- 3) Peruvian Organic Farms E.I.R.L. (RUC 20610306030)
UPDATE public.profiles
SET tax_id = '20610306030',
    address = 'Calle Samanco Mz B Lote 12, Urb. Buenos Aires I Etapa, Nuevo Chimbote, Santa, Áncash, Perú',
    website = NULL
WHERE id = 'b4000003-0000-4000-a000-000000000003';

-- 4) Inkawald Germany
UPDATE public.profiles
SET tax_id = NULL,
    address = 'Alemania (oficina europea de Inkawald Perú)',
    website = 'https://inkawald-germany.com'
WHERE id = '49bcd484-3e29-4ff9-bd1e-28fbc714919c';

-- 5) Kinobé Groupe
UPDATE public.profiles
SET tax_id = NULL,
    address = '2 rue Odette Jasse, Les Portes d''Euromed, 13015 Marseille, Francia',
    website = 'https://kinobe-groupe.fr'
WHERE id = 'd6328501-4a77-457d-87bd-af8a459d9e47';

-- 6) Peruviano Foods
UPDATE public.profiles
SET tax_id = NULL,
    address = '120 East Beaver Creek Road, Richmond Hill, Ontario L4B 4V1, Canadá',
    website = 'https://peruvianofoods.com'
WHERE id = 'ebe0a4c2-0c75-4e47-90cc-1240090fd249';

-- 7) Royal Fruit Holland B.V.
UPDATE public.profiles
SET tax_id = NULL,
    address = NULL,
    website = NULL
WHERE id = 'b4000027-0000-4000-a000-000000000027';
