-- ============================================================
-- MIGRATION 53: Metadatos de productor (sectores, campañas,
-- destinos, aliados, contacto)
--
-- Añade columnas y tablas para los campos que antes solo
-- existían en mockData/hardcoded fallbacks:
--   • sectors (SMALLINT)
--   • campaign_2025 / campaign_2026 (NUMERIC)
--   • producer_destinations (N:M)
--   • producer_partners (N:M)
-- ============================================================

-- ============================================================
-- PARTE 1: Nuevas columnas en producers
-- ============================================================
ALTER TABLE public.producers
  ADD COLUMN IF NOT EXISTS sectors       SMALLINT,
  ADD COLUMN IF NOT EXISTS campaign_2025 NUMERIC(10,2),
  ADD COLUMN IF NOT EXISTS campaign_2026 NUMERIC(10,2);

COMMENT ON COLUMN public.producers.sectors IS 'Número de sectores productivos/comunidades que agrupa la organización.';
COMMENT ON COLUMN public.producers.campaign_2025 IS 'Volumen exportado en la campaña 2025 (toneladas).';
COMMENT ON COLUMN public.producers.campaign_2026 IS 'Volumen proyectado/exportado en la campaña 2026 (toneladas).';


-- ============================================================
-- PARTE 2: Tabla producer_destinations (N:M)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.producer_destinations (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  producer_id   UUID NOT NULL REFERENCES public.producers(id) ON DELETE CASCADE,
  country       TEXT NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (producer_id, country)
);

COMMENT ON TABLE public.producer_destinations IS 'Países de destino de exportación por productor.';

ALTER TABLE public.producer_destinations ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'producer_destinations' AND policyname = 'producer_destinations_select_public') THEN
    CREATE POLICY "producer_destinations_select_public" ON public.producer_destinations
      FOR SELECT USING (TRUE);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'producer_destinations' AND policyname = 'producer_destinations_manage_admin') THEN
    CREATE POLICY "producer_destinations_manage_admin" ON public.producer_destinations
      FOR ALL USING (
        EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
      );
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_producer_destinations_producer ON public.producer_destinations (producer_id);


-- ============================================================
-- PARTE 3: Tabla producer_partners (N:M)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.producer_partners (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  producer_id   UUID NOT NULL REFERENCES public.producers(id) ON DELETE CASCADE,
  partner_name  TEXT NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (producer_id, partner_name)
);

COMMENT ON TABLE public.producer_partners IS 'Aliados estratégicos por productor (empresas, ONG, entidades).';

ALTER TABLE public.producer_partners ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'producer_partners' AND policyname = 'producer_partners_select_public') THEN
    CREATE POLICY "producer_partners_select_public" ON public.producer_partners
      FOR SELECT USING (TRUE);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'producer_partners' AND policyname = 'producer_partners_manage_admin') THEN
    CREATE POLICY "producer_partners_manage_admin" ON public.producer_partners
      FOR ALL USING (
        EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
      );
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_producer_partners_producer ON public.producer_partners (producer_id);


-- ============================================================
-- PARTE 4: Asegurar certificaciones necesarias
-- ============================================================
INSERT INTO public.certifications (name, description) VALUES
  ('Grasp', 'Certificación GLOBAL GAP GRASP (Risk Assessment on Social Practice) para evaluación de riesgos sociales en la agricultura.'),
  ('SMETA', 'Certificación SMETA (Sedex Members Ethical Trade Audit) de auditoría ética en la cadena de suministro.'),
  ('Rainforest Alliance', 'Certificación internacional que promueve la sostenibilidad ambiental, social y económica en la agricultura.'),
  ('LEAF Marque', 'Certificación de gestión ambiental integrada para una agricultura sostenible (Linking Environment And Farming).')
ON CONFLICT (name) DO NOTHING;


-- ============================================================
-- PARTE 5: Agregar contacto_email a profiles
-- ============================================================
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS contact_email TEXT;

COMMENT ON COLUMN public.profiles.contact_email IS 'Correo de contacto comercial del productor (visible al público).';

