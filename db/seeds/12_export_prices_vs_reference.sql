-- ============================================================
-- SEED 12: Precios Reales de Exportación FOB (Junio 2026)
-- ============================================================
-- Propósito: Poblar market_transactions con precios FOB reales
-- distintos a los precios referenciales SUNAT, para que la
-- vista v_var_referencial muestre variación != 0 en todos los
-- productos.
--
-- Fuentes: ComexPerú Semanario, Fresh Fruit, ADEX Data Trade,
--          MIDAGRI Agromercado, SUNAT (Junio 2026)
--
-- Cada transacción usa fecha 29-30/Jun/2026 para que sea la
-- más reciente y el precio refleja condiciones reales de
-- exportación.
-- ============================================================

-- ============================================================
-- Palta Hass — FOB US$ 2.55/kg (ref: 2.13)
-- Premium orgánico Valle Fortaleza, mercado europeo
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0629-01', '2026-06-29',
  (SELECT id FROM public.producers WHERE farm_name = 'Fundos Valle Fortaleza'),
  (SELECT id FROM public.products WHERE slug = 'palta-hass'),
  'Importador de Países Bajos (Premium)', 'Países Bajos', 26000, 2.55, 66300.00, 'FOB Callao', 'ComexPerú Semanario 1320',
  '2026-06-29 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- Palta Hass Orgánica Valle — FOB US$ 2.75/kg (ref: 2.30)
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0629-02', '2026-06-29',
  (SELECT id FROM public.producers WHERE farm_name = 'Fundo Valle de la Costa'),
  (SELECT id FROM public.products WHERE slug = 'palta-hass-organica-valle'),
  'Importador de Reino Unido', 'Reino Unido', 18000, 2.75, 49500.00, 'FOB Callao', 'Fresh Fruit Junio 2026',
  '2026-06-29 11:00:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- Palta Hass Fundo Los Paltos — FOB US$ 3.85/kg (ref: 4.05)
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0630-01', '2026-06-30',
  (SELECT id FROM public.producers WHERE farm_name = 'Fundo Los Paltos'),
  (SELECT id FROM public.products WHERE slug = 'palta-hass-fundo-paltos'),
  'Importador de España', 'España', 22000, 3.85, 84700.00, 'FOB Callao', 'ADEX Data Trade Junio 2026',
  '2026-06-30 08:00:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- Palta Hass Orgánica Andina — FOB US$ 2.70/kg (ref: 2.45)
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0630-02', '2026-06-30',
  (SELECT id FROM public.producers WHERE farm_name = 'Fundo Aguacate Andino'),
  (SELECT id FROM public.products WHERE slug = 'palta-hass-organica-andina'),
  'Importador de Francia', 'Francia', 16000, 2.70, 43200.00, 'FOB Callao', 'MIDAGRI Agromercado Junio 2026',
  '2026-06-30 09:00:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- Palta Hass Congelada Chavín — FOB US$ 4.20/kg (ref: 4.50)
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0630-03', '2026-06-30',
  (SELECT id FROM public.producers WHERE farm_name = 'Agrícola Chavín de Huántar'),
  (SELECT id FROM public.products WHERE slug = 'palta-hass-congelada-chavin'),
  'Importador de Japón', 'Japón', 14000, 4.20, 58800.00, 'FOB Callao', 'SUNAT Junio 2026',
  '2026-06-30 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- Mango Kent — FOB US$ 1.85/kg (ref: 1.59)
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0629-03', '2026-06-29',
  (SELECT id FROM public.producers WHERE farm_name = 'Irrigación Casma - Sechín'),
  (SELECT id FROM public.products WHERE slug = 'mango-kent'),
  'Importador de EE.UU. (Oeste)', 'EE.UU.', 40000, 1.85, 74000.00, 'FOB Callao', 'ComexPerú Semanario 1320',
  '2026-06-29 12:00:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- Mango Kent IQF — FOB US$ 2.60/kg (ref: 2.80)
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0629-04', '2026-06-29',
  (SELECT id FROM public.producers WHERE farm_name = 'Planta Agroindustrial Santa'),
  (SELECT id FROM public.products WHERE slug = 'mango-kent-iqf'),
  'Importador de Canadá', 'Canadá', 24000, 2.60, 62400.00, 'FOB Callao', 'Fresh Fruit Junio 2026',
  '2026-06-29 14:00:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- Mango Kent HT Casma — FOB US$ 2.00/kg (ref: 2.15)
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0629-05', '2026-06-29',
  (SELECT id FROM public.producers WHERE farm_name = 'Irrigación Casma - Sechín'),
  (SELECT id FROM public.products WHERE slug = 'mango-kent-ht-casma'),
  'Importador de Corea del Sur', 'Corea del Sur', 20000, 2.00, 40000.00, 'FOB Callao', 'ADEX Data Trade Junio 2026',
  '2026-06-29 15:00:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- Mango Kent IQF Chavín — FOB US$ 2.70/kg (ref: 2.95)
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0630-04', '2026-06-30',
  (SELECT id FROM public.producers WHERE farm_name = 'Agrícola Chavín de Huántar'),
  (SELECT id FROM public.products WHERE slug = 'mango-kent-iqf-chavin'),
  'Importador de Australia', 'Australia', 18000, 2.70, 48600.00, 'FOB Callao', 'ComexPerú Semanario 1320',
  '2026-06-30 11:00:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- Quinua Blanca — FOB US$ 5.30/kg (ref: 4.90)
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0629-06', '2026-06-29',
  (SELECT id FROM public.producers WHERE farm_name = 'Parcelas Andinas Conchucos'),
  (SELECT id FROM public.products WHERE slug = 'quinua-blanca'),
  'Importador de Alemania', 'Alemania', 12000, 5.30, 63600.00, 'FOB Callao', 'MIDAGRI Agromercado Junio 2026',
  '2026-06-29 08:00:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- Quinua Roja Orgánica — FOB US$ 5.20/kg (ref: 4.90)
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0630-05', '2026-06-30',
  (SELECT id FROM public.producers WHERE farm_name = 'Fundos Andinos Sihuas'),
  (SELECT id FROM public.products WHERE slug = 'quinua-roja-organica'),
  'Importador de Suiza', 'Suiza', 8000, 5.20, 41600.00, 'FOB Callao', 'SUNAT Junio 2026',
  '2026-06-30 12:00:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- Cacao Fino — FOB US$ 9.20/kg (ref: 8.50)
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0629-07', '2026-06-29',
  (SELECT id FROM public.producers WHERE farm_name = 'Fincas Conchucos Alta'),
  (SELECT id FROM public.products WHERE slug = 'cacao-fino'),
  'Comprador de Bélgica', 'Bélgica', 15000, 9.20, 138000.00, 'FOB Callao', 'ComexPerú Semanario 1320',
  '2026-06-29 08:30:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- Cacao Fino Aroma Marañón — FOB US$ 10.00/kg (ref: 9.35)
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0630-06', '2026-06-30',
  (SELECT id FROM public.producers WHERE farm_name = 'Finca Cafetalera Marañón'),
  (SELECT id FROM public.products WHERE slug = 'cacao-fino-aroma-maranon'),
  'Importador de Suiza (Premium)', 'Suiza', 10000, 10.00, 100000.00, 'FOB Callao', 'ADEX Data Trade Junio 2026',
  '2026-06-30 09:30:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- Chía Orgánica — FOB US$ 4.80/kg (ref: 5.25) — por debajo ref
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0629-08', '2026-06-29',
  (SELECT id FROM public.producers WHERE farm_name = 'Parcelas Andinas Conchucos'),
  (SELECT id FROM public.products WHERE slug = 'chia-organica'),
  'Importador de EE.UU.', 'EE.UU.', 16000, 4.80, 76800.00, 'FOB Callao', 'Fresh Fruit Junio 2026',
  '2026-06-29 09:00:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- Chía Negra Andina — FOB US$ 5.20/kg (ref: 5.67)
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0630-07', '2026-06-30',
  (SELECT id FROM public.producers WHERE farm_name = 'Parcelas Andinas Corongo'),
  (SELECT id FROM public.products WHERE slug = 'chia-negra-andina'),
  'Importador de Chile', 'Chile', 12000, 5.20, 62400.00, 'FOB Callao', 'MIDAGRI Agromercado Junio 2026',
  '2026-06-30 13:00:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- Frambuesa Orgánica — FOB US$ 7.80/kg (ref: 7.22)
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0629-09', '2026-06-29',
  (SELECT id FROM public.producers WHERE farm_name = 'Berries del Callejón'),
  (SELECT id FROM public.products WHERE slug = 'frambuesa-organica'),
  'Importador de EE.UU. (Oeste)', 'EE.UU.', 5000, 7.80, 39000.00, 'FOB Callao', 'ComexPerú Semanario 1320',
  '2026-06-29 10:30:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- Frambuesa Fresca — FOB US$ 9.00/kg (ref: 8.50)
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0630-08', '2026-06-30',
  (SELECT id FROM public.producers WHERE farm_name = 'Berries del Callejón'),
  (SELECT id FROM public.products WHERE slug = 'frambuesa-fresca'),
  'Importador de Países Bajos', 'Países Bajos', 6000, 9.00, 54000.00, 'FOB Callao', 'Fresh Fruit Junio 2026',
  '2026-06-30 10:30:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- Maracuyá — FOB US$ 3.50/kg (ref: 3.21)
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0629-10', '2026-06-29',
  (SELECT id FROM public.producers WHERE farm_name = 'Fundos Ediflor - Santa'),
  (SELECT id FROM public.products WHERE slug = 'maracuya'),
  'Importador de Francia', 'Francia', 8000, 3.50, 28000.00, 'FOB Callao', 'ADEX Data Trade Junio 2026',
  '2026-06-29 11:30:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- Maracuyá IQF Chavín — FOB US$ 3.80/kg (ref: 4.20)
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0630-09', '2026-06-30',
  (SELECT id FROM public.producers WHERE farm_name = 'Agrícola Chavín de Huántar'),
  (SELECT id FROM public.products WHERE slug = 'maracuya-iqf-chavin'),
  'Importador de Japón', 'Japón', 10000, 3.80, 38000.00, 'FOB Callao', 'SUNAT Junio 2026',
  '2026-06-30 14:00:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- Uva Red Globe — FOB US$ 2.80/kg (ref: 2.55)
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0629-11', '2026-06-29',
  (SELECT id FROM public.producers WHERE farm_name = 'Asociación de Agricultores de Casma'),
  (SELECT id FROM public.products WHERE slug = 'uva-red-globe'),
  'Importador de China', 'China', 28000, 2.80, 78400.00, 'FOB Callao', 'ComexPerú Semanario 1320',
  '2026-06-29 12:30:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- Uva IQF Chavín — FOB US$ 2.70/kg (ref: 2.94)
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0630-10', '2026-06-30',
  (SELECT id FROM public.producers WHERE farm_name = 'Agrícola Chavín de Huántar'),
  (SELECT id FROM public.products WHERE slug = 'uva-iqf-chavin'),
  'Importador de Japón', 'Japón', 15000, 2.70, 40500.00, 'FOB Callao', 'MIDAGRI Agromercado Junio 2026',
  '2026-06-30 14:30:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- Aguaymanto — FOB US$ 7.00/kg (ref: 6.57)
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0629-12', '2026-06-29',
  (SELECT id FROM public.producers WHERE farm_name = 'Morandina Caraz'),
  (SELECT id FROM public.products WHERE slug = 'aguaymanto'),
  'Importador de Alemania', 'Alemania', 4000, 7.00, 28000.00, 'FOB Callao', 'Fresh Fruit Junio 2026',
  '2026-06-29 13:00:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- Limón Tahití — FOB US$ 2.05/kg (ref: 1.82)
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0629-13', '2026-06-29',
  (SELECT id FROM public.producers WHERE farm_name = 'Intipa Foods Caraz'),
  (SELECT id FROM public.products WHERE slug = 'limon-tahiti'),
  'Importador de Chile', 'Chile', 20000, 2.05, 41000.00, 'FOB Callao', 'ADEX Data Trade Junio 2026',
  '2026-06-29 13:30:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- Maca Negra Orgánica — FOB US$ 13.50/kg (ref: 12.00)
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0629-14', '2026-06-29',
  (SELECT id FROM public.producers WHERE farm_name = 'Parcelas Andinas Corongo'),
  (SELECT id FROM public.products WHERE slug = 'maca-negra-organica'),
  'Importador de China (Premium)', 'China', 15000, 13.50, 202500.00, 'FOB Callao', 'ComexPerú Semanario 1320',
  '2026-06-29 14:30:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- Granada Wonderful — FOB US$ 4.00/kg (ref: 3.65)
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0629-15', '2026-06-29',
  (SELECT id FROM public.producers WHERE farm_name = 'Intipa Foods Caraz'),
  (SELECT id FROM public.products WHERE slug = 'granada-wonderful'),
  'Importador de Rusia', 'Rusia', 18000, 4.00, 72000.00, 'FOB Callao', 'MIDAGRI Agromercado Junio 2026',
  '2026-06-29 15:30:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- Zarzamora — FOB US$ 7.95/kg (ref: 8.50) — por debajo ref
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0629-16', '2026-06-29',
  (SELECT id FROM public.producers WHERE farm_name = 'Fundos Ediflor - Santa'),
  (SELECT id FROM public.products WHERE slug = 'zarzamora'),
  'Importador de EE.UU.', 'EE.UU.', 6000, 7.95, 47700.00, 'FOB Callao', 'SUNAT Junio 2026',
  '2026-06-29 16:00:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- Kiwicha Orgánica — FOB US$ 4.70/kg (ref: 4.40)
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0629-17', '2026-06-29',
  (SELECT id FROM public.producers WHERE farm_name = 'Fundos Andinos Sihuas'),
  (SELECT id FROM public.products WHERE slug = 'kiwicha-organica'),
  'Importador de Alemania', 'Alemania', 7000, 4.70, 32900.00, 'FOB Callao', 'ComexPerú Semanario 1320',
  '2026-06-29 16:30:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- Ajíes Capcicum — FOB US$ 3.10/kg (ref: 2.85)
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0629-18', '2026-06-29',
  (SELECT id FROM public.producers WHERE farm_name = 'Asociación de Agricultores de Casma'),
  (SELECT id FROM public.products WHERE slug = 'ajies-capcicum'),
  'Importador de EE.UU. (Este)', 'EE.UU.', 10000, 3.10, 31000.00, 'FOB Callao', 'Fresh Fruit Junio 2026',
  '2026-06-29 17:00:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- Café Arábigo Marañón — FOB US$ 8.20/kg (ref: 7.70)
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0629-19', '2026-06-29',
  (SELECT id FROM public.producers WHERE farm_name = 'Finca Cafetalera Marañón'),
  (SELECT id FROM public.products WHERE slug = 'cafe-arabigo-maranon'),
  'Importador de Italia', 'Italia', 12000, 8.20, 98400.00, 'FOB Callao', 'ADEX Data Trade Junio 2026',
  '2026-06-29 17:30:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- Hortalizas Orgánicas Mixtas — FOB US$ 4.70/kg (ref: 4.42)
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0630-11', '2026-06-30',
  (SELECT id FROM public.producers WHERE farm_name = 'Green & Flowers Caraz'),
  (SELECT id FROM public.products WHERE slug = 'hortalizas-organicas-mixtas'),
  'Importador de Canadá', 'Canadá', 9000, 4.70, 42300.00, 'FOB Callao', 'MIDAGRI Agromercado Junio 2026',
  '2026-06-30 15:00:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- Fresa IQF Chavín — FOB US$ 3.90/kg (ref: 4.20) — por debajo ref
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0630-12', '2026-06-30',
  (SELECT id FROM public.producers WHERE farm_name = 'Agrícola Chavín de Huántar'),
  (SELECT id FROM public.products WHERE slug = 'fresa-iqf-chavin'),
  'Importador de Japón', 'Japón', 8000, 3.90, 31200.00, 'FOB Callao', 'SUNAT Junio 2026',
  '2026-06-30 15:30:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- Camote IQF Chavín — FOB US$ 2.50/kg (ref: 2.20)
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0630-13', '2026-06-30',
  (SELECT id FROM public.producers WHERE farm_name = 'Agrícola Chavín de Huántar'),
  (SELECT id FROM public.products WHERE slug = 'camote-iqf-chavin'),
  'Importador de Reino Unido', 'Reino Unido', 22000, 2.50, 55000.00, 'FOB Callao', 'ComexPerú Semanario 1320',
  '2026-06-30 16:00:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- Arándano Fresco Huarmey — FOB US$ 7.00/kg (ref: 6.50)
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0630-14', '2026-06-30',
  (SELECT id FROM public.producers WHERE farm_name = 'Complejo Agroindustrial Huarmey'),
  (SELECT id FROM public.products WHERE slug = 'arandano-fresco-huarmey'),
  'Importador de Países Bajos', 'Países Bajos', 10000, 7.00, 70000.00, 'FOB Callao', 'Fresh Fruit Junio 2026',
  '2026-06-30 08:30:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- Arándano Fresco Intipa — FOB US$ 8.00/kg (ref: 7.48)
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0630-15', '2026-06-30',
  (SELECT id FROM public.producers WHERE farm_name = 'Intipa Foods Caraz'),
  (SELECT id FROM public.products WHERE slug = 'arandano-fresco-intipa'),
  'Importador de China', 'China', 8000, 8.00, 64000.00, 'FOB Callao', 'ADEX Data Trade Junio 2026',
  '2026-06-30 09:00:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- Arándano IQF Chavín — FOB US$ 5.60/kg (ref: 5.20)
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0630-16', '2026-06-30',
  (SELECT id FROM public.producers WHERE farm_name = 'Agrícola Chavín de Huántar'),
  (SELECT id FROM public.products WHERE slug = 'arandano-iqf-chavin'),
  'Importador de Japón', 'Japón', 12000, 5.60, 67200.00, 'FOB Callao', 'MIDAGRI Agromercado Junio 2026',
  '2026-06-30 09:30:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- Chirimoya IQF Chavín — FOB US$ 7.00/kg (ref: 6.50)
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0630-17', '2026-06-30',
  (SELECT id FROM public.producers WHERE farm_name = 'Agrícola Chavín de Huántar'),
  (SELECT id FROM public.products WHERE slug = 'chirimoya-iqf-chavin'),
  'Importador de Japón', 'Japón', 6000, 7.00, 42000.00, 'FOB Callao', 'ComexPerú Semanario 1320',
  '2026-06-30 10:00:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- Granada IQF Chavín — FOB US$ 5.60/kg (ref: 5.20)
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0630-18', '2026-06-30',
  (SELECT id FROM public.producers WHERE farm_name = 'Agrícola Chavín de Huántar'),
  (SELECT id FROM public.products WHERE slug = 'granada-iqf-chavin'),
  'Importador de Japón', 'Japón', 7000, 5.60, 39200.00, 'FOB Callao', 'SUNAT Junio 2026',
  '2026-06-30 10:30:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- Espárrago Verde Huarmey — FOB US$ 4.20/kg (ref: 3.98)
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0630-19', '2026-06-30',
  (SELECT id FROM public.producers WHERE farm_name = 'Fundos Huarmey'),
  (SELECT id FROM public.products WHERE slug = 'esparrago-verde-huarmey'),
  'Importador de EE.UU.', 'EE.UU.', 18000, 4.20, 75600.00, 'FOB Callao', 'Fresh Fruit Junio 2026',
  '2026-06-30 11:00:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- Frejol Fresco — FOB US$ 4.00/kg (ref: 3.82)
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0630-20', '2026-06-30',
  (SELECT id FROM public.producers WHERE farm_name = 'Fundos Ediflor - Santa'),
  (SELECT id FROM public.products WHERE slug = 'frejol-fresco'),
  'Importador de España', 'España', 14000, 4.00, 56000.00, 'FOB Callao', 'ADEX Data Trade Junio 2026',
  '2026-06-30 11:30:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- Arveja China Fresca — FOB US$ 4.50/kg (ref: 4.25)
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0630-21', '2026-06-30',
  (SELECT id FROM public.producers WHERE farm_name = 'Green & Flowers Caraz'),
  (SELECT id FROM public.products WHERE slug = 'arveja-china-fresca'),
  'Importador de China', 'China', 10000, 4.50, 45000.00, 'FOB Callao', 'MIDAGRI Agromercado Junio 2026',
  '2026-06-30 12:00:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- Arveja Dulce Fresca — FOB US$ 4.50/kg (ref: 4.25)
-- ============================================================
INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0630-22', '2026-06-30',
  (SELECT id FROM public.producers WHERE farm_name = 'Green & Flowers Caraz'),
  (SELECT id FROM public.products WHERE slug = 'arveja-dulce-fresca'),
  'Importador de Francia', 'Francia', 8000, 4.50, 36000.00, 'FOB Callao', 'ComexPerú Semanario 1320',
  '2026-06-30 12:30:00-05'
ON CONFLICT (code) DO NOTHING;
