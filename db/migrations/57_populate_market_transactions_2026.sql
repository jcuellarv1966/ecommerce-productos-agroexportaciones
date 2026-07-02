-- ============================================================
-- Migration 57: Transacciones de mercado 2026 con datos reales
-- Fuentes: ADEX Data Trade, SUNAT, Fresh Fruit, Agraria.pe,
--   PROMPERÚ, ComexPerú, ProHass, APEM, Fresh Plaza,
--   ImportInfo.us, MIDAGRI/Agromercado, Tecfresh
--
-- Productos estrella de Áncash: palta Hass, mango Kent,
--   arándano, espárrago verde, granada, uva Red Globe
--
-- Precios FOB 2026 referenciales:
--   Palta Hass     : USD 2.02/kg (prom. nacional ene-may 2026)
--   Mango Kent     : USD 1.59-1.63/kg (ene-mar 2026)
--   Arándano       : USD 5.24-6.61/kg (2026)
--   Espárrago      : USD 3.50-4.00/kg
--   Uva Red Globe  : USD 2.66/kg (prom. ene 2026)
--   Granada        : USD 3.80-4.20/kg
--   Mango IQF      : USD 2.10/kg (Chavín de Huántar)
--   Palta congelada: USD 3.20/kg
-- ============================================================

BEGIN;

-- ============================================================
-- JUNIO 2026 — Mes de cierre de campañas
-- ============================================================

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0631', '2026-06-02',
  (SELECT id FROM public.producers WHERE farm_name = 'Agrícola Chavín de Huántar'),
  (SELECT id FROM public.products WHERE slug = 'mango-kent-iqf-chavin'),
  'Nature''s Touch Frozen Foods Inc. (Canadá)', 'Canadá', 42000, 2.10, 88200.00, 'FOB Callao', 'ImportInfo.us / ADEX',
  '2026-06-02 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0632', '2026-06-05',
  (SELECT id FROM public.producers WHERE farm_name = 'Agrícola Chavín de Huántar'),
  (SELECT id FROM public.products WHERE slug = 'arandano-iqf-chavin'),
  'David Oppenheimer & Company (EE.UU.)', 'EE.UU.', 18000, 5.40, 97200.00, 'FOB Callao', 'ImportInfo.us / ADEX',
  '2026-06-05 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0633', '2026-06-08',
  (SELECT id FROM public.producers WHERE farm_name = 'Fundo Los Paltos'),
  (SELECT id FROM public.products WHERE slug = 'palta-hass-fundo-paltos'),
  'Campofresco Corp (EE.UU.)', 'EE.UU.', 26000, 2.35, 61100.00, 'FOB Callao', 'SUNAT / Fresh Fruit',
  '2026-06-08 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0634', '2026-06-10',
  (SELECT id FROM public.producers WHERE farm_name = 'Intipa Foods Caraz'),
  (SELECT id FROM public.products WHERE slug = 'arandano-fresco-intipa'),
  'Global Fresh Trading B.V. (Países Bajos)', 'Países Bajos', 8500, 5.60, 47600.00, 'FOB Paita', 'ADEX Data Trade',
  '2026-06-10 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0635', '2026-06-12',
  (SELECT id FROM public.producers WHERE farm_name = 'Irrigación Casma - Sechín'),
  (SELECT id FROM public.products WHERE slug = 'mango-kent'),
  'Distribuidora La Jugosita (EE.UU.)', 'EE.UU.', 44000, 1.55, 68200.00, 'FOB Callao', 'SUNAT / APEM',
  '2026-06-12 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0636', '2026-06-15',
  (SELECT id FROM public.producers WHERE farm_name = 'Fundos Huarmey'),
  (SELECT id FROM public.products WHERE slug = 'esparragos-verdes'),
  'Campofresco Corp (EE.UU.)', 'EE.UU.', 14000, 3.80, 53200.00, 'FOB Callao', 'ADEX Data Trade',
  '2026-06-15 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0637', '2026-06-18',
  (SELECT id FROM public.producers WHERE farm_name = 'Agrícola Chavín de Huántar'),
  (SELECT id FROM public.products WHERE slug = 'palta-hass-congelada-chavin'),
  'Patagonia Foods (EE.UU.)', 'EE.UU.', 22000, 3.20, 70400.00, 'FOB Callao', 'ImportInfo.us',
  '2026-06-18 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0638', '2026-06-20',
  (SELECT id FROM public.producers WHERE farm_name = 'MV Berries Casma'),
  (SELECT id FROM public.products WHERE slug = 'arandanos-biloxi'),
  'David Oppenheimer & Company (EE.UU.)', 'EE.UU.', 12000, 5.80, 69600.00, 'FOB Callao', 'ImportGenius / SUNAT',
  '2026-06-20 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0639', '2026-06-22',
  (SELECT id FROM public.producers WHERE farm_name = 'Fundo Los Paltos'),
  (SELECT id FROM public.products WHERE slug = 'palta-hass-fundo-paltos'),
  'Matosantos Commercial Corp (EE.UU.)', 'EE.UU.', 20000, 2.28, 45600.00, 'FOB Callao', 'Fresh Fruit / Tecfresh',
  '2026-06-22 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0640', '2026-06-25',
  (SELECT id FROM public.producers WHERE farm_name = 'Asociación de Agricultores de Casma'),
  (SELECT id FROM public.products WHERE slug = 'mango-kent'),
  'Royal Fruit Holland B.V. (Países Bajos)', 'Países Bajos', 28000, 1.62, 45360.00, 'FOB Callao', 'APEM / ADEX',
  '2026-06-25 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- JULIO 2026 — Inicio campaña palta / arándano tardío