UPDATE public.profiles SET contact_email = 'purifor@agroancash.pe' WHERE company_name = 'Cooperativa Agraria PURIFOR';
UPDATE public.profiles SET contact_email = 'vallecasma@agroancash.pe' WHERE company_name = 'Asociación Valle de Casma';
UPDATE public.profiles SET contact_email = 'huaylas@agroancash.pe' WHERE company_name = 'Coop. Huaylas Premium';
UPDATE public.profiles SET contact_email = 'coffee@agroancash.pe' WHERE company_name = 'Ancash Coffee Growers';
UPDATE public.profiles SET contact_email = 'sierra@agroancash.pe' WHERE company_name = 'Sierra Exportadora Ancash';
UPDATE public.profiles SET contact_email = 'frutosdelpacifico@agroancash.pe' WHERE company_name = 'Frutos del Pacífico';
UPDATE public.profiles SET contact_email = 'rioallmay@agroancash.pe' WHERE company_name = 'Asociación Río Allmay';
UPDATE public.profiles SET contact_email = 'ediflor@agroancash.pe' WHERE company_name = 'Asociación Ediflor';

-- También actualizar los 6 productores nuevos de la migración 28
UPDATE public.profiles SET contact_email = 'greenflowers@agroancash.pe' WHERE company_name = 'Green Vegetables & Flowers S.A.C.';
UPDATE public.profiles SET contact_email = 'morandina@agroancash.pe' WHERE company_name = 'Agronesis del Perú S.A.C.';
UPDATE public.profiles SET contact_email = 'oblueberry@agroancash.pe' WHERE company_name = 'O-Blue Berry E.I.R.L.';
UPDATE public.profiles SET contact_email = 'mvberries@agroancash.pe' WHERE company_name = 'MV Berries S.A.C.';
UPDATE public.profiles SET contact_email = 'aacasma@agroancash.pe' WHERE company_name = 'Asociación de Agricultores de Casma (AAC)';
UPDATE public.profiles SET contact_email = 'misate@agroancash.pe' WHERE company_name = 'Misate Inversiones SAC';


-- ============================================================
-- PARTE 6: Actualizar sectores y campañas
-- ============================================================

-- 1. PURIFOR (Valle Fortaleza, Bolognesi)
UPDATE public.producers SET
  sectors = 15,
  campaign_2025 = 130,
  campaign_2026 = 350
WHERE farm_name = 'Fundos Valle Fortaleza';

-- 2. Asociación Valle de Casma (Irrigación Casma - Sechín)
UPDATE public.producers SET
  sectors = 8
WHERE farm_name = 'Irrigación Casma - Sechín';

-- 3. Coop. Huaylas Premium
UPDATE public.producers SET
  sectors = 6,
  campaign_2025 = 380,
  campaign_2026 = 420
WHERE farm_name = 'Fundos Callejón de Huaylas';

-- 4. Ancash Coffee Growers
UPDATE public.producers SET
  sectors = 12,
  campaign_2025 = 165,
  campaign_2026 = 180
WHERE farm_name = 'Fincas Conchucos Alta';

-- 5. Sierra Exportadora Ancash
UPDATE public.producers SET
  sectors = 20,
  campaign_2025 = 840,
  campaign_2026 = 920
WHERE farm_name = 'Parcelas Andinas Conchucos';

-- 6. Frutos del Pacífico (Fundos Huarmey)
UPDATE public.producers SET
  campaign_2025 = 80,
  campaign_2026 = 200
WHERE farm_name = 'Fundos Huarmey';

-- 7. Asociación Río Allmay
UPDATE public.producers SET
  sectors = 3,
  campaign_2025 = 2,
  campaign_2026 = 5
WHERE farm_name = 'Parcelas Marco - Pamparomás';

-- 8. Asociación Ediflor
UPDATE public.producers SET
  sectors = 4,
  campaign_2025 = 12,
  campaign_2026 = 35
WHERE farm_name = 'Fundos Provincia del Santa';


-- ============================================================
-- PARTE 7: Destinos de exportación
-- ============================================================

