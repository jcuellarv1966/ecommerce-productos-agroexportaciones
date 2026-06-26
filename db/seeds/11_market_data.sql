-- ============================================================
-- Seed 11: Datos de mercado para estadísticas del Home
-- Población de market_transactions + actualización de campos
-- de precio/volumen en products.
--
-- Usa subconsultas para buscar IDs reales por slug/farm_name,
-- no requiere UUIDs fijos.
-- ============================================================

-- ============================================================
-- PARTE 1: Actualizar productos con datos de mercado
-- (weekly_change, monthly_volume, price_range)
-- ============================================================
UPDATE public.products SET
  weekly_change  = 2.4,
  monthly_volume = 18500,
  price_range    = '3.60 - 4.50'
WHERE slug = 'palta-hass';

UPDATE public.products SET
  weekly_change  = 2.1,
  monthly_volume = 4200,
  price_range    = '3.80 - 4.70'
WHERE slug = 'palta-hass-organica-andina';

UPDATE public.products SET
  weekly_change  = 1.8,
  monthly_volume = 3800,
  price_range    = '3.70 - 4.60'
WHERE slug = 'palta-hass-organica-valle';

UPDATE public.products SET
  weekly_change  = -1.2,
  monthly_volume = 12800,
  price_range    = '2.00 - 2.70'
WHERE slug = 'mango-kent';

UPDATE public.products SET
  weekly_change  = -0.8,
  monthly_volume = 5600,
  price_range    = '1.90 - 2.55'
WHERE slug = 'mango-kent-ht-casma';

UPDATE public.products SET
  weekly_change  = -1.5,
  monthly_volume = 3200,
  price_range    = '1.85 - 2.50'
WHERE slug = 'mango-kent-iqf';

UPDATE public.products SET
  weekly_change  = 4.8,
  monthly_volume = 2800,
  price_range    = '7.00 - 8.50'
WHERE slug = 'arandanos-biloxi';

UPDATE public.products SET
  weekly_change  = 3.2,
  monthly_volume = 1200,
  price_range    = '6.80 - 8.20'
WHERE slug = 'arandano-fresco-huarmey';

UPDATE public.products SET
  weekly_change  = 0.6,
  monthly_volume = 6500,
  price_range    = '3.80 - 4.90'
WHERE slug = 'esparragos-verdes';

UPDATE public.products SET
  weekly_change  = 0.4,
  monthly_volume = 1800,
  price_range    = '3.70 - 4.80'
WHERE slug = 'esparrago-verde-huarmey';

UPDATE public.products SET
  weekly_change  = 1.8,
  monthly_volume = 4200,
  price_range    = '4.60 - 5.60'
WHERE slug = 'quinua-blanca';

UPDATE public.products SET
  weekly_change  = 2.0,
  monthly_volume = 1800,
  price_range    = '5.00 - 6.20'
WHERE slug = 'quinua-roja-organica';

UPDATE public.products SET
  weekly_change  = 0.4,
  monthly_volume = 3600,
  price_range    = '6.40 - 7.80'
WHERE slug = 'cafe-organico';

UPDATE public.products SET
  weekly_change  = 0.6,
  monthly_volume = 1400,
  price_range    = '6.80 - 8.10'
WHERE slug = 'cafe-arabigo-maranon';

UPDATE public.products SET
  weekly_change  = 1.2,
  monthly_volume = 900,
  price_range    = '8.50 - 10.50'
WHERE slug = 'cacao-fino';

UPDATE public.products SET
  weekly_change  = 1.0,
  monthly_volume = 600,
  price_range    = '8.80 - 10.80'
WHERE slug = 'cacao-fino-aroma-maranon';

UPDATE public.products SET
  weekly_change  = 0.8,
  monthly_volume = 2500,
  price_range    = '4.80 - 6.00'
WHERE slug = 'chia-organica';

UPDATE public.products SET
  weekly_change  = 0.5,
  monthly_volume = 1100,
  price_range    = '5.00 - 6.40'
WHERE slug = 'chia-negra-andina';

UPDATE public.products SET
  weekly_change  = 1.5,
  monthly_volume = 800,
  price_range    = '5.50 - 7.00'
WHERE slug = 'kiwicha-organica';

UPDATE public.products SET
  weekly_change  = 0.3,
  monthly_volume = 600,
  price_range    = '9.00 - 11.00'
WHERE slug = 'maca-negra-organica';

UPDATE public.products SET
  weekly_change  = 3.5,
  monthly_volume = 900,
  price_range    = '8.50 - 10.00'
WHERE slug = 'frambuesa-fresca';

-- ============================================================
-- PARTE 2: Asegurar política RLS pública para market_transactions
-- (idempotente)
-- ============================================================
DROP POLICY IF EXISTS "market_transactions_select_public" ON public.market_transactions;
CREATE POLICY "market_transactions_select_public" ON public.market_transactions
  FOR SELECT USING (true);