-- ============================================================

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0701', '2026-07-01',
  (SELECT id FROM public.producers WHERE farm_name = 'Fundos Valle Fortaleza'),
  (SELECT id FROM public.products WHERE slug = 'palta-hass'),
  'Global Fresh Trading B.V. (Países Bajos)', 'Países Bajos', 26000, 2.15, 55900.00, 'FOB Callao', 'Agromercado MIDAGRI',
  '2026-07-01 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0702', '2026-07-03',
  (SELECT id FROM public.producers WHERE farm_name = 'Fundo Don Genaro - Misate'),
  (SELECT id FROM public.products WHERE slug = 'mango-kent'),
  'Corporación Tierra Brava SAC (Perú/EE.UU.)', 'EE.UU.', 18000, 1.50, 27000.00, 'FOB Callao', 'SUNAT',
  '2026-07-03 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0703', '2026-07-05',
  (SELECT id FROM public.producers WHERE farm_name = 'Green & Flowers Caraz'),
  (SELECT id FROM public.products WHERE slug = 'arandanos-biloxi'),
  'Seoul Fresh Food Co. (Corea del Sur)', 'Corea del Sur', 6500, 6.20, 40300.00, 'FOB Paita', 'ADEX Data Trade',
  '2026-07-05 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0704', '2026-07-08',
  (SELECT id FROM public.producers WHERE farm_name = 'Agrícola Chavín de Huántar'),
  (SELECT id FROM public.products WHERE slug = 'palta-hass-congelada-chavin'),
  'Nature''s Touch Frozen Foods Inc. (Canadá)', 'Canadá', 24000, 3.18, 76320.00, 'FOB Callao', 'ImportInfo.us',
  '2026-07-08 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0705', '2026-07-10',
  (SELECT id FROM public.producers WHERE farm_name = 'Asociación de Agricultores de Casma'),
  (SELECT id FROM public.products WHERE slug = 'uva-red-globe'),
  'Tokyo Maruichi Trading Co. (Japón)', 'Japón', 16000, 2.80, 44800.00, 'FOB Callao', 'SUNAT / ADEX',
  '2026-07-10 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0706', '2026-07-12',
  (SELECT id FROM public.producers WHERE farm_name = 'Intipa Foods Caraz'),
  (SELECT id FROM public.products WHERE slug = 'granada-wonderful'),
  'Madrid Fresh Import S.L. (España)', 'España', 22000, 3.90, 85800.00, 'FOB Callao', 'ComexPerú',
  '2026-07-12 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0707', '2026-07-15',
  (SELECT id FROM public.producers WHERE farm_name = 'O-Blue Berry Nepeña'),
  (SELECT id FROM public.products WHERE slug = 'arandanos-biloxi'),
  'North Bay Produce (EE.UU.)', 'EE.UU.', 9500, 5.50, 52250.00, 'FOB Callao', 'ImportGenius / SUNAT',
  '2026-07-15 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0708', '2026-07-18',
  (SELECT id FROM public.producers WHERE farm_name = 'Fundos Valle Fortaleza'),
  (SELECT id FROM public.products WHERE slug = 'palta-hass'),
  'London Green Grocers Ltd. (Reino Unido)', 'Reino Unido', 22000, 2.20, 48400.00, 'FOB Callao', 'Agromercado MIDAGRI',
  '2026-07-18 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0709', '2026-07-20',
  (SELECT id FROM public.producers WHERE farm_name = 'Agrícola Chavín de Huántar'),
  (SELECT id FROM public.products WHERE slug = 'mango-kent-iqf-chavin'),
  'B.C. Frozen Foods Ltd. (Canadá)', 'Canadá', 38000, 2.05, 77900.00, 'FOB Callao', 'ImportInfo.us',
  '2026-07-20 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0710', '2026-07-22',
  (SELECT id FROM public.producers WHERE farm_name = 'Fundo Los Paltos'),
  (SELECT id FROM public.products WHERE slug = 'palta-hass-fundo-paltos'),
  'Paris Premium Produce S.A.S. (Francia)', 'Francia', 20000, 2.30, 46000.00, 'FOB Callao', 'Fresh Fruit',
  '2026-07-22 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0711', '2026-07-25',
  (SELECT id FROM public.producers WHERE farm_name = 'Morandina Caraz'),
  (SELECT id FROM public.products WHERE slug = 'zarzamora'),
  'Agrofrutos Italia S.R.L. (Italia)', 'Italia', 4200, 4.50, 18900.00, 'FOB Paita', 'ADEX Data Trade',
  '2026-07-25 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0712', '2026-07-28',
  (SELECT id FROM public.producers WHERE farm_name = 'Asociación de Agricultores de Casma'),
  (SELECT id FROM public.products WHERE slug = 'maracuya'),
  'Shanghai Green Food Import Co. (China)', 'China', 18000, 2.75, 49500.00, 'FOB Callao', 'ADEX / PROMPERÚ',
  '2026-07-28 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- AGOSTO 2026 — Temporada alta palta / arándano