-- PURIFOR
INSERT INTO public.producer_destinations (producer_id, country)
SELECT id, unnest(ARRAY['Reino Unido', 'Países Bajos', 'España', 'Alemania'])
FROM public.producers WHERE farm_name = 'Fundos Valle Fortaleza'
ON CONFLICT DO NOTHING;

-- Asociación Valle de Casma
INSERT INTO public.producer_destinations (producer_id, country)
SELECT id, unnest(ARRAY['Estados Unidos', 'Países Bajos', 'España', 'Reino Unido'])
FROM public.producers WHERE farm_name = 'Irrigación Casma - Sechín'
ON CONFLICT DO NOTHING;

-- Coop. Huaylas Premium
INSERT INTO public.producer_destinations (producer_id, country)
SELECT id, unnest(ARRAY['Estados Unidos', 'Canadá', 'Países Bajos'])
FROM public.producers WHERE farm_name = 'Fundos Callejón de Huaylas'
ON CONFLICT DO NOTHING;

-- Ancash Coffee Growers
INSERT INTO public.producer_destinations (producer_id, country)
SELECT id, unnest(ARRAY['Alemania', 'Bélgica', 'Francia', 'Japón', 'Reino Unido', 'Estados Unidos'])
FROM public.producers WHERE farm_name = 'Fincas Conchucos Alta'
ON CONFLICT DO NOTHING;

-- Sierra Exportadora Ancash
INSERT INTO public.producer_destinations (producer_id, country)
SELECT id, unnest(ARRAY['Estados Unidos', 'Canadá', 'Alemania', 'Francia', 'Japón', 'Australia', 'Reino Unido'])
FROM public.producers WHERE farm_name = 'Parcelas Andinas Conchucos'
ON CONFLICT DO NOTHING;

-- Frutos del Pacífico
INSERT INTO public.producer_destinations (producer_id, country)
SELECT id, unnest(ARRAY['Francia', 'España', 'Rusia', 'Países Bajos', 'Reino Unido', 'Estados Unidos'])
FROM public.producers WHERE farm_name = 'Fundos Huarmey'
ON CONFLICT DO NOTHING;

-- Asociación Río Allmay
INSERT INTO public.producer_destinations (producer_id, country)
SELECT id, unnest(ARRAY['Países Bajos', 'España', 'Reino Unido'])
FROM public.producers WHERE farm_name = 'Parcelas Marco - Pamparomás'
ON CONFLICT DO NOTHING;

-- Asociación Ediflor
INSERT INTO public.producer_destinations (producer_id, country)
SELECT id, unnest(ARRAY['Países Bajos', 'Alemania'])
FROM public.producers WHERE farm_name = 'Fundos Provincia del Santa'
ON CONFLICT DO NOTHING;


-- ============================================================
-- PARTE 8: Aliados estratégicos
-- ============================================================

-- PURIFOR
INSERT INTO public.producer_partners (producer_id, partner_name)
SELECT id, unnest(ARRAY['Antamina', 'Cedepas Norte', 'TALSA', 'Ayni', 'SENASA'])
FROM public.producers WHERE farm_name = 'Fundos Valle Fortaleza'
ON CONFLICT DO NOTHING;

-- Asociación Valle de Casma
INSERT INTO public.producer_partners (producer_id, partner_name)
SELECT id, unnest(ARRAY['Comité de Comercialización del Mango de Exportación', 'SENASA', 'MIDAGRI'])
FROM public.producers WHERE farm_name = 'Irrigación Casma - Sechín'
ON CONFLICT DO NOTHING;

-- Coop. Huaylas Premium
INSERT INTO public.producer_partners (producer_id, partner_name)
SELECT id, unnest(ARRAY['Sierra y Selva Exportadora', 'SENASA'])
FROM public.producers WHERE farm_name = 'Fundos Callejón de Huaylas'
ON CONFLICT DO NOTHING;

-- Ancash Coffee Growers
INSERT INTO public.producer_partners (producer_id, partner_name)
SELECT id, unnest(ARRAY['Cooperativa de Servicios Múltiples Alto Marañón', 'Junta Nacional del Café'])
FROM public.producers WHERE farm_name = 'Fincas Conchucos Alta'
ON CONFLICT DO NOTHING;

