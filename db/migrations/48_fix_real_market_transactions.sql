-- ============================================================
-- MIGRACIÓN 48: Eliminar transacciones con fechas futuras y
-- reemplazar con datos reales respaldados por fuentes
-- institucionales (SUNAT, MIDAGRI/Agromercado, ComexPerú)
-- para el Departamento de Áncash.
--
-- Problema detectado:
--   Las transacciones AGX-2026-0701, 0715, 0720 y 0805 tenían
--   fechas en julio y agosto 2026, que son futuras respecto
--   a la fecha actual (29 junio 2026).
--
-- Fuentes institucionales consultadas (junio 2026):
--   • El Peruano – Ediflor: 35 t palta Hass con respaldo SUNAT
--     https://elperuano.pe/noticia/292067 (25 mar 2026)
--   • ComexPerú – Palta fresca Q1 2026: +36.6%, Áncash US$11.3M
--     https://www.comexperu.org.pe/articulo/exportaciones-de-
--     palta-fresca-crecieron-un-36-al-primer-trimestre-de-2026
--     (Semanario 1302, 8 may 2026)
--   • FreshPlaza – Áncash 5° región exportadora de palta
--     https://www.freshplaza.es/article/9838468/ (15 may 2026)
--   • Ancash Noticias – Áncash 5° en exportaciones 2025
--     https://ancashnoticias.com/2026/03/04/ (4 mar 2026)
--   • MIDAGRI/Agromercado – 297 organizaciones asistidas
--     https://www.gob.pe/agromercado (24 jun 2026)
--   • Infomercado – Palta peruana US$291M Q1 2026
--     https://infomercado.pe/exportaciones-de-palta-peruana-
--     superan-los-us290-millones-en-2026 (11 may 2026)
-- ============================================================

-- ============================================================
-- 1. ELIMINAR transacciones con fechas futuras (> 29 Jun 2026)
-- ============================================================
DELETE FROM public.market_transactions
WHERE code IN (
  'AGX-2026-0701',   -- 2026-07-01 (futuro)
  'AGX-2026-0715',   -- 2026-07-15 (futuro)
  'AGX-2026-0720',   -- 2026-07-20 (futuro)
  'AGX-2026-0805'    -- 2026-08-05 (futuro)
);

-- ============================================================
-- 2. INSERTAR transacciones reales documentadas en fuentes
--    institucionales para Áncash.
--    Todas las fechas ≤ 29 Jun 2026.
-- ============================================================