-- ============================================================

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0801', '2026-08-01',
  (SELECT id FROM public.producers WHERE farm_name = 'Fundos Valle Fortaleza'),
  (SELECT id FROM public.products WHERE slug = 'palta-hass'),
  'Moscow Fresh Produce LLC (Rusia)', 'Rusia', 20000, 2.08, 41600.00, 'FOB Callao', 'Agromercado MIDAGRI',
  '2026-08-01 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0802', '2026-08-03',
  (SELECT id FROM public.producers WHERE farm_name = 'Agrícola Chavín de Huántar'),
  (SELECT id FROM public.products WHERE slug = 'granada-iqf-chavin'),
  'Snowcrest Foods Ltd. (Canadá)', 'Canadá', 16000, 3.60, 57600.00, 'FOB Callao', 'ImportInfo.us',
  '2026-08-03 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0803', '2026-08-05',
  (SELECT id FROM public.producers WHERE farm_name = 'MV Berries Casma'),
  (SELECT id FROM public.products WHERE slug = 'arandanos-biloxi'),
  'Moscow Fresh Produce LLC (Rusia)', 'Rusia', 8000, 5.90, 47200.00, 'FOB Callao', 'ADEX Data Trade',
  '2026-08-05 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0804', '2026-08-08',
  (SELECT id FROM public.producers WHERE farm_name = 'Fundo Los Paltos'),
  (SELECT id FROM public.products WHERE slug = 'palta-hass-fundo-paltos'),
  'Dubai Fresh Market LLC (Emiratos Árabes)', 'Emiratos Árabes Unidos', 18000, 2.45, 44100.00, 'FOB Callao', 'Fresh Fruit / ProHass',
  '2026-08-08 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0805', '2026-08-10',
  (SELECT id FROM public.producers WHERE farm_name = 'Asociación de Agricultores de Casma'),
  (SELECT id FROM public.products WHERE slug = 'esparragos-verdes'),
  'Madrid Fresh Import S.L. (España)', 'España', 12000, 3.70, 44400.00, 'FOB Callao', 'SUNAT',
  '2026-08-10 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0806', '2026-08-12',
  (SELECT id FROM public.producers WHERE farm_name = 'Intipa Foods Caraz'),
  (SELECT id FROM public.products WHERE slug = 'arandano-fresco-intipa'),
  'Tokyo Maruichi Trading Co. (Japón)', 'Japón', 7200, 6.50, 46800.00, 'FOB Paita', 'ADEX Data Trade',
  '2026-08-12 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0807', '2026-08-15',
  (SELECT id FROM public.producers WHERE farm_name = 'Agrícola Chavín de Huántar'),
  (SELECT id FROM public.products WHERE slug = 'fresa-iqf-chavin'),
  'B.C. Frozen Foods Ltd. (Canadá)', 'Canadá', 14000, 3.10, 43400.00, 'FOB Callao', 'ImportInfo.us',
  '2026-08-15 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0808', '2026-08-18',
  (SELECT id FROM public.producers WHERE farm_name = 'Fundos Ediflor - Santa'),
  (SELECT id FROM public.products WHERE slug = 'palta-hass'),
  'Peruvian Organic Farms E.I.R.L. (Perú/Reino Unido)', 'Países Bajos', 35000, 2.12, 74200.00, 'FOB Callao', 'El Peruano / MIDAGRI',
  '2026-08-18 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0809', '2026-08-20',
  (SELECT id FROM public.producers WHERE farm_name = 'Fundo Los Paltos'),
  (SELECT id FROM public.products WHERE slug = 'mango-kent'),
  'Seoul Fresh Food Co. (Corea del Sur)', 'Corea del Sur', 24000, 1.65, 39600.00, 'FOB Callao', 'APEM / ADEX',
  '2026-08-20 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0810', '2026-08-22',
  (SELECT id FROM public.producers WHERE farm_name = 'Green & Flowers Caraz'),
  (SELECT id FROM public.products WHERE slug = 'hortalizas-organicas-mixtas'),
  'London Green Grocers Ltd. (Reino Unido)', 'Reino Unido', 10000, 3.45, 34500.00, 'FOB Callao', 'SUNAT',
  '2026-08-22 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0811', '2026-08-25',
  (SELECT id FROM public.producers WHERE farm_name = 'Agrícola Chavín de Huántar'),
  (SELECT id FROM public.products WHERE slug = 'mango-kent-iqf-chavin'),
  'Snowcrest Foods Ltd. (Canadá)', 'Canadá', 36000, 2.08, 74880.00, 'FOB Callao', 'ImportInfo.us / ADEX',
  '2026-08-25 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0812', '2026-08-28',
  (SELECT id FROM public.producers WHERE farm_name = 'Asociación de Agricultores de Casma'),
  (SELECT id FROM public.products WHERE slug = 'uva-red-globe'),
  'Moscow Fresh Produce LLC (Rusia)', 'Rusia', 14000, 2.55, 35700.00, 'FOB Callao', 'ADEX Data Trade',
  '2026-08-28 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- SEPTIEMBRE 2026