-- Sierra Exportadora Ancash
INSERT INTO public.producer_partners (producer_id, partner_name)
SELECT id, unnest(ARRAY['MIDAGRI', 'Sierra y Selva Exportadora', 'Municipalidades distritales de Conchucos'])
FROM public.producers WHERE farm_name = 'Parcelas Andinas Conchucos'
ON CONFLICT DO NOTHING;

-- Frutos del Pacífico
INSERT INTO public.producer_partners (producer_id, partner_name)
SELECT id, unnest(ARRAY['Antamina', 'Municipalidad de Huarmey', 'SENASA', 'Agencia Agraria Huarmey', 'ACUDIP'])
FROM public.producers WHERE farm_name = 'Fundos Huarmey'
ON CONFLICT DO NOTHING;

-- Asociación Río Allmay
INSERT INTO public.producer_partners (producer_id, partner_name)
SELECT id, unnest(ARRAY['Añay Peruvian Fruits', 'Agromercado MIDAGRI'])
FROM public.producers WHERE farm_name = 'Parcelas Marco - Pamparomás'
ON CONFLICT DO NOTHING;

-- Asociación Ediflor
INSERT INTO public.producer_partners (producer_id, partner_name)
SELECT id, unnest(ARRAY['Peruvian Organic Farms E.I.R.L.', 'Agromercado MIDAGRI'])
FROM public.producers WHERE farm_name = 'Fundos Provincia del Santa'
ON CONFLICT DO NOTHING;


-- ============================================================
-- PARTE 9: Actualizar bios en profiles con más detalle
-- ============================================================

-- Asociación Valle de Casma — bio más rica
UPDATE public.profiles SET
  bio = 'Agrupa a productores del valle de Casma, principal zona agroexportadora de mango Kent de Áncash con 5,000-6,000 ha y cerca de 5,000 agricultores. En la campaña 2026, junto con el Comité de Comercialización del Mango de Exportación (Casma, Comandante Noel, Yaután), fijó el precio mínimo de S/ 120 la java de 20 kg para mango marítimo y S/ 200 para mango aéreo, buscando ordenar la venta frente a la menor oferta por condiciones climáticas. Sus socios cuentan con certificaciones Global GAP, SMETA y HACCP. Exportan mango Kent, limón sutil y pimiento piquillo a mercados de Estados Unidos, Europa y Asia.',
  updated_at = NOW()
WHERE company_name = 'Asociación Valle de Casma';

-- Frutos del Pacífico — bio más rica
UPDATE public.profiles SET
  bio = 'Productores de mango Kent y palta Hass del valle de Huarmey que en febrero de 2026 concretaron su primera exportación de 19.6 toneladas a Francia, España, Rusía y Países Bajos a través de Corporación Tierra Brava S.A.C. Cuentan con 186 hectáreas cultivadas, asistencia técnica de Antamina, y proyectan 200 toneladas exportadas en la campaña 2026. Certificaciones vigentes: Global GAP, GRASP y Orgánico. Asociados: 98 pequeños productores de Huarmey.',
  updated_at = NOW()
WHERE company_name = 'Frutos del Pacífico';


-- ============================================================
-- PARTE 10: Verificación
-- ============================================================
SELECT '=== Migration 53: producer metadata ===' AS info;

SELECT p.farm_name, p.sectors, p.campaign_2025, p.campaign_2026
FROM public.producers p
WHERE p.sectors IS NOT NULL OR p.campaign_2025 IS NOT NULL
ORDER BY p.farm_name;

SELECT '=== Destinations count ===' AS info;
SELECT p.farm_name, COUNT(pd.id) AS dest_count
FROM public.producers p
LEFT JOIN public.producer_destinations pd ON pd.producer_id = p.id
GROUP BY p.farm_name
ORDER BY p.farm_name;

SELECT '=== Partners count ===' AS info;
SELECT p.farm_name, COUNT(pp.id) AS partner_count
FROM public.producers p
LEFT JOIN public.producer_partners pp ON pp.producer_id = p.id
GROUP BY p.farm_name
ORDER BY p.farm_name;
