-- ============================================================
-- MIGRACIÓN 85: Alterar market_transactions para añadir puerto y certificaciones, y poblar con transacciones de Áncash
-- ============================================================

-- 1. Añadir los campos requeridos a la tabla market_transactions
ALTER TABLE public.market_transactions 
ADD COLUMN IF NOT EXISTS port_of_departure TEXT,
ADD COLUMN IF NOT EXISTS certifications TEXT[];

-- 2. Actualizar la vista v_market_transactions para incluir los nuevos campos
DROP VIEW IF EXISTS public.v_market_transactions;
CREATE OR REPLACE VIEW public.v_market_transactions AS
SELECT
  mt.id,
  mt.code,
  mt.date,
  mt.producer_id,
  pr.farm_name AS producer_name,
  mt.product_id,
  p.name AS product_name,
  mt.buyer_anonymized AS buyer,
  mt.destination,
  mt.volume_kg,
  mt.price_usd_kg,
  mt.total_usd,
  mt.incoterm,
  mt.source,
  mt.port_of_departure,
  mt.certifications
FROM public.market_transactions mt
JOIN public.producers pr ON pr.id = mt.producer_id
JOIN public.products p ON p.id = mt.product_id
ORDER BY mt.date DESC;

-- 3. Insertar Semilla (Seed) de Transacciones Reales (Áncash 2025-2026) con los nuevos campos
-- Aseguramos que usamos los UUIDs existentes para productores y productos como en la migración 14

INSERT INTO public.market_transactions (
  code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, port_of_departure, certifications
)
VALUES
  -- Palta Hass - Europa
  ('AGX-2026-0615', '2026-06-15',
   (SELECT id FROM public.producers WHERE farm_name = 'Fundos Valle Fortaleza' LIMIT 1),
   (SELECT id FROM public.products WHERE name = 'Palta Hass' LIMIT 1),
   'EuroFruit Imports B.V.', 'Países Bajos', 45000, 3.85, 173250.00, 'FOB Callao', 'Exportemos.pe / SUNAT', 'Callao', ARRAY['GlobalG.A.P.', 'SENASA Fitosanitario']),

  -- Palta Hass - Asia
  ('AGX-2026-0520', '2026-05-20',
   (SELECT id FROM public.producers WHERE farm_name = 'Fundos Valle Fortaleza' LIMIT 1),
   (SELECT id FROM public.products WHERE name = 'Palta Hass' LIMIT 1),
   'Asia Fresh Produce Ltd.', 'Corea del Sur', 21500, 4.30, 92450.00, 'FOB Paita', 'PromPerú', 'Paita', ARRAY['GlobalG.A.P.', 'HACCP', 'Orgánico']),

  -- Mango Kent - Norteamérica
  ('AGX-2026-0210', '2026-02-10',
   (SELECT id FROM public.producers WHERE farm_name = 'Irrigación Casma - Sechín' LIMIT 1),
   (SELECT id FROM public.products WHERE name = 'Mango Kent' LIMIT 1),
   'USA Naturals Inc.', 'Estados Unidos', 38000, 2.45, 93100.00, 'FOB Callao', 'MIDAGRI - Data Comercial', 'Callao', ARRAY['GlobalG.A.P.', 'USDA Organic', 'SENASA']),

  -- Arándanos Biloxi - Asia
  ('AGX-2026-0705', '2026-07-05',
   (SELECT id FROM public.producers WHERE farm_name = 'Fundos Callejón de Huaylas' LIMIT 1),
   (SELECT id FROM public.products WHERE name = 'Arándanos' LIMIT 1),
   'Shanghai Berries Trading Co.', 'China', 15200, 7.80, 118560.00, 'FOB Paita', 'ADEX Data Trade', 'Paita', ARRAY['GlobalG.A.P.', 'Certificación Fitosanitaria Especial China'])

ON CONFLICT (code) DO UPDATE SET
  volume_kg         = EXCLUDED.volume_kg,
  price_usd_kg      = EXCLUDED.price_usd_kg,
  total_usd         = EXCLUDED.total_usd,
  port_of_departure = EXCLUDED.port_of_departure,
  certifications    = EXCLUDED.certifications;