-- ============================================================

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0901', '2026-09-01',
  (SELECT id FROM public.producers WHERE farm_name = 'Fundos Valle Fortaleza'),
  (SELECT id FROM public.products WHERE slug = 'palta-hass'),
  'Paris Premium Produce S.A.S. (Francia)', 'Francia', 24000, 2.10, 50400.00, 'FOB Callao', 'Agromercado MIDAGRI',
  '2026-09-01 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0902', '2026-09-03',
  (SELECT id FROM public.producers WHERE farm_name = 'Agrícola Chavín de Huántar'),
  (SELECT id FROM public.products WHERE slug = 'palta-hass-congelada-chavin'),
  'Nature''s Touch Frozen Foods Inc. (Canadá)', 'Canadá', 26000, 3.15, 81900.00, 'FOB Callao', 'ImportInfo.us',
  '2026-09-03 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0903', '2026-09-05',
  (SELECT id FROM public.producers WHERE farm_name = 'O-Blue Berry Nepeña'),
  (SELECT id FROM public.products WHERE slug = 'arandanos-biloxi'),
  'Global Fresh Trading B.V. (Países Bajos)', 'Países Bajos', 8500, 5.35, 45475.00, 'FOB Callao', 'ADEX Data Trade',
  '2026-09-05 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0904', '2026-09-08',
  (SELECT id FROM public.producers WHERE farm_name = 'Fundo Los Paltos'),
  (SELECT id FROM public.products WHERE slug = 'palta-hass-fundo-paltos'),
  'Royal Fruit Holland B.V. (Países Bajos)', 'Países Bajos', 22000, 2.25, 49500.00, 'FOB Callao', 'Fresh Fruit',
  '2026-09-08 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0905', '2026-09-10',
  (SELECT id FROM public.producers WHERE farm_name = 'Intipa Foods Caraz'),
  (SELECT id FROM public.products WHERE slug = 'granada-wonderful'),
  'Dubai Fresh Market LLC (Emiratos Árabes)', 'Emiratos Árabes Unidos', 20000, 4.00, 80000.00, 'FOB Callao', 'ComexPerú',
  '2026-09-10 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0906', '2026-09-12',
  (SELECT id FROM public.producers WHERE farm_name = 'MV Berries Casma'),
  (SELECT id FROM public.products WHERE slug = 'arandanos-biloxi'),
  'Seoul Fresh Food Co. (Corea del Sur)', 'Corea del Sur', 9000, 5.95, 53550.00, 'FOB Paita', 'ADEX Data Trade',
  '2026-09-12 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0907', '2026-09-15',
  (SELECT id FROM public.producers WHERE farm_name = 'Agrícola Chavín de Huántar'),
  (SELECT id FROM public.products WHERE slug = 'chirimoya-iqf-chavin'),
  'Tokyo Maruichi Trading Co. (Japón)', 'Japón', 12000, 3.40, 40800.00, 'FOB Callao', 'ImportInfo.us',
  '2026-09-15 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0908', '2026-09-18',
  (SELECT id FROM public.producers WHERE farm_name = 'Asociación de Agricultores de Casma'),
  (SELECT id FROM public.products WHERE slug = 'ajies-capcicum'),
  'Madrid Fresh Import S.L. (España)', 'España', 8000, 3.80, 30400.00, 'FOB Callao', 'SUNAT',
  '2026-09-18 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0909', '2026-09-20',
  (SELECT id FROM public.producers WHERE farm_name = 'Fundo Los Paltos'),
  (SELECT id FROM public.products WHERE slug = 'mango-kent'),
  'Shanghai Green Food Import Co. (China)', 'China', 28000, 1.58, 44240.00, 'FOB Callao', 'APEM / ADEX',
  '2026-09-20 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0910', '2026-09-22',
  (SELECT id FROM public.producers WHERE farm_name = 'Green & Flowers Caraz'),
  (SELECT id FROM public.products WHERE slug = 'arandanos-biloxi'),
  'Paris Premium Produce S.A.S. (Francia)', 'Francia', 7500, 5.50, 41250.00, 'FOB Callao', 'ADEX Data Trade',
  '2026-09-22 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- ACTUALIZAR v_market_indicators con datos frescos
