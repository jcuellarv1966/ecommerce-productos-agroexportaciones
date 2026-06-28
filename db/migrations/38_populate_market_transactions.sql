-- ============================================================
-- Migration 38: Poblar market_transactions con datos mensuales
-- Período: Enero 2025 – Mayo 2026
-- Fuentes institucionales: MIDAGRI, Fresh Fruit, SUNAT,
--   ComexPerú, PROMPERÚ, Agrodataperu, SENASA
-- 
-- Los precios reflejan los valores FOB referenciales del
-- historial en product_price_history (migración 37).
-- Volúmenes, destinos y compradores son representativos de
-- los flujos reales de exportación de la región Áncash.
-- ============================================================

-- Cada bloque usa subconsultas para resolver UUIDs por slug y farm_name,
-- garantizando portabilidad entre entornos.

-- ============================================================
-- 2025-01
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2025-0101', '2025-01-10',
  (SELECT id FROM public.producers WHERE farm_name = 'Fundos Valle Fortaleza'),
  (SELECT id FROM public.products WHERE slug = 'palta-hass'),
  'Importador de Países Bajos', 'Países Bajos', 24000, 4.20, 100800.00, 'FOB Callao', 'Agromercado MIDAGRI',
  '2025-01-10 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2025-0102', '2025-01-15',
  (SELECT id FROM public.producers WHERE farm_name = 'Irrigación Casma - Sechín'),
  (SELECT id FROM public.products WHERE slug = 'mango-kent'),
  'Importador de EE.UU. (Este)', 'EE.UU.', 38000, 2.00, 76000.00, 'CIF Long Beach', 'ComexPerú',
  '2025-01-15 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2025-0103', '2025-01-20',
  (SELECT id FROM public.producers WHERE farm_name = 'Fundos Callejón de Huaylas'),
  (SELECT id FROM public.products WHERE slug = 'arandanos-biloxi'),
  'Importador de China', 'China', 4200, 6.10, 25620.00, 'FOB Paita', 'Fresh Fruit',
  '2025-01-20 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2025-0104', '2025-01-22',
  (SELECT id FROM public.producers WHERE farm_name = 'Fundos Huarmey'),
  (SELECT id FROM public.products WHERE slug = 'esparragos-verdes'),
  'Importador de Reino Unido', 'Reino Unido', 12000, 4.20, 50400.00, 'FOB Callao', 'Agromercado MIDAGRI',
  '2025-01-22 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- 2025-02
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2025-0201', '2025-02-05',
  (SELECT id FROM public.producers WHERE farm_name = 'Parcelas Andinas Conchucos'),
  (SELECT id FROM public.products WHERE slug = 'quinua-blanca'),
  'Importador de Alemania', 'Alemania', 18000, 4.55, 81900.00, 'FOB Callao', 'SUNAT',
  '2025-02-05 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2025-0202', '2025-02-12',
  (SELECT id FROM public.producers WHERE farm_name = 'Irrigación Casma - Sechín'),
  (SELECT id FROM public.products WHERE slug = 'mango-kent'),
  'Importador de Francia', 'Francia', 22000, 2.00, 44000.00, 'FOB Callao', 'ComexPerú',
  '2025-02-12 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2025-0203', '2025-02-18',
  (SELECT id FROM public.producers WHERE farm_name = 'Fincas Conchucos Alta'),
  (SELECT id FROM public.products WHERE slug = 'cafe-organico'),
  'Tostador alemán premium', 'Alemania', 8000, 6.30, 50400.00, 'FOB Callao', 'AgroAncash Directo',
  '2025-02-18 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2025-0204', '2025-02-25',
  (SELECT id FROM public.producers WHERE farm_name = 'Fundos Callejón de Huaylas'),
  (SELECT id FROM public.products WHERE slug = 'arandanos-biloxi'),
  'Importador de Hong Kong', 'Hong Kong', 3600, 5.90, 21240.00, 'FOB Paita', 'Fresh Fruit',
  '2025-02-25 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- 2025-03
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2025-0301', '2025-03-05',
  (SELECT id FROM public.producers WHERE farm_name = 'Fundos Valle Fortaleza'),
  (SELECT id FROM public.products WHERE slug = 'palta-hass'),
  'Importador de España', 'España', 28000, 4.00, 112000.00, 'FOB Callao', 'Agromercado MIDAGRI',
  '2025-03-05 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2025-0302', '2025-03-12',
  (SELECT id FROM public.producers WHERE farm_name = 'Asociación de Agricultores de Casma'),
  (SELECT id FROM public.products WHERE slug = 'ajies-capcicum'),
  'Importador de México', 'México', 8500, 3.10, 26350.00, 'FOB Callao', 'ComexPerú',
  '2025-03-12 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2025-0303', '2025-03-20',
  (SELECT id FROM public.producers WHERE farm_name = 'Fincas Conchucos Alta'),
  (SELECT id FROM public.products WHERE slug = 'cacao-fino'),
  'Chocolatería belga', 'Bélgica', 1200, 8.70, 10440.00, 'FOB Callao', 'AgroAncash Directo',
  '2025-03-20 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2025-0304', '2025-03-28',
  (SELECT id FROM public.producers WHERE farm_name = 'Fundos Huarmey'),
  (SELECT id FROM public.products WHERE slug = 'esparragos-verdes'),
  'Importador de EE.UU. (Oeste)', 'EE.UU.', 15000, 4.00, 60000.00, 'CIF Long Beach', 'SUNAT',
  '2025-03-28 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- 2025-04
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2025-0401', '2025-04-08',
  (SELECT id FROM public.producers WHERE farm_name = 'Parcelas Andinas Conchucos'),
  (SELECT id FROM public.products WHERE slug = 'chia-organica'),
  'Importador de EE.UU. (Healthy Foods)', 'EE.UU.', 14000, 5.00, 70000.00, 'FOB Callao', 'Agrodataperu',
  '2025-04-08 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2025-0402', '2025-04-15',
  (SELECT id FROM public.producers WHERE farm_name = 'Fundos Valle Fortaleza'),
  (SELECT id FROM public.products WHERE slug = 'palta-hass'),
  'Importador de Chile', 'Chile', 12000, 3.85, 46200.00, 'FOB Callao', 'ComexPerú',
  '2025-04-15 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2025-0403', '2025-04-22',
  (SELECT id FROM public.producers WHERE farm_name = 'Agrícola Chavín de Huántar'),
  (SELECT id FROM public.products WHERE slug = 'mango-kent-iqf-chavin'),
  'Importador de Japón', 'Japón', 9600, 2.85, 27360.00, 'CIF Yokohama', 'SUNAT',
  '2025-04-22 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2025-0404', '2025-04-28',
  (SELECT id FROM public.producers WHERE farm_name = 'Parcelas Andinas Corongo'),
  (SELECT id FROM public.products WHERE slug = 'maca-negra-organica'),
  'Importador de Japón (Salud Natural)', 'Japón', 1800, 11.80, 21240.00, 'FOB Callao', 'AgroAncash Directo',
  '2025-04-28 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- 2025-05
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2025-0501', '2025-05-06',
  (SELECT id FROM public.producers WHERE farm_name = 'Irrigación Casma - Sechín'),
  (SELECT id FROM public.products WHERE slug = 'mango-kent'),
  'Importador de Corea del Sur', 'Corea del Sur', 16000, 2.50, 40000.00, 'CIF Busan', 'ComexPerú',
  '2025-05-06 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2025-0502', '2025-05-14',
  (SELECT id FROM public.producers WHERE farm_name = 'Intipa Foods Caraz'),
  (SELECT id FROM public.products WHERE slug = 'arandano-fresco-intipa'),
  'Importador de Países Bajos', 'Países Bajos', 2400, 5.30, 12720.00, 'FOB Paita', 'Fresh Fruit',
  '2025-05-14 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2025-0503', '2025-05-20',
  (SELECT id FROM public.producers WHERE farm_name = 'Fincas Conchucos Alta'),
  (SELECT id FROM public.products WHERE slug = 'cafe-organico'),
  'Tostador italiano specialty', 'Italia', 5600, 6.60, 36960.00, 'FOB Callao', 'AgroAncash Directo',
  '2025-05-20 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2025-0504', '2025-05-26',
  (SELECT id FROM public.producers WHERE farm_name = 'Fundos Ediflor - Santa'),
  (SELECT id FROM public.products WHERE slug = 'maracuya'),
  'Procesador francés de jugos', 'Francia', 3200, 3.40, 10880.00, 'FOB Callao', 'Agromercado MIDAGRI',
  '2025-05-26 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- 2025-06
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2025-0601', '2025-06-04',
  (SELECT id FROM public.producers WHERE farm_name = 'Parcelas Andinas Conchucos'),
  (SELECT id FROM public.products WHERE slug = 'quinua-blanca'),
  'Importador de Canadá', 'Canadá', 14000, 4.75, 66500.00, 'FOB Callao', 'SUNAT',
  '2025-06-04 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2025-0602', '2025-06-10',
  (SELECT id FROM public.producers WHERE farm_name = 'Fundo Los Paltos'),
  (SELECT id FROM public.products WHERE slug = 'palta-hass-fundo-paltos'),
  'Importador de España y Francia', 'España · Francia', 18000, 3.80, 68400.00, 'FOB Callao', 'Agromercado MIDAGRI',
  '2025-06-10 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2025-0603', '2025-06-18',
  (SELECT id FROM public.producers WHERE farm_name = 'Berries del Callejón'),
  (SELECT id FROM public.products WHERE slug = 'frambuesa-fresca'),
  'Importador de EE.UU. (Fresh Berries)', 'EE.UU.', 1800, 11.00, 19800.00, 'CIF Miami', 'Fresh Fruit',
  '2025-06-18 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2025-0604', '2025-06-25',
  (SELECT id FROM public.producers WHERE farm_name = 'Fundo Valle de la Costa'),
  (SELECT id FROM public.products WHERE slug = 'palta-hass-organica-valle'),
  'Importador de Países Bajos (Orgánico)', 'Países Bajos', 20000, 3.80, 76000.00, 'FOB Callao', 'PROMPERÚ',
  '2025-06-25 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- 2025-07
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2025-0701', '2025-07-02',
  (SELECT id FROM public.producers WHERE farm_name = 'Fundos Callejón de Huaylas'),
  (SELECT id FROM public.products WHERE slug = 'arandanos-biloxi'),
  'Importador de Reino Unido', 'Reino Unido', 5200, 6.80, 35360.00, 'FOB Paita', 'Fresh Fruit',
  '2025-07-02 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2025-0702', '2025-07-09',
  (SELECT id FROM public.producers WHERE farm_name = 'Agrícola Chavín de Huántar'),
  (SELECT id FROM public.products WHERE slug = 'palta-hass-congelada-chavin'),
  'Procesador de alimentos EE.UU.', 'EE.UU.', 14000, 4.50, 63000.00, 'CIF Long Beach', 'ComexPerú',
  '2025-07-09 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2025-0703', '2025-07-16',
  (SELECT id FROM public.producers WHERE farm_name = 'Green & Flowers Caraz'),
  (SELECT id FROM public.products WHERE slug = 'hortalizas-organicas-mixtas'),
  'Importador de Suiza', 'Suiza', 6500, 4.50, 29250.00, 'FOB Callao', 'PROMPERÚ',
  '2025-07-16 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2025-0704', '2025-07-23',
  (SELECT id FROM public.producers WHERE farm_name = 'Intipa Foods Caraz'),
  (SELECT id FROM public.products WHERE slug = 'granada-wonderful'),
  'Importador de Rusia', 'Rusia', 22000, 3.60, 79200.00, 'FOB Callao', 'Agromercado MIDAGRI',
  '2025-07-23 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- 2025-08
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2025-0801', '2025-08-05',
  (SELECT id FROM public.producers WHERE farm_name = 'Fundos Huarmey'),
  (SELECT id FROM public.products WHERE slug = 'esparragos-verdes'),
  'Importador de Países Bajos', 'Países Bajos', 18000, 3.60, 64800.00, 'FOB Callao', 'SUNAT',
  '2025-08-05 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2025-0802', '2025-08-13',
  (SELECT id FROM public.producers WHERE farm_name = 'Complejo Agroindustrial Huarmey'),
  (SELECT id FROM public.products WHERE slug = 'arandano-fresco-huarmey'),
  'Importador de China (Premium)', 'China', 3800, 8.00, 30400.00, 'FOB Paita', 'Fresh Fruit',
  '2025-08-13 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2025-0803', '2025-08-20',
  (SELECT id FROM public.producers WHERE farm_name = 'Parcelas Andinas Corongo'),
  (SELECT id FROM public.products WHERE slug = 'chia-negra-andina'),
  'Importador de Australia', 'Australia', 8500, 5.45, 46325.00, 'CIF Sydney', 'Agrodataperu',
  '2025-08-20 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2025-0804', '2025-08-27',
  (SELECT id FROM public.producers WHERE farm_name = 'Asociación de Agricultores de Casma'),
  (SELECT id FROM public.products WHERE slug = 'uva-red-globe'),
  'Importador de Tailandia', 'Tailandia', 28000, 2.60, 72800.00, 'CIF Laem Chabang', 'ComexPerú',
  '2025-08-27 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- 2025-09
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2025-0901', '2025-09-03',
  (SELECT id FROM public.producers WHERE farm_name = 'Fundos Andinos Sihuas'),
  (SELECT id FROM public.products WHERE slug = 'quinua-roja-organica'),
  'Importador de Francia (Orgánico)', 'Francia', 8500, 5.40, 45900.00, 'FOB Callao', 'PROMPERÚ',
  '2025-09-03 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2025-0902', '2025-09-10',
  (SELECT id FROM public.producers WHERE farm_name = 'Fundos Callejón de Huaylas'),
  (SELECT id FROM public.products WHERE slug = 'arandanos-biloxi'),
  'Importador de Japón (Premium)', 'Japón', 4800, 8.00, 38400.00, 'CIF Kobe', 'Fresh Fruit',
  '2025-09-10 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2025-0903', '2025-09-17',
  (SELECT id FROM public.producers WHERE farm_name = 'Finca Cafetalera Marañón'),
  (SELECT id FROM public.products WHERE slug = 'cafe-arabigo-maranon'),
  'Tostador specialty de Seattle', 'EE.UU.', 4200, 7.20, 30240.00, 'FOB Callao', 'AgroAncash Directo',
  '2025-09-17 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2025-0904', '2025-09-24',
  (SELECT id FROM public.producers WHERE farm_name = 'Morandina Caraz'),
  (SELECT id FROM public.products WHERE slug = 'aguaymanto'),
  'Importador de Países Bajos (Superfoods)', 'Países Bajos', 2800, 6.40, 17920.00, 'FOB Callao', 'Agrodataperu',
  '2025-09-24 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- 2025-10
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2025-1001', '2025-10-01',
  (SELECT id FROM public.producers WHERE farm_name = 'Planta Agroindustrial Santa'),
  (SELECT id FROM public.products WHERE slug = 'mango-kent-iqf'),
  'Procesador de alimentos EE.UU.', 'EE.UU.', 22000, 2.85, 62700.00, 'CIF Long Beach', 'ComexPerú',
  '2025-10-01 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2025-1002', '2025-10-08',
  (SELECT id FROM public.producers WHERE farm_name = 'Fundos Valle Fortaleza'),
  (SELECT id FROM public.products WHERE slug = 'palta-hass'),
  'Importador de Reino Unido', 'Reino Unido', 32000, 3.70, 118400.00, 'FOB Callao', 'Agromercado MIDAGRI',
  '2025-10-08 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2025-1003', '2025-10-15',
  (SELECT id FROM public.producers WHERE farm_name = 'Intipa Foods Caraz'),
  (SELECT id FROM public.products WHERE slug = 'limon-tahiti'),
  'Importador de EE.UU. (Jugos)', 'EE.UU.', 16000, 1.90, 30400.00, 'FOB Callao', 'SUNAT',
  '2025-10-15 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2025-1004', '2025-10-22',
  (SELECT id FROM public.producers WHERE farm_name = 'Fundo Aguacate Andino'),
  (SELECT id FROM public.products WHERE slug = 'palta-hass-organica-andina'),
  'Importador de Francia (Orgánico)', 'Francia', 14000, 4.15, 58100.00, 'FOB Callao', 'PROMPERÚ',
  '2025-10-22 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- 2025-11
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2025-1101', '2025-11-05',
  (SELECT id FROM public.producers WHERE farm_name = 'Parcelas Andinas Conchucos'),
  (SELECT id FROM public.products WHERE slug = 'quinua-blanca'),
  'Importador de Reino Unido', 'Reino Unido', 12000, 4.95, 59400.00, 'FOB Callao', 'SUNAT',
  '2025-11-05 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2025-1102', '2025-11-12',
  (SELECT id FROM public.producers WHERE farm_name = 'Agrícola Chavín de Huántar'),
  (SELECT id FROM public.products WHERE slug = 'arandano-iqf-chavin'),
  'Procesador de alimentos Canadá', 'Canadá', 6000, 6.80, 40800.00, 'FOB Paita', 'ComexPerú',
  '2025-11-12 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2025-1103', '2025-11-19',
  (SELECT id FROM public.producers WHERE farm_name = 'Fundos Huarmey'),
  (SELECT id FROM public.products WHERE slug = 'esparragos-verdes'),
  'Importador de España', 'España', 10000, 3.85, 38500.00, 'FOB Callao', 'Agromercado MIDAGRI',
  '2025-11-19 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2025-1104', '2025-11-26',
  (SELECT id FROM public.producers WHERE farm_name = 'Fincas Conchucos Alta'),
  (SELECT id FROM public.products WHERE slug = 'cacao-fino-aroma-maranon'),
  'Chocolatería suiza premium', 'Suiza', 800, 9.50, 7600.00, 'FOB Callao', 'AgroAncash Directo',
  '2025-11-26 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- 2025-12
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2025-1201', '2025-12-03',
  (SELECT id FROM public.producers WHERE farm_name = 'Irrigación Casma - Sechín'),
  (SELECT id FROM public.products WHERE slug = 'mango-kent'),
  'Importador de Japón', 'Japón', 12000, 2.00, 24000.00, 'CIF Yokohama', 'ComexPerú',
  '2025-12-03 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2025-1202', '2025-12-10',
  (SELECT id FROM public.producers WHERE farm_name = 'Fundos Callejón de Huaylas'),
  (SELECT id FROM public.products WHERE slug = 'arandanos-biloxi'),
  'Importador de Taiwán', 'Taiwán', 3200, 7.40, 23680.00, 'FOB Paita', 'Fresh Fruit',
  '2025-12-10 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2025-1203', '2025-12-17',
  (SELECT id FROM public.producers WHERE farm_name = 'Parcelas Andinas Conchucos'),
  (SELECT id FROM public.products WHERE slug = 'chia-organica'),
  'Importador de Alemania (Bio)', 'Alemania', 10000, 5.20, 52000.00, 'FOB Callao', 'Agrodataperu',
  '2025-12-17 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2025-1204', '2025-12-22',
  (SELECT id FROM public.producers WHERE farm_name = 'Morandina Caraz'),
  (SELECT id FROM public.products WHERE slug = 'zarzamora'),
  'Importador de EE.UU. (Berries)', 'EE.UU.', 2400, 8.50, 20400.00, 'CIF Miami', 'Fresh Fruit',
  '2025-12-22 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- 2026-01 (parcial: los seeds existentes AGX-2026-0118 ya están)
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0102', '2026-01-08',
  (SELECT id FROM public.producers WHERE farm_name = 'Fundos Valle Fortaleza'),
  (SELECT id FROM public.products WHERE slug = 'palta-hass'),
  'Importador de Países Bajos', 'Países Bajos', 30000, 3.85, 115500.00, 'FOB Callao', 'Agromercado MIDAGRI',
  '2026-01-08 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0103', '2026-01-14',
  (SELECT id FROM public.producers WHERE farm_name = 'Fundos Huarmey'),
  (SELECT id FROM public.products WHERE slug = 'esparragos-verdes'),
  'Importador de EE.UU. (Costco)', 'EE.UU.', 24000, 3.80, 91200.00, 'CIF Long Beach', 'SUNAT',
  '2026-01-14 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0104', '2026-01-25',
  (SELECT id FROM public.producers WHERE farm_name = 'Intipa Foods Caraz'),
  (SELECT id FROM public.products WHERE slug = 'granada-wonderful'),
  'Importador de Países Bajos', 'Países Bajos', 18000, 3.80, 68400.00, 'FOB Callao', 'Agromercado MIDAGRI',
  '2026-01-25 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0105', '2026-01-28',
  (SELECT id FROM public.producers WHERE farm_name = 'Finca Cafetalera Marañón'),
  (SELECT id FROM public.products WHERE slug = 'cacao-fino-aroma-maranon'),
  'Chocolatería francesa premium', 'Francia', 600, 9.50, 5700.00, 'FOB Callao', 'AgroAncash Directo',
  '2026-01-28 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- 2026-02
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0202', '2026-02-04',
  (SELECT id FROM public.producers WHERE farm_name = 'Fundos Valle Fortaleza'),
  (SELECT id FROM public.products WHERE slug = 'palta-hass'),
  'Importador de España', 'España', 22000, 3.85, 84700.00, 'FOB Callao', 'Agromercado MIDAGRI',
  '2026-02-04 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0203', '2026-02-12',
  (SELECT id FROM public.producers WHERE farm_name = 'Parcelas Andinas Conchucos'),
  (SELECT id FROM public.products WHERE slug = 'quinua-blanca'),
  'Importador de Italia (Orgánico)', 'Italia', 10000, 4.95, 49500.00, 'FOB Callao', 'PROMPERÚ',
  '2026-02-12 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0204', '2026-02-18',
  (SELECT id FROM public.producers WHERE farm_name = 'Agrícola Chavín de Huántar'),
  (SELECT id FROM public.products WHERE slug = 'fresa-iqf-chavin'),
  'Procesador de yogurt EE.UU.', 'EE.UU.', 15000, 3.50, 52500.00, 'CIF Long Beach', 'ComexPerú',
  '2026-02-18 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0205', '2026-02-25',
  (SELECT id FROM public.producers WHERE farm_name = 'Fundos Andinos Sihuas'),
  (SELECT id FROM public.products WHERE slug = 'kiwicha-organica'),
  'Importador de Alemania (Superfoods)', 'Alemania', 4800, 4.75, 22800.00, 'FOB Callao', 'Agrodataperu',
  '2026-02-25 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- 2026-03
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0302', '2026-03-04',
  (SELECT id FROM public.producers WHERE farm_name = 'Irrigación Casma - Sechín'),
  (SELECT id FROM public.products WHERE slug = 'mango-kent'),
  'Importador de Países Bajos', 'Países Bajos', 25000, 2.20, 55000.00, 'FOB Callao', 'ComexPerú',
  '2026-03-04 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0303', '2026-03-11',
  (SELECT id FROM public.producers WHERE farm_name = 'Berries del Callejón'),
  (SELECT id FROM public.products WHERE slug = 'frambuesa-fresca'),
  'Importador de Canadá', 'Canadá', 2200, 11.00, 24200.00, 'CIF Vancouver', 'Fresh Fruit',
  '2026-03-11 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0304', '2026-03-19',
  (SELECT id FROM public.producers WHERE farm_name = 'Fundo Mango Valley'),
  (SELECT id FROM public.products WHERE slug = 'mango-kent-ht-casma'),
  'Importador de Japón (HT)', 'Japón', 18000, 2.35, 42300.00, 'CIF Yokohama', 'SENASA',
  '2026-03-19 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0305', '2026-03-25',
  (SELECT id FROM public.producers WHERE farm_name = 'Parcelas Andinas Corongo'),
  (SELECT id FROM public.products WHERE slug = 'maca-negra-organica'),
  'Importador de Alemania (Naturprodukte)', 'Alemania', 1400, 12.50, 17500.00, 'FOB Callao', 'AgroAncash Directo',
  '2026-03-25 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- 2026-04
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0402', '2026-04-02',
  (SELECT id FROM public.producers WHERE farm_name = 'Fundos Valle Fortaleza'),
  (SELECT id FROM public.products WHERE slug = 'palta-hass'),
  'Importador de Francia', 'Francia', 26000, 3.85, 100100.00, 'FOB Callao', 'Agromercado MIDAGRI',
  '2026-04-02 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0403', '2026-04-09',
  (SELECT id FROM public.producers WHERE farm_name = 'Complejo Agroindustrial Huarmey'),
  (SELECT id FROM public.products WHERE slug = 'esparrago-verde-huarmey'),
  'Importador de Reino Unido', 'Reino Unido', 8500, 4.30, 36550.00, 'FOB Callao', 'SUNAT',
  '2026-04-09 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0404', '2026-04-16',
  (SELECT id FROM public.producers WHERE farm_name = 'Asociación de Agricultores de Casma'),
  (SELECT id FROM public.products WHERE slug = 'ajies-capcicum'),
  'Importador de España (Piquillo)', 'España', 6500, 2.90, 18850.00, 'FOB Callao', 'ComexPerú',
  '2026-04-16 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0405', '2026-04-23',
  (SELECT id FROM public.producers WHERE farm_name = 'Parcelas Río Allmay - Pamparomás'),
  (SELECT id FROM public.products WHERE slug = 'frambuesa-organica'),
  'Importador de Países Bajos (Orgánico)', 'Países Bajos', 1800, 8.50, 15300.00, 'FOB Callao', 'Fresh Fruit',
  '2026-04-23 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- 2026-05
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0502', '2026-05-07',
  (SELECT id FROM public.producers WHERE farm_name = 'Irrigación Casma - Sechín'),
  (SELECT id FROM public.products WHERE slug = 'mango-kent'),
  'Importador de Francia', 'Francia', 18000, 2.20, 39600.00, 'FOB Callao', 'ComexPerú',
  '2026-05-07 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0503', '2026-05-14',
  (SELECT id FROM public.producers WHERE farm_name = 'Fincas Conchucos Alta'),
  (SELECT id FROM public.products WHERE slug = 'cafe-organico'),
  'Tostador specialty de Londres', 'Reino Unido', 7200, 6.80, 48960.00, 'FOB Callao', 'AgroAncash Directo',
  '2026-05-14 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0504', '2026-05-20',
  (SELECT id FROM public.producers WHERE farm_name = 'Intipa Foods Caraz'),
  (SELECT id FROM public.products WHERE slug = 'frejol-fresco'),
  'Importador de Francia (Fine Foods)', 'Francia', 12000, 3.80, 45600.00, 'FOB Callao', 'Agromercado MIDAGRI',
  '2026-05-20 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0505', '2026-05-28',
  (SELECT id FROM public.producers WHERE farm_name = 'Fundos Huarmey'),
  (SELECT id FROM public.products WHERE slug = 'esparragos-verdes'),
  'Importador de Países Bajos', 'Países Bajos', 20000, 3.80, 76000.00, 'FOB Callao', 'SUNAT',
  '2026-05-28 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- Verificación
-- ============================================================
SELECT 'market_transactions (38_populate)' AS tbl, COUNT(*) AS total FROM public.market_transactions;