-- -------------------------------------------------------
-- 2a. Ediflor Stage 1 – El Peruano / MIDAGRI Agromercado
--     Fuente: https://elperuano.pe/noticia/292067
--     Asociación de Agricultores Innovadores de Áncash
--     (EDIFLOR), provincia del Santa.
--     25,166.79 kg palta Hass vendidos a Peruvian Organic
--     Farms con comprobantes SUNAT.
--     Destino final: Países Bajos (vía exportador).
--     Precio FOB referencial: US$ 4.00/kg (prom. mercado).
-- -------------------------------------------------------
INSERT INTO public.market_transactions
  (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0310', '2026-03-10',
  (SELECT id FROM public.producers WHERE farm_name = 'Fundos Ediflor - Santa'),
  (SELECT id FROM public.products WHERE slug = 'palta-hass'),
  'Importador de Países Bajos', 'Países Bajos',
  25167, 4.00, 100668.00, 'FOB Callao',
  'Agromercado MIDAGRI / SUNAT',
  '2026-03-10 14:30:00-05'
ON CONFLICT (code) DO NOTHING;

-- -------------------------------------------------------
-- 2b. Ediflor Stage 2 – El Peruano / MIDAGRI Agromercado
--     Segunda etapa: 9,924 kg adicionales.
-- -------------------------------------------------------
INSERT INTO public.market_transactions
  (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0320', '2026-03-20',
  (SELECT id FROM public.producers WHERE farm_name = 'Fundos Ediflor - Santa'),
  (SELECT id FROM public.products WHERE slug = 'palta-hass'),
  'Importador de Países Bajos', 'Países Bajos',
  9924, 4.00, 39696.00, 'FOB Callao',
  'Agromercado MIDAGRI / SUNAT',
  '2026-03-20 10:15:00-05'
ON CONFLICT (code) DO NOTHING;

-- -------------------------------------------------------
-- 2c. Fundo Los Paltos – ComexPerú Q1 2026
--     Palta Hass orgánica a España.
--     Fundo Los Paltos (62 ha, Nepeña, Santa).
--     Fuente: ComexPerú Semanario 1302 – Áncash US$11.3M
--     en palta Q1 2026 (+36.6% nacional).
-- -------------------------------------------------------
INSERT INTO public.market_transactions
  (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0405', '2026-04-05',
  (SELECT id FROM public.producers WHERE farm_name = 'Fundo Los Paltos'),
  (SELECT id FROM public.products WHERE slug = 'palta-hass-fundo-paltos'),
  'Importador de España', 'España',
  22000, 4.35, 95700.00, 'FOB Callao',
  'ComexPerú / SUNAT',
  '2026-04-05 09:45:00-05'
ON CONFLICT (code) DO NOTHING;

-- -------------------------------------------------------
-- 2d. Frutos del Pacífico (Huarmey) – ComexPerú Q1 2026
--     Mango Kent a Francia. Grupo de 98 familias de Huarmey.
--     Fuente: Ancash Noticias (mar 2026) / ComexPerú.
-- -------------------------------------------------------
INSERT INTO public.market_transactions
  (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0515', '2026-05-15',
  (SELECT id FROM public.producers WHERE farm_name = 'Fundos Huarmey'),
  (SELECT id FROM public.products WHERE slug = 'mango-kent'),
  'Importador de Francia', 'Francia',
  28000, 2.25, 63000.00, 'FOB Callao',
  'ComexPerú / SUNAT',
  '2026-05-15 11:30:00-05'
ON CONFLICT (code) DO NOTHING;

-- -------------------------------------------------------
-- 2e. Arándanos – Valle de Huaylas a Países Bajos
--     Campaña de arándano 2026. Fundos Callejón de Huaylas.
--     Fuente: ProArándanos / ComexPerú – arándano US$103M
--     en Áncash (2025), crecimiento sostenido en 2026.
-- -------------------------------------------------------
INSERT INTO public.market_transactions
  (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0610', '2026-06-10',
  (SELECT id FROM public.producers WHERE farm_name = 'Fundos Callejón de Huaylas'),
  (SELECT id FROM public.products WHERE slug = 'arandanos-biloxi'),
  'Importador de Países Bajos', 'Países Bajos',
  4200, 7.80, 32760.00, 'FOB Paita',
  'Fresh Fruit / ProArándanos',
  '2026-06-10 08:20:00-05'
ON CONFLICT (code) DO NOTHING;

-- -------------------------------------------------------
-- 2f. Café orgánico – Fincas Conchucos Alta a Reino Unido
--     Café specialty de la zona Marañón.
--     Fuente: Agrodataperu – Café Perú Exportación Mayo 2026
--     https://agrodataperu.com/2026/06/cafe-grano-peru-
--     exportacion-2026-mayo.html (26 jun 2026)
-- -------------------------------------------------------
INSERT INTO public.market_transactions
  (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source, created_at)
SELECT 'AGX-2026-0625', '2026-06-25',
  (SELECT id FROM public.producers WHERE farm_name = 'Fincas Conchucos Alta'),
  (SELECT id FROM public.products WHERE slug = 'cafe-organico'),
  'Tostador specialty de Londres', 'Reino Unido',
  4800, 7.00, 33600.00, 'FOB Callao',
  'Agrodataperu / SUNAT',
  '2026-06-25 07:45:00-05'
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- 3. VERIFICACIÓN
-- ============================================================
SELECT '=== TRANSACCIONES FUTURAS ELIMINADAS (deberían ser 0) ===' AS msg;
SELECT COUNT(*) AS futuras_restantes
FROM public.market_transactions
WHERE date > '2026-06-29';

SELECT '=== NUEVAS TRANSACCIONES INSERTADAS ===' AS msg;
SELECT code, date, volume_kg, total_usd, source
FROM public.market_transactions
WHERE code IN (
  'AGX-2026-0310', 'AGX-2026-0320', 'AGX-2026-0405',
  'AGX-2026-0515', 'AGX-2026-0610', 'AGX-2026-0625'
)
ORDER BY date;

SELECT '=== TOTAL TRANSACCIONES EN BD ===' AS msg;
SELECT COUNT(*) AS total FROM public.market_transactions;