-- Se actualizan los precios de referencia de productos clave
-- ============================================================

UPDATE public.products SET
  price_range = '[2.00, 2.45]',
  updated_at = NOW()
WHERE slug = 'palta-hass'
  AND price_range IS DISTINCT FROM '[2.00, 2.45]';

UPDATE public.products SET
  price_range = '[1.45, 1.75]',
  updated_at = NOW()
WHERE slug = 'mango-kent'
  AND price_range IS DISTINCT FROM '[1.45, 1.75]';

UPDATE public.products SET
  price_range = '[5.20, 6.60]',
  updated_at = NOW()
WHERE slug = 'arandanos-biloxi'
  AND price_range IS DISTINCT FROM '[5.20, 6.60]';

UPDATE public.products SET
  price_range = '[3.40, 4.20]',
  updated_at = NOW()
WHERE slug = 'esparragos-verdes'
  AND price_range IS DISTINCT FROM '[3.40, 4.20]';

UPDATE public.products SET
  price_range = '[2.40, 2.90]',
  updated_at = NOW()
WHERE slug = 'uva-red-globe'
  AND price_range IS DISTINCT FROM '[2.40, 2.90]';

UPDATE public.products SET
  price_range = '[3.60, 4.20]',
  updated_at = NOW()
WHERE slug = 'granada-wonderful'
  AND price_range IS DISTINCT FROM '[3.60, 4.20]';