-- ============================================================
-- PARTE 3: Insertar transacciones de mercado semilla
-- Los IDs de productores y productos se resuelven dinámicamente
-- mediante subconsultas por farm_name / slug.
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
VALUES
  ('AGX-2026-0118', '2026-01-18',
   (SELECT id FROM public.producers WHERE farm_name = 'Irrigación Casma - Sechín'),
   (SELECT id FROM public.products WHERE slug = 'mango-kent'),
   'Importador de EE.UU. y Japón', 'EE.UU. · Japón', 42000, 2.05, 86100.00, 'CIF Long Beach', 'ComexPerú',
   '2026-01-18 10:00:00-05'),

  ('AGX-2026-0205', '2026-02-05',
   (SELECT id FROM public.producers WHERE farm_name = 'Irrigación Casma - Sechín'),
   (SELECT id FROM public.products WHERE slug = 'mango-kent'),
   'Importador de Francia y España', 'Francia · España', 19600, 2.29, 44884.00, 'FOB Callao', 'ComexPerú',
   '2026-02-05 10:00:00-05'),

  ('AGX-2026-0318', '2026-03-18',
   (SELECT id FROM public.producers WHERE farm_name = 'Fundos Valle Fortaleza'),
   (SELECT id FROM public.products WHERE slug = 'palta-hass'),
   'Importador de España', 'España', 5034, 4.10, 20639.40, 'EXW', 'Agromercado MIDAGRI',
   '2026-03-18 10:00:00-05'),

  ('AGX-2026-0410', '2026-04-10',
   (SELECT id FROM public.producers WHERE farm_name = 'Fundos Valle Fortaleza'),
   (SELECT id FROM public.products WHERE slug = 'palta-hass'),
   'Importador de Países Bajos', 'Países Bajos', 35000, 3.95, 138250.00, 'FOB Callao', 'Agromercado MIDAGRI',
   '2026-04-10 10:00:00-05'),

  ('AGX-2026-0422', '2026-04-22',
   (SELECT id FROM public.producers WHERE farm_name = 'Fundos Callejón de Huaylas'),
   (SELECT id FROM public.products WHERE slug = 'palta-hass'),
   'Importador de Francia y Reino Unido', 'Francia · Reino Unido', 28000, 4.25, 119000.00, 'FOB Callao', 'II Almuerzo Agroexportador 2026',
   '2026-04-22 10:00:00-05'),

  ('AGX-2026-0506', '2026-05-06',
   (SELECT id FROM public.producers WHERE farm_name = 'Fundos Callejón de Huaylas'),
   (SELECT id FROM public.products WHERE slug = 'arandanos-biloxi'),
   'Importador de China y Hong Kong', 'China · Hong Kong', 9800, 7.40, 72520.00, 'FOB Paita', 'Puerto Paita · TPE',
   '2026-05-06 10:00:00-05'),

  ('AGX-2026-0603', '2026-06-03',
   (SELECT id FROM public.producers WHERE farm_name = 'Parcelas Andinas Conchucos'),
   (SELECT id FROM public.products WHERE slug = 'quinua-blanca'),
   'Importador de Alemania', 'Alemania', 12400, 5.10, 63240.00, 'FOB Callao', 'AgroAncash Directo',
   '2026-06-03 10:00:00-05'),

  ('AGX-2026-0615', '2026-06-15',
   (SELECT id FROM public.producers WHERE farm_name = 'Fincas Conchucos Alta'),
   (SELECT id FROM public.products WHERE slug = 'cafe-organico'),
   'Tostador italiano', 'Italia', 5200, 7.20, 37440.00, 'FOB Callao', 'AgroAncash Directo',
   '2026-06-15 10:00:00-05'),

  ('AGX-2026-0628', '2026-06-28',
   (SELECT id FROM public.producers WHERE farm_name = 'Fundos Huarmey'),
   (SELECT id FROM public.products WHERE slug = 'esparragos-verdes'),
   'Importador de Reino Unido', 'Reino Unido', 8500, 4.35, 36975.00, 'FOB Paita', 'Agromercado MIDAGRI',
   '2026-06-28 10:00:00-05')

ON CONFLICT (code) DO UPDATE SET
  volume_kg    = EXCLUDED.volume_kg,
  price_usd_kg = EXCLUDED.price_usd_kg,
  total_usd    = EXCLUDED.total_usd;

-- ============================================================
-- Verificación
-- ============================================================
SELECT 'market_transactions' AS tbl, COUNT(*) AS total FROM public.market_transactions
UNION ALL
SELECT 'products con weekly_change', COUNT(*) FROM public.products WHERE weekly_change IS NOT NULL;