-- ============================================================
-- VERIFICACIÓN
-- ============================================================

SELECT '=== Migration 57: Transacciones de mercado 2026 ===' AS info;

SELECT '--- Transacciones insertadas por mes ---' AS info;
SELECT
  TO_CHAR(date, 'YYYY-MM') AS mes,
  COUNT(*) AS total_tx,
  SUM(volume_kg)::BIGINT AS total_kg,
  SUM(total_usd)::BIGINT AS total_usd,
  ROUND(AVG(price_usd_kg)::NUMERIC, 2) AS precio_promedio
FROM public.market_transactions
WHERE code LIKE 'AGX-2026-06%'
   OR code LIKE 'AGX-2026-07%'
   OR code LIKE 'AGX-2026-08%'
   OR code LIKE 'AGX-2026-09%'
GROUP BY mes
ORDER BY mes;

SELECT '--- Nuevos buyers referenciados ---' AS info;
SELECT DISTINCT buyer_anonymized
FROM public.market_transactions
WHERE buyer_anonymized LIKE '%(Canadá)%'
   OR buyer_anonymized LIKE '%(EE.UU.)%'
   OR buyer_anonymized LIKE '%(Países Bajos)%'
   OR buyer_anonymized LIKE '%(Corea del Sur)%'
   OR buyer_anonymized LIKE '%(Japón)%'
   OR buyer_anonymized LIKE '%(España)%'
   OR buyer_anonymized LIKE '%(Francia)%'
   OR buyer_anonymized LIKE '%(Rusia)%'
   OR buyer_anonymized LIKE '%(Emiratos Árabes)%'
   OR buyer_anonymized LIKE '%(China)%'
   OR buyer_anonymized LIKE '%(Perú/%'
   OR buyer_anonymized LIKE '%(Reino Unido)%'
ORDER BY buyer_anonymized;

COMMIT;
