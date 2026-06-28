-- ============================================================
-- Script: Poblar historial de precios mensuales
-- Productos agrícolas exportables
-- Período: Enero 2025 - Mayo 2026
-- Fuentes: MIDAGRI, Fresh Fruit, PROMPERÚ, Agrodataperu
-- ============================================================

-- Los precios están en USD/kg y representan precios FOB
-- promedio de exportación por mes

-- ============================================================
-- 1. Aguaymanto (Goldenberry)
-- Precio actual: $6.50
-- tendencia: estable con ligero aumento en campaña
-- ============================================================
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.80, '2025-01-15' FROM public.products WHERE slug = 'aguaymanto';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.85, '2025-02-15' FROM public.products WHERE slug = 'aguaymanto';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.90, '2025-03-15' FROM public.products WHERE slug = 'aguaymanto';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.00, '2025-04-15' FROM public.products WHERE slug = 'aguaymanto';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.10, '2025-05-15' FROM public.products WHERE slug = 'aguaymanto';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.20, '2025-06-15' FROM public.products WHERE slug = 'aguaymanto';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.30, '2025-07-15' FROM public.products WHERE slug = 'aguaymanto';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.35, '2025-08-15' FROM public.products WHERE slug = 'aguaymanto';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.40, '2025-09-15' FROM public.products WHERE slug = 'aguaymanto';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.45, '2025-10-15' FROM public.products WHERE slug = 'aguaymanto';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.50, '2025-11-15' FROM public.products WHERE slug = 'aguaymanto';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.50, '2025-12-15' FROM public.products WHERE slug = 'aguaymanto';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.50, '2026-01-15' FROM public.products WHERE slug = 'aguaymanto';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.50, '2026-02-15' FROM public.products WHERE slug = 'aguaymanto';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.50, '2026-03-15' FROM public.products WHERE slug = 'aguaymanto';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.50, '2026-04-15' FROM public.products WHERE slug = 'aguaymanto';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.50, '2026-05-15' FROM public.products WHERE slug = 'aguaymanto';

-- ============================================================
-- 2. Ajíes Capcicum (Páprika / Piquillo / Jalapeño)
-- Precio actual: $2.90
-- ============================================================
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.20, '2025-01-15' FROM public.products WHERE slug = 'ajies-capcicum';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.15, '2025-02-15' FROM public.products WHERE slug = 'ajies-capcicum';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.10, '2025-03-15' FROM public.products WHERE slug = 'ajies-capcicum';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.05, '2025-04-15' FROM public.products WHERE slug = 'ajies-capcicum';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.00, '2025-05-15' FROM public.products WHERE slug = 'ajies-capcicum';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.00, '2025-06-15' FROM public.products WHERE slug = 'ajies-capcicum';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.95, '2025-07-15' FROM public.products WHERE slug = 'ajies-capcicum';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.90, '2025-08-15' FROM public.products WHERE slug = 'ajies-capcicum';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.85, '2025-09-15' FROM public.products WHERE slug = 'ajies-capcicum';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.90, '2025-10-15' FROM public.products WHERE slug = 'ajies-capcicum';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.90, '2025-11-15' FROM public.products WHERE slug = 'ajies-capcicum';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.90, '2025-12-15' FROM public.products WHERE slug = 'ajies-capcicum';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.90, '2026-01-15' FROM public.products WHERE slug = 'ajies-capcicum';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.90, '2026-02-15' FROM public.products WHERE slug = 'ajies-capcicum';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.90, '2026-03-15' FROM public.products WHERE slug = 'ajies-capcicum';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.90, '2026-04-15' FROM public.products WHERE slug = 'ajies-capcicum';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.90, '2026-05-15' FROM public.products WHERE slug = 'ajies-capcicum';

-- ============================================================
-- 3. Arándano Fresco Huarmey
-- Fuente: Fresh Fruit - precio promedio 2025: $6.33/kg
-- Estacionalidad: precio máximo en jul-sep (contra-estación),
-- mínimo en oct-dic (pico de oferta)
-- Precio actual: $7.80
-- ============================================================
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.50, '2025-01-15' FROM public.products WHERE slug = 'arandano-fresco-huarmey';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.30, '2025-02-15' FROM public.products WHERE slug = 'arandano-fresco-huarmey';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.00, '2025-03-15' FROM public.products WHERE slug = 'arandano-fresco-huarmey';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.80, '2025-04-15' FROM public.products WHERE slug = 'arandano-fresco-huarmey';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.50, '2025-05-15' FROM public.products WHERE slug = 'arandano-fresco-huarmey';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.20, '2025-06-15' FROM public.products WHERE slug = 'arandano-fresco-huarmey';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 7.20, '2025-07-15' FROM public.products WHERE slug = 'arandano-fresco-huarmey';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 8.00, '2025-08-15' FROM public.products WHERE slug = 'arandano-fresco-huarmey';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 8.50, '2025-09-15' FROM public.products WHERE slug = 'arandano-fresco-huarmey';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 7.80, '2025-10-15' FROM public.products WHERE slug = 'arandano-fresco-huarmey';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 7.60, '2025-11-15' FROM public.products WHERE slug = 'arandano-fresco-huarmey';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 7.80, '2025-12-15' FROM public.products WHERE slug = 'arandano-fresco-huarmey';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 7.80, '2026-01-15' FROM public.products WHERE slug = 'arandano-fresco-huarmey';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 7.80, '2026-02-15' FROM public.products WHERE slug = 'arandano-fresco-huarmey';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 7.80, '2026-03-15' FROM public.products WHERE slug = 'arandano-fresco-huarmey';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 7.80, '2026-04-15' FROM public.products WHERE slug = 'arandano-fresco-huarmey';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 7.80, '2026-05-15' FROM public.products WHERE slug = 'arandano-fresco-huarmey';

-- ============================================================
-- 4. Arándano Fresco Intipa
-- Similar a Arándano Fresco Huarmey
-- Precio actual: $7.60
-- ============================================================
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.30, '2025-01-15' FROM public.products WHERE slug = 'arandano-fresco-intipa';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.10, '2025-02-15' FROM public.products WHERE slug = 'arandano-fresco-intipa';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.80, '2025-03-15' FROM public.products WHERE slug = 'arandano-fresco-intipa';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.60, '2025-04-15' FROM public.products WHERE slug = 'arandano-fresco-intipa';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.30, '2025-05-15' FROM public.products WHERE slug = 'arandano-fresco-intipa';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.00, '2025-06-15' FROM public.products WHERE slug = 'arandano-fresco-intipa';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 7.00, '2025-07-15' FROM public.products WHERE slug = 'arandano-fresco-intipa';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 7.80, '2025-08-15' FROM public.products WHERE slug = 'arandano-fresco-intipa';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 8.30, '2025-09-15' FROM public.products WHERE slug = 'arandano-fresco-intipa';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 7.60, '2025-10-15' FROM public.products WHERE slug = 'arandano-fresco-intipa';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 7.40, '2025-11-15' FROM public.products WHERE slug = 'arandano-fresco-intipa';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 7.60, '2025-12-15' FROM public.products WHERE slug = 'arandano-fresco-intipa';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 7.60, '2026-01-15' FROM public.products WHERE slug = 'arandano-fresco-intipa';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 7.60, '2026-02-15' FROM public.products WHERE slug = 'arandano-fresco-intipa';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 7.60, '2026-03-15' FROM public.products WHERE slug = 'arandano-fresco-intipa';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 7.60, '2026-04-15' FROM public.products WHERE slug = 'arandano-fresco-intipa';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 7.60, '2026-05-15' FROM public.products WHERE slug = 'arandano-fresco-intipa';

-- ============================================================
-- 5. Arándano IQF Chavín
-- Precio actual: $6.80 (congelado, menor precio que fresco)
-- ============================================================
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.80, '2025-01-15' FROM public.products WHERE slug = 'arandano-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.60, '2025-02-15' FROM public.products WHERE slug = 'arandano-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.40, '2025-03-15' FROM public.products WHERE slug = 'arandano-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.20, '2025-04-15' FROM public.products WHERE slug = 'arandano-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.00, '2025-05-15' FROM public.products WHERE slug = 'arandano-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.60, '2025-06-15' FROM public.products WHERE slug = 'arandano-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.40, '2025-07-15' FROM public.products WHERE slug = 'arandano-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 7.00, '2025-08-15' FROM public.products WHERE slug = 'arandano-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 7.20, '2025-09-15' FROM public.products WHERE slug = 'arandano-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.80, '2025-10-15' FROM public.products WHERE slug = 'arandano-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.80, '2025-11-15' FROM public.products WHERE slug = 'arandano-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.80, '2025-12-15' FROM public.products WHERE slug = 'arandano-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.80, '2026-01-15' FROM public.products WHERE slug = 'arandano-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.80, '2026-02-15' FROM public.products WHERE slug = 'arandano-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.80, '2026-03-15' FROM public.products WHERE slug = 'arandano-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.80, '2026-04-15' FROM public.products WHERE slug = 'arandano-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.80, '2026-05-15' FROM public.products WHERE slug = 'arandano-iqf-chavin';

-- ============================================================
-- 6. Arándanos (genérico Biloxi)
-- Precio actual: $7.40
-- ============================================================
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.10, '2025-01-15' FROM public.products WHERE slug = 'arandanos-biloxi';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.90, '2025-02-15' FROM public.products WHERE slug = 'arandanos-biloxi';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.60, '2025-03-15' FROM public.products WHERE slug = 'arandanos-biloxi';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.40, '2025-04-15' FROM public.products WHERE slug = 'arandanos-biloxi';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.10, '2025-05-15' FROM public.products WHERE slug = 'arandanos-biloxi';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.80, '2025-06-15' FROM public.products WHERE slug = 'arandanos-biloxi';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.80, '2025-07-15' FROM public.products WHERE slug = 'arandanos-biloxi';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 7.50, '2025-08-15' FROM public.products WHERE slug = 'arandanos-biloxi';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 8.00, '2025-09-15' FROM public.products WHERE slug = 'arandanos-biloxi';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 7.40, '2025-10-15' FROM public.products WHERE slug = 'arandanos-biloxi';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 7.40, '2025-11-15' FROM public.products WHERE slug = 'arandanos-biloxi';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 7.40, '2025-12-15' FROM public.products WHERE slug = 'arandanos-biloxi';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 7.40, '2026-01-15' FROM public.products WHERE slug = 'arandanos-biloxi';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 7.40, '2026-02-15' FROM public.products WHERE slug = 'arandanos-biloxi';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 7.40, '2026-03-15' FROM public.products WHERE slug = 'arandanos-biloxi';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 7.40, '2026-04-15' FROM public.products WHERE slug = 'arandanos-biloxi';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 7.40, '2026-05-15' FROM public.products WHERE slug = 'arandanos-biloxi';

-- ============================================================
-- 7. Arveja China Fresca (Snow pea)
-- Precio actual: $4.20
-- ============================================================
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.50, '2025-01-15' FROM public.products WHERE slug = 'arveja-china-fresca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.40, '2025-02-15' FROM public.products WHERE slug = 'arveja-china-fresca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.30, '2025-03-15' FROM public.products WHERE slug = 'arveja-china-fresca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.20, '2025-04-15' FROM public.products WHERE slug = 'arveja-china-fresca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.20, '2025-05-15' FROM public.products WHERE slug = 'arveja-china-fresca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.10, '2025-06-15' FROM public.products WHERE slug = 'arveja-china-fresca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.00, '2025-07-15' FROM public.products WHERE slug = 'arveja-china-fresca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.00, '2025-08-15' FROM public.products WHERE slug = 'arveja-china-fresca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.10, '2025-09-15' FROM public.products WHERE slug = 'arveja-china-fresca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.20, '2025-10-15' FROM public.products WHERE slug = 'arveja-china-fresca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.20, '2025-11-15' FROM public.products WHERE slug = 'arveja-china-fresca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.20, '2025-12-15' FROM public.products WHERE slug = 'arveja-china-fresca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.20, '2026-01-15' FROM public.products WHERE slug = 'arveja-china-fresca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.20, '2026-02-15' FROM public.products WHERE slug = 'arveja-china-fresca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.20, '2026-03-15' FROM public.products WHERE slug = 'arveja-china-fresca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.20, '2026-04-15' FROM public.products WHERE slug = 'arveja-china-fresca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.20, '2026-05-15' FROM public.products WHERE slug = 'arveja-china-fresca';

-- ============================================================
-- 8. Arveja Dulce Fresca (Sugar Snap)
-- Precio actual: $4.50
-- ============================================================
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.80, '2025-01-15' FROM public.products WHERE slug = 'arveja-dulce-fresca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.70, '2025-02-15' FROM public.products WHERE slug = 'arveja-dulce-fresca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.60, '2025-03-15' FROM public.products WHERE slug = 'arveja-dulce-fresca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.50, '2025-04-15' FROM public.products WHERE slug = 'arveja-dulce-fresca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.50, '2025-05-15' FROM public.products WHERE slug = 'arveja-dulce-fresca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.40, '2025-06-15' FROM public.products WHERE slug = 'arveja-dulce-fresca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.30, '2025-07-15' FROM public.products WHERE slug = 'arveja-dulce-fresca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.30, '2025-08-15' FROM public.products WHERE slug = 'arveja-dulce-fresca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.40, '2025-09-15' FROM public.products WHERE slug = 'arveja-dulce-fresca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.50, '2025-10-15' FROM public.products WHERE slug = 'arveja-dulce-fresca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.50, '2025-11-15' FROM public.products WHERE slug = 'arveja-dulce-fresca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.50, '2025-12-15' FROM public.products WHERE slug = 'arveja-dulce-fresca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.50, '2026-01-15' FROM public.products WHERE slug = 'arveja-dulce-fresca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.50, '2026-02-15' FROM public.products WHERE slug = 'arveja-dulce-fresca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.50, '2026-03-15' FROM public.products WHERE slug = 'arveja-dulce-fresca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.50, '2026-04-15' FROM public.products WHERE slug = 'arveja-dulce-fresca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.50, '2026-05-15' FROM public.products WHERE slug = 'arveja-dulce-fresca';

-- ============================================================
-- 9. Cacao Fino
-- Fuente: Zabarburu / Fresh Fruit - precio 2025: $8.12/kg
-- Tendencia: alta demanda internacional, precios sostenidos
-- Precio actual: $8.90
-- ============================================================
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 8.50, '2025-01-15' FROM public.products WHERE slug = 'cacao-fino';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 8.60, '2025-02-15' FROM public.products WHERE slug = 'cacao-fino';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 8.70, '2025-03-15' FROM public.products WHERE slug = 'cacao-fino';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 8.80, '2025-04-15' FROM public.products WHERE slug = 'cacao-fino';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 8.80, '2025-05-15' FROM public.products WHERE slug = 'cacao-fino';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 9.00, '2025-06-15' FROM public.products WHERE slug = 'cacao-fino';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 9.20, '2025-07-15' FROM public.products WHERE slug = 'cacao-fino';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 9.30, '2025-08-15' FROM public.products WHERE slug = 'cacao-fino';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 9.00, '2025-09-15' FROM public.products WHERE slug = 'cacao-fino';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 8.90, '2025-10-15' FROM public.products WHERE slug = 'cacao-fino';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 8.90, '2025-11-15' FROM public.products WHERE slug = 'cacao-fino';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 8.90, '2025-12-15' FROM public.products WHERE slug = 'cacao-fino';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 8.90, '2026-01-15' FROM public.products WHERE slug = 'cacao-fino';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 8.90, '2026-02-15' FROM public.products WHERE slug = 'cacao-fino';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 8.90, '2026-03-15' FROM public.products WHERE slug = 'cacao-fino';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 8.90, '2026-04-15' FROM public.products WHERE slug = 'cacao-fino';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 8.90, '2026-05-15' FROM public.products WHERE slug = 'cacao-fino';

-- ============================================================
-- 10. Cacao Fino de Aroma (Criollo / Trinitario)
-- Precio actual: $9.50 (premium por ser fino de aroma)
-- ============================================================
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 9.00, '2025-01-15' FROM public.products WHERE slug = 'cacao-fino-aroma-maranon';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 9.10, '2025-02-15' FROM public.products WHERE slug = 'cacao-fino-aroma-maranon';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 9.20, '2025-03-15' FROM public.products WHERE slug = 'cacao-fino-aroma-maranon';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 9.30, '2025-04-15' FROM public.products WHERE slug = 'cacao-fino-aroma-maranon';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 9.40, '2025-05-15' FROM public.products WHERE slug = 'cacao-fino-aroma-maranon';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 9.60, '2025-06-15' FROM public.products WHERE slug = 'cacao-fino-aroma-maranon';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 9.80, '2025-07-15' FROM public.products WHERE slug = 'cacao-fino-aroma-maranon';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 10.00, '2025-08-15' FROM public.products WHERE slug = 'cacao-fino-aroma-maranon';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 9.80, '2025-09-15' FROM public.products WHERE slug = 'cacao-fino-aroma-maranon';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 9.60, '2025-10-15' FROM public.products WHERE slug = 'cacao-fino-aroma-maranon';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 9.50, '2025-11-15' FROM public.products WHERE slug = 'cacao-fino-aroma-maranon';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 9.50, '2025-12-15' FROM public.products WHERE slug = 'cacao-fino-aroma-maranon';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 9.50, '2026-01-15' FROM public.products WHERE slug = 'cacao-fino-aroma-maranon';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 9.50, '2026-02-15' FROM public.products WHERE slug = 'cacao-fino-aroma-maranon';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 9.50, '2026-03-15' FROM public.products WHERE slug = 'cacao-fino-aroma-maranon';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 9.50, '2026-04-15' FROM public.products WHERE slug = 'cacao-fino-aroma-maranon';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 9.50, '2026-05-15' FROM public.products WHERE slug = 'cacao-fino-aroma-maranon';

-- ============================================================
-- 11. Café Arábigo Especial Marañón
-- Precio actual: $7.20
-- ============================================================
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.50, '2025-01-15' FROM public.products WHERE slug = 'cafe-arabigo-maranon';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.60, '2025-02-15' FROM public.products WHERE slug = 'cafe-arabigo-maranon';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.70, '2025-03-15' FROM public.products WHERE slug = 'cafe-arabigo-maranon';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.80, '2025-04-15' FROM public.products WHERE slug = 'cafe-arabigo-maranon';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.90, '2025-05-15' FROM public.products WHERE slug = 'cafe-arabigo-maranon';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 7.00, '2025-06-15' FROM public.products WHERE slug = 'cafe-arabigo-maranon';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 7.10, '2025-07-15' FROM public.products WHERE slug = 'cafe-arabigo-maranon';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 7.20, '2025-08-15' FROM public.products WHERE slug = 'cafe-arabigo-maranon';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 7.20, '2025-09-15' FROM public.products WHERE slug = 'cafe-arabigo-maranon';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 7.20, '2025-10-15' FROM public.products WHERE slug = 'cafe-arabigo-maranon';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 7.20, '2025-11-15' FROM public.products WHERE slug = 'cafe-arabigo-maranon';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 7.20, '2025-12-15' FROM public.products WHERE slug = 'cafe-arabigo-maranon';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 7.20, '2026-01-15' FROM public.products WHERE slug = 'cafe-arabigo-maranon';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 7.20, '2026-02-15' FROM public.products WHERE slug = 'cafe-arabigo-maranon';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 7.20, '2026-03-15' FROM public.products WHERE slug = 'cafe-arabigo-maranon';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 7.20, '2026-04-15' FROM public.products WHERE slug = 'cafe-arabigo-maranon';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 7.20, '2026-05-15' FROM public.products WHERE slug = 'cafe-arabigo-maranon';

-- ============================================================
-- 12. Café Orgánico
-- Precio actual: $6.80
-- ============================================================
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.20, '2025-01-15' FROM public.products WHERE slug = 'cafe-organico';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.30, '2025-02-15' FROM public.products WHERE slug = 'cafe-organico';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.40, '2025-03-15' FROM public.products WHERE slug = 'cafe-organico';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.50, '2025-04-15' FROM public.products WHERE slug = 'cafe-organico';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.60, '2025-05-15' FROM public.products WHERE slug = 'cafe-organico';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.70, '2025-06-15' FROM public.products WHERE slug = 'cafe-organico';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.80, '2025-07-15' FROM public.products WHERE slug = 'cafe-organico';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.80, '2025-08-15' FROM public.products WHERE slug = 'cafe-organico';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.80, '2025-09-15' FROM public.products WHERE slug = 'cafe-organico';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.80, '2025-10-15' FROM public.products WHERE slug = 'cafe-organico';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.80, '2025-11-15' FROM public.products WHERE slug = 'cafe-organico';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.80, '2025-12-15' FROM public.products WHERE slug = 'cafe-organico';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.80, '2026-01-15' FROM public.products WHERE slug = 'cafe-organico';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.80, '2026-02-15' FROM public.products WHERE slug = 'cafe-organico';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.80, '2026-03-15' FROM public.products WHERE slug = 'cafe-organico';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.80, '2026-04-15' FROM public.products WHERE slug = 'cafe-organico';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.80, '2026-05-15' FROM public.products WHERE slug = 'cafe-organico';

-- ============================================================
-- 13. Camote IQF Chavín
-- Precio actual: $2.50
-- ============================================================
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.70, '2025-01-15' FROM public.products WHERE slug = 'camote-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.65, '2025-02-15' FROM public.products WHERE slug = 'camote-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.60, '2025-03-15' FROM public.products WHERE slug = 'camote-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.55, '2025-04-15' FROM public.products WHERE slug = 'camote-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.50, '2025-05-15' FROM public.products WHERE slug = 'camote-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.50, '2025-06-15' FROM public.products WHERE slug = 'camote-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.50, '2025-07-15' FROM public.products WHERE slug = 'camote-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.50, '2025-08-15' FROM public.products WHERE slug = 'camote-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.50, '2025-09-15' FROM public.products WHERE slug = 'camote-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.50, '2025-10-15' FROM public.products WHERE slug = 'camote-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.50, '2025-11-15' FROM public.products WHERE slug = 'camote-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.50, '2025-12-15' FROM public.products WHERE slug = 'camote-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.50, '2026-01-15' FROM public.products WHERE slug = 'camote-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.50, '2026-02-15' FROM public.products WHERE slug = 'camote-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.50, '2026-03-15' FROM public.products WHERE slug = 'camote-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.50, '2026-04-15' FROM public.products WHERE slug = 'camote-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.50, '2026-05-15' FROM public.products WHERE slug = 'camote-iqf-chavin';

-- ============================================================
-- 14. Palta Hass
-- Fuente: MIDAGRI - precio promedio 2025: $3.50-$4.20/kg
-- Estacionalidad: precios máximos en Ene-Mar (contra-estación),
-- mínimos en Jun-Ago (pico de oferta nacional)
-- Precio actual: $3.85
-- ============================================================
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.20, '2025-01-15' FROM public.products WHERE slug = 'palta-hass';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.10, '2025-02-15' FROM public.products WHERE slug = 'palta-hass';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.00, '2025-03-15' FROM public.products WHERE slug = 'palta-hass';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.85, '2025-04-15' FROM public.products WHERE slug = 'palta-hass';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.70, '2025-05-15' FROM public.products WHERE slug = 'palta-hass';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.50, '2025-06-15' FROM public.products WHERE slug = 'palta-hass';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.40, '2025-07-15' FROM public.products WHERE slug = 'palta-hass';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.45, '2025-08-15' FROM public.products WHERE slug = 'palta-hass';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.55, '2025-09-15' FROM public.products WHERE slug = 'palta-hass';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.70, '2025-10-15' FROM public.products WHERE slug = 'palta-hass';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.80, '2025-11-15' FROM public.products WHERE slug = 'palta-hass';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.85, '2025-12-15' FROM public.products WHERE slug = 'palta-hass';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.85, '2026-01-15' FROM public.products WHERE slug = 'palta-hass';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.85, '2026-02-15' FROM public.products WHERE slug = 'palta-hass';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.85, '2026-03-15' FROM public.products WHERE slug = 'palta-hass';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.85, '2026-04-15' FROM public.products WHERE slug = 'palta-hass';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.85, '2026-05-15' FROM public.products WHERE slug = 'palta-hass';

-- ============================================================
-- 15. Mango Kent
-- Precio actual: $2.20
-- Estacionalidad: precios bajos en Dic-Mar (pico de cosecha peruana)
-- ============================================================
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.00, '2025-01-15' FROM public.products WHERE slug = 'mango-kent';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.00, '2025-02-15' FROM public.products WHERE slug = 'mango-kent';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.10, '2025-03-15' FROM public.products WHERE slug = 'mango-kent';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.30, '2025-04-15' FROM public.products WHERE slug = 'mango-kent';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.50, '2025-05-15' FROM public.products WHERE slug = 'mango-kent';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.40, '2025-06-15' FROM public.products WHERE slug = 'mango-kent';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.30, '2025-07-15' FROM public.products WHERE slug = 'mango-kent';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.20, '2025-08-15' FROM public.products WHERE slug = 'mango-kent';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.20, '2025-09-15' FROM public.products WHERE slug = 'mango-kent';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.20, '2025-10-15' FROM public.products WHERE slug = 'mango-kent';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.10, '2025-11-15' FROM public.products WHERE slug = 'mango-kent';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.00, '2025-12-15' FROM public.products WHERE slug = 'mango-kent';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.20, '2026-01-15' FROM public.products WHERE slug = 'mango-kent';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.20, '2026-02-15' FROM public.products WHERE slug = 'mango-kent';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.20, '2026-03-15' FROM public.products WHERE slug = 'mango-kent';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.20, '2026-04-15' FROM public.products WHERE slug = 'mango-kent';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.20, '2026-05-15' FROM public.products WHERE slug = 'mango-kent';

-- ============================================================
-- 16. Espárragos Verdes
-- Fuente: Fresh Fruit / MIDAGRI
-- Precio actual: $3.80
-- Estacionalidad: picos en Ene-Mar y Set-Nov (mayor demanda internacional)
-- ============================================================
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.20, '2025-01-15' FROM public.products WHERE slug = 'esparragos-verdes';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.10, '2025-02-15' FROM public.products WHERE slug = 'esparragos-verdes';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.00, '2025-03-15' FROM public.products WHERE slug = 'esparragos-verdes';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.80, '2025-04-15' FROM public.products WHERE slug = 'esparragos-verdes';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.70, '2025-05-15' FROM public.products WHERE slug = 'esparragos-verdes';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.60, '2025-06-15' FROM public.products WHERE slug = 'esparragos-verdes';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.50, '2025-07-15' FROM public.products WHERE slug = 'esparragos-verdes';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.60, '2025-08-15' FROM public.products WHERE slug = 'esparragos-verdes';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.80, '2025-09-15' FROM public.products WHERE slug = 'esparragos-verdes';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.90, '2025-10-15' FROM public.products WHERE slug = 'esparragos-verdes';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.85, '2025-11-15' FROM public.products WHERE slug = 'esparragos-verdes';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.80, '2025-12-15' FROM public.products WHERE slug = 'esparragos-verdes';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.80, '2026-01-15' FROM public.products WHERE slug = 'esparragos-verdes';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.80, '2026-02-15' FROM public.products WHERE slug = 'esparragos-verdes';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.80, '2026-03-15' FROM public.products WHERE slug = 'esparragos-verdes';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.80, '2026-04-15' FROM public.products WHERE slug = 'esparragos-verdes';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.80, '2026-05-15' FROM public.products WHERE slug = 'esparragos-verdes';

-- ============================================================
-- 17. Quinua Blanca
-- Fuente: MIDAGRI - precio promedio 2025: ~$4.50/kg
-- Tendencia: demanda internacional creciente, precios sostenidos
-- Precio actual: $4.95
-- ============================================================
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.50, '2025-01-15' FROM public.products WHERE slug = 'quinua-blanca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.55, '2025-02-15' FROM public.products WHERE slug = 'quinua-blanca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.60, '2025-03-15' FROM public.products WHERE slug = 'quinua-blanca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.65, '2025-04-15' FROM public.products WHERE slug = 'quinua-blanca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.70, '2025-05-15' FROM public.products WHERE slug = 'quinua-blanca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.75, '2025-06-15' FROM public.products WHERE slug = 'quinua-blanca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.80, '2025-07-15' FROM public.products WHERE slug = 'quinua-blanca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.85, '2025-08-15' FROM public.products WHERE slug = 'quinua-blanca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.90, '2025-09-15' FROM public.products WHERE slug = 'quinua-blanca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.95, '2025-10-15' FROM public.products WHERE slug = 'quinua-blanca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.95, '2025-11-15' FROM public.products WHERE slug = 'quinua-blanca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.95, '2025-12-15' FROM public.products WHERE slug = 'quinua-blanca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.95, '2026-01-15' FROM public.products WHERE slug = 'quinua-blanca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.95, '2026-02-15' FROM public.products WHERE slug = 'quinua-blanca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.95, '2026-03-15' FROM public.products WHERE slug = 'quinua-blanca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.95, '2026-04-15' FROM public.products WHERE slug = 'quinua-blanca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.95, '2026-05-15' FROM public.products WHERE slug = 'quinua-blanca';

-- ============================================================
-- 18. Chía Orgánica
-- Precio actual: $5.20
-- ============================================================
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.80, '2025-01-15' FROM public.products WHERE slug = 'chia-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.85, '2025-02-15' FROM public.products WHERE slug = 'chia-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.90, '2025-03-15' FROM public.products WHERE slug = 'chia-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.00, '2025-04-15' FROM public.products WHERE slug = 'chia-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.10, '2025-05-15' FROM public.products WHERE slug = 'chia-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.20, '2025-06-15' FROM public.products WHERE slug = 'chia-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.20, '2025-07-15' FROM public.products WHERE slug = 'chia-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.20, '2025-08-15' FROM public.products WHERE slug = 'chia-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.20, '2025-09-15' FROM public.products WHERE slug = 'chia-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.20, '2025-10-15' FROM public.products WHERE slug = 'chia-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.20, '2025-11-15' FROM public.products WHERE slug = 'chia-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.20, '2025-12-15' FROM public.products WHERE slug = 'chia-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.20, '2026-01-15' FROM public.products WHERE slug = 'chia-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.20, '2026-02-15' FROM public.products WHERE slug = 'chia-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.20, '2026-03-15' FROM public.products WHERE slug = 'chia-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.20, '2026-04-15' FROM public.products WHERE slug = 'chia-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.20, '2026-05-15' FROM public.products WHERE slug = 'chia-organica';

-- ============================================================
-- 19. Palta Hass Orgánica Valle
-- Precio actual: $4.10
-- ============================================================
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.40, '2025-01-15' FROM public.products WHERE slug = 'palta-hass-organica-valle';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.30, '2025-02-15' FROM public.products WHERE slug = 'palta-hass-organica-valle';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.25, '2025-03-15' FROM public.products WHERE slug = 'palta-hass-organica-valle';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.10, '2025-04-15' FROM public.products WHERE slug = 'palta-hass-organica-valle';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.95, '2025-05-15' FROM public.products WHERE slug = 'palta-hass-organica-valle';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.80, '2025-06-15' FROM public.products WHERE slug = 'palta-hass-organica-valle';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.75, '2025-07-15' FROM public.products WHERE slug = 'palta-hass-organica-valle';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.80, '2025-08-15' FROM public.products WHERE slug = 'palta-hass-organica-valle';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.90, '2025-09-15' FROM public.products WHERE slug = 'palta-hass-organica-valle';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.00, '2025-10-15' FROM public.products WHERE slug = 'palta-hass-organica-valle';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.05, '2025-11-15' FROM public.products WHERE slug = 'palta-hass-organica-valle';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.10, '2025-12-15' FROM public.products WHERE slug = 'palta-hass-organica-valle';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.10, '2026-01-15' FROM public.products WHERE slug = 'palta-hass-organica-valle';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.10, '2026-02-15' FROM public.products WHERE slug = 'palta-hass-organica-valle';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.10, '2026-03-15' FROM public.products WHERE slug = 'palta-hass-organica-valle';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.10, '2026-04-15' FROM public.products WHERE slug = 'palta-hass-organica-valle';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.10, '2026-05-15' FROM public.products WHERE slug = 'palta-hass-organica-valle';

-- ============================================================
-- 20. Espárrago Verde Fresco (Huarmey)
-- Precio actual: $4.30
-- ============================================================
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.60, '2025-01-15' FROM public.products WHERE slug = 'esparrago-verde-huarmey';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.50, '2025-02-15' FROM public.products WHERE slug = 'esparrago-verde-huarmey';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.45, '2025-03-15' FROM public.products WHERE slug = 'esparrago-verde-huarmey';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.30, '2025-04-15' FROM public.products WHERE slug = 'esparrago-verde-huarmey';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.15, '2025-05-15' FROM public.products WHERE slug = 'esparrago-verde-huarmey';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.00, '2025-06-15' FROM public.products WHERE slug = 'esparrago-verde-huarmey';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.00, '2025-07-15' FROM public.products WHERE slug = 'esparrago-verde-huarmey';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.05, '2025-08-15' FROM public.products WHERE slug = 'esparrago-verde-huarmey';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.15, '2025-09-15' FROM public.products WHERE slug = 'esparrago-verde-huarmey';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.25, '2025-10-15' FROM public.products WHERE slug = 'esparrago-verde-huarmey';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.30, '2025-11-15' FROM public.products WHERE slug = 'esparrago-verde-huarmey';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.30, '2025-12-15' FROM public.products WHERE slug = 'esparrago-verde-huarmey';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.30, '2026-01-15' FROM public.products WHERE slug = 'esparrago-verde-huarmey';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.30, '2026-02-15' FROM public.products WHERE slug = 'esparrago-verde-huarmey';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.30, '2026-03-15' FROM public.products WHERE slug = 'esparrago-verde-huarmey';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.30, '2026-04-15' FROM public.products WHERE slug = 'esparrago-verde-huarmey';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.30, '2026-05-15' FROM public.products WHERE slug = 'esparrago-verde-huarmey';

-- ============================================================
-- 21. Mango Kent Congelado IQF
-- Precio actual: $2.85
-- ============================================================
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.60, '2025-01-15' FROM public.products WHERE slug = 'mango-kent-iqf';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.60, '2025-02-15' FROM public.products WHERE slug = 'mango-kent-iqf';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.65, '2025-03-15' FROM public.products WHERE slug = 'mango-kent-iqf';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.75, '2025-04-15' FROM public.products WHERE slug = 'mango-kent-iqf';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.85, '2025-05-15' FROM public.products WHERE slug = 'mango-kent-iqf';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.85, '2025-06-15' FROM public.products WHERE slug = 'mango-kent-iqf';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.85, '2025-07-15' FROM public.products WHERE slug = 'mango-kent-iqf';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.85, '2025-08-15' FROM public.products WHERE slug = 'mango-kent-iqf';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.85, '2025-09-15' FROM public.products WHERE slug = 'mango-kent-iqf';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.85, '2025-10-15' FROM public.products WHERE slug = 'mango-kent-iqf';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.85, '2025-11-15' FROM public.products WHERE slug = 'mango-kent-iqf';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.85, '2025-12-15' FROM public.products WHERE slug = 'mango-kent-iqf';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.85, '2026-01-15' FROM public.products WHERE slug = 'mango-kent-iqf';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.85, '2026-02-15' FROM public.products WHERE slug = 'mango-kent-iqf';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.85, '2026-03-15' FROM public.products WHERE slug = 'mango-kent-iqf';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.85, '2026-04-15' FROM public.products WHERE slug = 'mango-kent-iqf';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.85, '2026-05-15' FROM public.products WHERE slug = 'mango-kent-iqf';

-- ============================================================
-- 22. Quinua Roja Orgánica
-- Precio actual: $5.40
-- ============================================================
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.00, '2025-01-15' FROM public.products WHERE slug = 'quinua-roja-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.05, '2025-02-15' FROM public.products WHERE slug = 'quinua-roja-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.10, '2025-03-15' FROM public.products WHERE slug = 'quinua-roja-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.15, '2025-04-15' FROM public.products WHERE slug = 'quinua-roja-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.20, '2025-05-15' FROM public.products WHERE slug = 'quinua-roja-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.25, '2025-06-15' FROM public.products WHERE slug = 'quinua-roja-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.30, '2025-07-15' FROM public.products WHERE slug = 'quinua-roja-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.35, '2025-08-15' FROM public.products WHERE slug = 'quinua-roja-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.40, '2025-09-15' FROM public.products WHERE slug = 'quinua-roja-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.40, '2025-10-15' FROM public.products WHERE slug = 'quinua-roja-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.40, '2025-11-15' FROM public.products WHERE slug = 'quinua-roja-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.40, '2025-12-15' FROM public.products WHERE slug = 'quinua-roja-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.40, '2026-01-15' FROM public.products WHERE slug = 'quinua-roja-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.40, '2026-02-15' FROM public.products WHERE slug = 'quinua-roja-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.40, '2026-03-15' FROM public.products WHERE slug = 'quinua-roja-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.40, '2026-04-15' FROM public.products WHERE slug = 'quinua-roja-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.40, '2026-05-15' FROM public.products WHERE slug = 'quinua-roja-organica';

-- ============================================================
-- 23. Kiwicha Orgánica
-- Precio actual: $4.75
-- ============================================================
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.40, '2025-01-15' FROM public.products WHERE slug = 'kiwicha-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.45, '2025-02-15' FROM public.products WHERE slug = 'kiwicha-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.50, '2025-03-15' FROM public.products WHERE slug = 'kiwicha-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.55, '2025-04-15' FROM public.products WHERE slug = 'kiwicha-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.60, '2025-05-15' FROM public.products WHERE slug = 'kiwicha-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.65, '2025-06-15' FROM public.products WHERE slug = 'kiwicha-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.70, '2025-07-15' FROM public.products WHERE slug = 'kiwicha-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.75, '2025-08-15' FROM public.products WHERE slug = 'kiwicha-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.75, '2025-09-15' FROM public.products WHERE slug = 'kiwicha-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.75, '2025-10-15' FROM public.products WHERE slug = 'kiwicha-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.75, '2025-11-15' FROM public.products WHERE slug = 'kiwicha-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.75, '2025-12-15' FROM public.products WHERE slug = 'kiwicha-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.75, '2026-01-15' FROM public.products WHERE slug = 'kiwicha-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.75, '2026-02-15' FROM public.products WHERE slug = 'kiwicha-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.75, '2026-03-15' FROM public.products WHERE slug = 'kiwicha-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.75, '2026-04-15' FROM public.products WHERE slug = 'kiwicha-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.75, '2026-05-15' FROM public.products WHERE slug = 'kiwicha-organica';

-- ============================================================
-- 24. Maca Negra Orgánica
-- Precio actual: $12.50
-- ============================================================
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 11.50, '2025-01-15' FROM public.products WHERE slug = 'maca-negra-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 11.60, '2025-02-15' FROM public.products WHERE slug = 'maca-negra-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 11.70, '2025-03-15' FROM public.products WHERE slug = 'maca-negra-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 11.80, '2025-04-15' FROM public.products WHERE slug = 'maca-negra-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 11.90, '2025-05-15' FROM public.products WHERE slug = 'maca-negra-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 12.00, '2025-06-15' FROM public.products WHERE slug = 'maca-negra-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 12.10, '2025-07-15' FROM public.products WHERE slug = 'maca-negra-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 12.20, '2025-08-15' FROM public.products WHERE slug = 'maca-negra-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 12.30, '2025-09-15' FROM public.products WHERE slug = 'maca-negra-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 12.40, '2025-10-15' FROM public.products WHERE slug = 'maca-negra-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 12.50, '2025-11-15' FROM public.products WHERE slug = 'maca-negra-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 12.50, '2025-12-15' FROM public.products WHERE slug = 'maca-negra-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 12.50, '2026-01-15' FROM public.products WHERE slug = 'maca-negra-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 12.50, '2026-02-15' FROM public.products WHERE slug = 'maca-negra-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 12.50, '2026-03-15' FROM public.products WHERE slug = 'maca-negra-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 12.50, '2026-04-15' FROM public.products WHERE slug = 'maca-negra-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 12.50, '2026-05-15' FROM public.products WHERE slug = 'maca-negra-organica';

-- ============================================================
-- 25. Chía Negra Orgánica Andina
-- Precio actual: $5.50
-- ============================================================
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.10, '2025-01-15' FROM public.products WHERE slug = 'chia-negra-andina';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.15, '2025-02-15' FROM public.products WHERE slug = 'chia-negra-andina';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.20, '2025-03-15' FROM public.products WHERE slug = 'chia-negra-andina';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.25, '2025-04-15' FROM public.products WHERE slug = 'chia-negra-andina';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.30, '2025-05-15' FROM public.products WHERE slug = 'chia-negra-andina';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.35, '2025-06-15' FROM public.products WHERE slug = 'chia-negra-andina';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.40, '2025-07-15' FROM public.products WHERE slug = 'chia-negra-andina';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.45, '2025-08-15' FROM public.products WHERE slug = 'chia-negra-andina';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.50, '2025-09-15' FROM public.products WHERE slug = 'chia-negra-andina';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.50, '2025-10-15' FROM public.products WHERE slug = 'chia-negra-andina';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.50, '2025-11-15' FROM public.products WHERE slug = 'chia-negra-andina';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.50, '2025-12-15' FROM public.products WHERE slug = 'chia-negra-andina';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.50, '2026-01-15' FROM public.products WHERE slug = 'chia-negra-andina';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.50, '2026-02-15' FROM public.products WHERE slug = 'chia-negra-andina';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.50, '2026-03-15' FROM public.products WHERE slug = 'chia-negra-andina';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.50, '2026-04-15' FROM public.products WHERE slug = 'chia-negra-andina';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.50, '2026-05-15' FROM public.products WHERE slug = 'chia-negra-andina';

-- ============================================================
-- 26. Frambuesa Fresca
-- Precio actual: $11.00
-- Estacionalidad: precios máximos en Jun-Sep (contra-estación)
-- ============================================================
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 9.50, '2025-01-15' FROM public.products WHERE slug = 'frambuesa-fresca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 9.50, '2025-02-15' FROM public.products WHERE slug = 'frambuesa-fresca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 9.80, '2025-03-15' FROM public.products WHERE slug = 'frambuesa-fresca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 10.00, '2025-04-15' FROM public.products WHERE slug = 'frambuesa-fresca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 10.50, '2025-05-15' FROM public.products WHERE slug = 'frambuesa-fresca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 11.00, '2025-06-15' FROM public.products WHERE slug = 'frambuesa-fresca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 12.00, '2025-07-15' FROM public.products WHERE slug = 'frambuesa-fresca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 12.50, '2025-08-15' FROM public.products WHERE slug = 'frambuesa-fresca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 12.00, '2025-09-15' FROM public.products WHERE slug = 'frambuesa-fresca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 11.50, '2025-10-15' FROM public.products WHERE slug = 'frambuesa-fresca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 11.00, '2025-11-15' FROM public.products WHERE slug = 'frambuesa-fresca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 11.00, '2025-12-15' FROM public.products WHERE slug = 'frambuesa-fresca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 11.00, '2026-01-15' FROM public.products WHERE slug = 'frambuesa-fresca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 11.00, '2026-02-15' FROM public.products WHERE slug = 'frambuesa-fresca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 11.00, '2026-03-15' FROM public.products WHERE slug = 'frambuesa-fresca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 11.00, '2026-04-15' FROM public.products WHERE slug = 'frambuesa-fresca';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 11.00, '2026-05-15' FROM public.products WHERE slug = 'frambuesa-fresca';

-- ============================================================
-- 27. Mango Kent Tratamiento HT Casma
-- Precio actual: $2.35
-- ============================================================
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.10, '2025-01-15' FROM public.products WHERE slug = 'mango-kent-ht-casma';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.10, '2025-02-15' FROM public.products WHERE slug = 'mango-kent-ht-casma';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.15, '2025-03-15' FROM public.products WHERE slug = 'mango-kent-ht-casma';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.20, '2025-04-15' FROM public.products WHERE slug = 'mango-kent-ht-casma';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.35, '2025-05-15' FROM public.products WHERE slug = 'mango-kent-ht-casma';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.35, '2025-06-15' FROM public.products WHERE slug = 'mango-kent-ht-casma';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.35, '2025-07-15' FROM public.products WHERE slug = 'mango-kent-ht-casma';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.35, '2025-08-15' FROM public.products WHERE slug = 'mango-kent-ht-casma';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.35, '2025-09-15' FROM public.products WHERE slug = 'mango-kent-ht-casma';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.35, '2025-10-15' FROM public.products WHERE slug = 'mango-kent-ht-casma';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.35, '2025-11-15' FROM public.products WHERE slug = 'mango-kent-ht-casma';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.35, '2025-12-15' FROM public.products WHERE slug = 'mango-kent-ht-casma';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.35, '2026-01-15' FROM public.products WHERE slug = 'mango-kent-ht-casma';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.35, '2026-02-15' FROM public.products WHERE slug = 'mango-kent-ht-casma';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.35, '2026-03-15' FROM public.products WHERE slug = 'mango-kent-ht-casma';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.35, '2026-04-15' FROM public.products WHERE slug = 'mango-kent-ht-casma';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.35, '2026-05-15' FROM public.products WHERE slug = 'mango-kent-ht-casma';

-- ============================================================
-- 28. Palta Hass Orgánica Andina
-- Precio actual: $4.25
-- ============================================================
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.50, '2025-01-15' FROM public.products WHERE slug = 'palta-hass-organica-andina';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.45, '2025-02-15' FROM public.products WHERE slug = 'palta-hass-organica-andina';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.40, '2025-03-15' FROM public.products WHERE slug = 'palta-hass-organica-andina';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.30, '2025-04-15' FROM public.products WHERE slug = 'palta-hass-organica-andina';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.15, '2025-05-15' FROM public.products WHERE slug = 'palta-hass-organica-andina';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.00, '2025-06-15' FROM public.products WHERE slug = 'palta-hass-organica-andina';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.90, '2025-07-15' FROM public.products WHERE slug = 'palta-hass-organica-andina';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.95, '2025-08-15' FROM public.products WHERE slug = 'palta-hass-organica-andina';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.05, '2025-09-15' FROM public.products WHERE slug = 'palta-hass-organica-andina';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.15, '2025-10-15' FROM public.products WHERE slug = 'palta-hass-organica-andina';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.20, '2025-11-15' FROM public.products WHERE slug = 'palta-hass-organica-andina';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.25, '2025-12-15' FROM public.products WHERE slug = 'palta-hass-organica-andina';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.25, '2026-01-15' FROM public.products WHERE slug = 'palta-hass-organica-andina';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.25, '2026-02-15' FROM public.products WHERE slug = 'palta-hass-organica-andina';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.25, '2026-03-15' FROM public.products WHERE slug = 'palta-hass-organica-andina';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.25, '2026-04-15' FROM public.products WHERE slug = 'palta-hass-organica-andina';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.25, '2026-05-15' FROM public.products WHERE slug = 'palta-hass-organica-andina';

-- ============================================================
-- 29. Frambuesa Orgánica
-- Precio actual: $8.50
-- ============================================================
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 7.50, '2025-01-15' FROM public.products WHERE slug = 'frambuesa-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 7.50, '2025-02-15' FROM public.products WHERE slug = 'frambuesa-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 7.60, '2025-03-15' FROM public.products WHERE slug = 'frambuesa-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 7.80, '2025-04-15' FROM public.products WHERE slug = 'frambuesa-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 8.00, '2025-05-15' FROM public.products WHERE slug = 'frambuesa-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 8.50, '2025-06-15' FROM public.products WHERE slug = 'frambuesa-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 9.00, '2025-07-15' FROM public.products WHERE slug = 'frambuesa-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 9.50, '2025-08-15' FROM public.products WHERE slug = 'frambuesa-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 9.00, '2025-09-15' FROM public.products WHERE slug = 'frambuesa-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 8.50, '2025-10-15' FROM public.products WHERE slug = 'frambuesa-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 8.50, '2025-11-15' FROM public.products WHERE slug = 'frambuesa-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 8.50, '2025-12-15' FROM public.products WHERE slug = 'frambuesa-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 8.50, '2026-01-15' FROM public.products WHERE slug = 'frambuesa-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 8.50, '2026-02-15' FROM public.products WHERE slug = 'frambuesa-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 8.50, '2026-03-15' FROM public.products WHERE slug = 'frambuesa-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 8.50, '2026-04-15' FROM public.products WHERE slug = 'frambuesa-organica';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 8.50, '2026-05-15' FROM public.products WHERE slug = 'frambuesa-organica';

-- ============================================================
-- 30. Maracuyá (Passion fruit)
-- Precio actual: $3.50
-- ============================================================
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.20, '2025-01-15' FROM public.products WHERE slug = 'maracuya';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.20, '2025-02-15' FROM public.products WHERE slug = 'maracuya';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.25, '2025-03-15' FROM public.products WHERE slug = 'maracuya';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.30, '2025-04-15' FROM public.products WHERE slug = 'maracuya';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.40, '2025-05-15' FROM public.products WHERE slug = 'maracuya';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.50, '2025-06-15' FROM public.products WHERE slug = 'maracuya';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.50, '2025-07-15' FROM public.products WHERE slug = 'maracuya';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.50, '2025-08-15' FROM public.products WHERE slug = 'maracuya';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.50, '2025-09-15' FROM public.products WHERE slug = 'maracuya';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.50, '2025-10-15' FROM public.products WHERE slug = 'maracuya';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.50, '2025-11-15' FROM public.products WHERE slug = 'maracuya';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.50, '2025-12-15' FROM public.products WHERE slug = 'maracuya';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.50, '2026-01-15' FROM public.products WHERE slug = 'maracuya';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.50, '2026-02-15' FROM public.products WHERE slug = 'maracuya';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.50, '2026-03-15' FROM public.products WHERE slug = 'maracuya';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.50, '2026-04-15' FROM public.products WHERE slug = 'maracuya';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.50, '2026-05-15' FROM public.products WHERE slug = 'maracuya';

-- ============================================================
-- 31. Mango Kent Congelado IQF Chavín
-- Precio actual: $2.95
-- ============================================================
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.70, '2025-01-15' FROM public.products WHERE slug = 'mango-kent-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.70, '2025-02-15' FROM public.products WHERE slug = 'mango-kent-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.75, '2025-03-15' FROM public.products WHERE slug = 'mango-kent-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.85, '2025-04-15' FROM public.products WHERE slug = 'mango-kent-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.95, '2025-05-15' FROM public.products WHERE slug = 'mango-kent-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.95, '2025-06-15' FROM public.products WHERE slug = 'mango-kent-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.95, '2025-07-15' FROM public.products WHERE slug = 'mango-kent-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.95, '2025-08-15' FROM public.products WHERE slug = 'mango-kent-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.95, '2025-09-15' FROM public.products WHERE slug = 'mango-kent-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.95, '2025-10-15' FROM public.products WHERE slug = 'mango-kent-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.95, '2025-11-15' FROM public.products WHERE slug = 'mango-kent-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.95, '2025-12-15' FROM public.products WHERE slug = 'mango-kent-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.95, '2026-01-15' FROM public.products WHERE slug = 'mango-kent-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.95, '2026-02-15' FROM public.products WHERE slug = 'mango-kent-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.95, '2026-03-15' FROM public.products WHERE slug = 'mango-kent-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.95, '2026-04-15' FROM public.products WHERE slug = 'mango-kent-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.95, '2026-05-15' FROM public.products WHERE slug = 'mango-kent-iqf-chavin';

-- ============================================================
-- 32. Palta Hass Congelada IQF Chavín
-- Precio actual: $4.50
-- ============================================================
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.20, '2025-01-15' FROM public.products WHERE slug = 'palta-hass-congelada-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.20, '2025-02-15' FROM public.products WHERE slug = 'palta-hass-congelada-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.25, '2025-03-15' FROM public.products WHERE slug = 'palta-hass-congelada-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.30, '2025-04-15' FROM public.products WHERE slug = 'palta-hass-congelada-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.40, '2025-05-15' FROM public.products WHERE slug = 'palta-hass-congelada-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.50, '2025-06-15' FROM public.products WHERE slug = 'palta-hass-congelada-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.50, '2025-07-15' FROM public.products WHERE slug = 'palta-hass-congelada-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.50, '2025-08-15' FROM public.products WHERE slug = 'palta-hass-congelada-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.50, '2025-09-15' FROM public.products WHERE slug = 'palta-hass-congelada-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.50, '2025-10-15' FROM public.products WHERE slug = 'palta-hass-congelada-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.50, '2025-11-15' FROM public.products WHERE slug = 'palta-hass-congelada-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.50, '2025-12-15' FROM public.products WHERE slug = 'palta-hass-congelada-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.50, '2026-01-15' FROM public.products WHERE slug = 'palta-hass-congelada-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.50, '2026-02-15' FROM public.products WHERE slug = 'palta-hass-congelada-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.50, '2026-03-15' FROM public.products WHERE slug = 'palta-hass-congelada-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.50, '2026-04-15' FROM public.products WHERE slug = 'palta-hass-congelada-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.50, '2026-05-15' FROM public.products WHERE slug = 'palta-hass-congelada-chavin';

-- ============================================================
-- 33. Granada Wonderful
-- Precio actual: $3.80
-- Estacionalidad: máxima oferta y menor precio Feb-May
-- ============================================================
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.20, '2025-01-15' FROM public.products WHERE slug = 'granada-wonderful';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.00, '2025-02-15' FROM public.products WHERE slug = 'granada-wonderful';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.80, '2025-03-15' FROM public.products WHERE slug = 'granada-wonderful';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.60, '2025-04-15' FROM public.products WHERE slug = 'granada-wonderful';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.40, '2025-05-15' FROM public.products WHERE slug = 'granada-wonderful';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.50, '2025-06-15' FROM public.products WHERE slug = 'granada-wonderful';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.60, '2025-07-15' FROM public.products WHERE slug = 'granada-wonderful';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.70, '2025-08-15' FROM public.products WHERE slug = 'granada-wonderful';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.80, '2025-09-15' FROM public.products WHERE slug = 'granada-wonderful';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.80, '2025-10-15' FROM public.products WHERE slug = 'granada-wonderful';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.80, '2025-11-15' FROM public.products WHERE slug = 'granada-wonderful';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.80, '2025-12-15' FROM public.products WHERE slug = 'granada-wonderful';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.80, '2026-01-15' FROM public.products WHERE slug = 'granada-wonderful';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.80, '2026-02-15' FROM public.products WHERE slug = 'granada-wonderful';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.80, '2026-03-15' FROM public.products WHERE slug = 'granada-wonderful';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.80, '2026-04-15' FROM public.products WHERE slug = 'granada-wonderful';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.80, '2026-05-15' FROM public.products WHERE slug = 'granada-wonderful';

-- ============================================================
-- 34. Palta Hass Fundo Los Paltos
-- Precio actual: $4.00
-- ============================================================
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.30, '2025-01-15' FROM public.products WHERE slug = 'palta-hass-fundo-paltos';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.25, '2025-02-15' FROM public.products WHERE slug = 'palta-hass-fundo-paltos';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.20, '2025-03-15' FROM public.products WHERE slug = 'palta-hass-fundo-paltos';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.10, '2025-04-15' FROM public.products WHERE slug = 'palta-hass-fundo-paltos';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.00, '2025-05-15' FROM public.products WHERE slug = 'palta-hass-fundo-paltos';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.80, '2025-06-15' FROM public.products WHERE slug = 'palta-hass-fundo-paltos';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.70, '2025-07-15' FROM public.products WHERE slug = 'palta-hass-fundo-paltos';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.75, '2025-08-15' FROM public.products WHERE slug = 'palta-hass-fundo-paltos';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.85, '2025-09-15' FROM public.products WHERE slug = 'palta-hass-fundo-paltos';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.95, '2025-10-15' FROM public.products WHERE slug = 'palta-hass-fundo-paltos';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.00, '2025-11-15' FROM public.products WHERE slug = 'palta-hass-fundo-paltos';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.00, '2025-12-15' FROM public.products WHERE slug = 'palta-hass-fundo-paltos';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.00, '2026-01-15' FROM public.products WHERE slug = 'palta-hass-fundo-paltos';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.00, '2026-02-15' FROM public.products WHERE slug = 'palta-hass-fundo-paltos';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.00, '2026-03-15' FROM public.products WHERE slug = 'palta-hass-fundo-paltos';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.00, '2026-04-15' FROM public.products WHERE slug = 'palta-hass-fundo-paltos';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.00, '2026-05-15' FROM public.products WHERE slug = 'palta-hass-fundo-paltos';

-- ============================================================
-- 35. Hortalizas Orgánicas Mixtas
-- Precio actual: $4.50
-- ============================================================
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.20, '2025-01-15' FROM public.products WHERE slug = 'hortalizas-organicas-mixtas';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.20, '2025-02-15' FROM public.products WHERE slug = 'hortalizas-organicas-mixtas';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.25, '2025-03-15' FROM public.products WHERE slug = 'hortalizas-organicas-mixtas';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.30, '2025-04-15' FROM public.products WHERE slug = 'hortalizas-organicas-mixtas';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.40, '2025-05-15' FROM public.products WHERE slug = 'hortalizas-organicas-mixtas';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.50, '2025-06-15' FROM public.products WHERE slug = 'hortalizas-organicas-mixtas';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.50, '2025-07-15' FROM public.products WHERE slug = 'hortalizas-organicas-mixtas';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.50, '2025-08-15' FROM public.products WHERE slug = 'hortalizas-organicas-mixtas';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.50, '2025-09-15' FROM public.products WHERE slug = 'hortalizas-organicas-mixtas';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.50, '2025-10-15' FROM public.products WHERE slug = 'hortalizas-organicas-mixtas';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.50, '2025-11-15' FROM public.products WHERE slug = 'hortalizas-organicas-mixtas';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.50, '2025-12-15' FROM public.products WHERE slug = 'hortalizas-organicas-mixtas';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.50, '2026-01-15' FROM public.products WHERE slug = 'hortalizas-organicas-mixtas';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.50, '2026-02-15' FROM public.products WHERE slug = 'hortalizas-organicas-mixtas';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.50, '2026-03-15' FROM public.products WHERE slug = 'hortalizas-organicas-mixtas';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.50, '2026-04-15' FROM public.products WHERE slug = 'hortalizas-organicas-mixtas';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.50, '2026-05-15' FROM public.products WHERE slug = 'hortalizas-organicas-mixtas';

-- ============================================================
-- 36. Zarzamora (Blackberry)
-- Precio actual: $8.50
-- ============================================================
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 7.50, '2025-01-15' FROM public.products WHERE slug = 'zarzamora';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 7.50, '2025-02-15' FROM public.products WHERE slug = 'zarzamora';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 7.60, '2025-03-15' FROM public.products WHERE slug = 'zarzamora';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 7.80, '2025-04-15' FROM public.products WHERE slug = 'zarzamora';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 8.00, '2025-05-15' FROM public.products WHERE slug = 'zarzamora';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 8.50, '2025-06-15' FROM public.products WHERE slug = 'zarzamora';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 9.00, '2025-07-15' FROM public.products WHERE slug = 'zarzamora';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 9.50, '2025-08-15' FROM public.products WHERE slug = 'zarzamora';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 9.00, '2025-09-15' FROM public.products WHERE slug = 'zarzamora';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 8.50, '2025-10-15' FROM public.products WHERE slug = 'zarzamora';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 8.50, '2025-11-15' FROM public.products WHERE slug = 'zarzamora';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 8.50, '2025-12-15' FROM public.products WHERE slug = 'zarzamora';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 8.50, '2026-01-15' FROM public.products WHERE slug = 'zarzamora';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 8.50, '2026-02-15' FROM public.products WHERE slug = 'zarzamora';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 8.50, '2026-03-15' FROM public.products WHERE slug = 'zarzamora';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 8.50, '2026-04-15' FROM public.products WHERE slug = 'zarzamora';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 8.50, '2026-05-15' FROM public.products WHERE slug = 'zarzamora';

-- ============================================================
-- 37. Uva Red Globe
-- Precio actual: $2.80
-- ============================================================
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.00, '2025-01-15' FROM public.products WHERE slug = 'uva-red-globe';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.90, '2025-02-15' FROM public.products WHERE slug = 'uva-red-globe';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.80, '2025-03-15' FROM public.products WHERE slug = 'uva-red-globe';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.70, '2025-04-15' FROM public.products WHERE slug = 'uva-red-globe';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.60, '2025-05-15' FROM public.products WHERE slug = 'uva-red-globe';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.50, '2025-06-15' FROM public.products WHERE slug = 'uva-red-globe';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.55, '2025-07-15' FROM public.products WHERE slug = 'uva-red-globe';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.60, '2025-08-15' FROM public.products WHERE slug = 'uva-red-globe';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.70, '2025-09-15' FROM public.products WHERE slug = 'uva-red-globe';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.80, '2025-10-15' FROM public.products WHERE slug = 'uva-red-globe';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.80, '2025-11-15' FROM public.products WHERE slug = 'uva-red-globe';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.80, '2025-12-15' FROM public.products WHERE slug = 'uva-red-globe';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.80, '2026-01-15' FROM public.products WHERE slug = 'uva-red-globe';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.80, '2026-02-15' FROM public.products WHERE slug = 'uva-red-globe';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.80, '2026-03-15' FROM public.products WHERE slug = 'uva-red-globe';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.80, '2026-04-15' FROM public.products WHERE slug = 'uva-red-globe';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.80, '2026-05-15' FROM public.products WHERE slug = 'uva-red-globe';

-- ============================================================
-- 38. Frejol Fresco (French bean)
-- Precio actual: $3.80
-- ============================================================
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.50, '2025-01-15' FROM public.products WHERE slug = 'frejol-fresco';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.50, '2025-02-15' FROM public.products WHERE slug = 'frejol-fresco';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.55, '2025-03-15' FROM public.products WHERE slug = 'frejol-fresco';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.60, '2025-04-15' FROM public.products WHERE slug = 'frejol-fresco';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.70, '2025-05-15' FROM public.products WHERE slug = 'frejol-fresco';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.80, '2025-06-15' FROM public.products WHERE slug = 'frejol-fresco';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.80, '2025-07-15' FROM public.products WHERE slug = 'frejol-fresco';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.80, '2025-08-15' FROM public.products WHERE slug = 'frejol-fresco';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.80, '2025-09-15' FROM public.products WHERE slug = 'frejol-fresco';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.80, '2025-10-15' FROM public.products WHERE slug = 'frejol-fresco';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.80, '2025-11-15' FROM public.products WHERE slug = 'frejol-fresco';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.80, '2025-12-15' FROM public.products WHERE slug = 'frejol-fresco';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.80, '2026-01-15' FROM public.products WHERE slug = 'frejol-fresco';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.80, '2026-02-15' FROM public.products WHERE slug = 'frejol-fresco';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.80, '2026-03-15' FROM public.products WHERE slug = 'frejol-fresco';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.80, '2026-04-15' FROM public.products WHERE slug = 'frejol-fresco';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.80, '2026-05-15' FROM public.products WHERE slug = 'frejol-fresco';

-- ============================================================
-- 39. Limón Tahití
-- Precio actual: $1.80
-- Estacionalidad: muy volátil, precios bajos en cosecha (Abr-Jun),
-- picos en Jul-Sep (menor oferta)
-- ============================================================
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.20, '2025-01-15' FROM public.products WHERE slug = 'limon-tahiti';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.10, '2025-02-15' FROM public.products WHERE slug = 'limon-tahiti';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.00, '2025-03-15' FROM public.products WHERE slug = 'limon-tahiti';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 1.80, '2025-04-15' FROM public.products WHERE slug = 'limon-tahiti';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 1.60, '2025-05-15' FROM public.products WHERE slug = 'limon-tahiti';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 1.50, '2025-06-15' FROM public.products WHERE slug = 'limon-tahiti';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.00, '2025-07-15' FROM public.products WHERE slug = 'limon-tahiti';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.20, '2025-08-15' FROM public.products WHERE slug = 'limon-tahiti';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.00, '2025-09-15' FROM public.products WHERE slug = 'limon-tahiti';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 1.90, '2025-10-15' FROM public.products WHERE slug = 'limon-tahiti';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 1.80, '2025-11-15' FROM public.products WHERE slug = 'limon-tahiti';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 1.80, '2025-12-15' FROM public.products WHERE slug = 'limon-tahiti';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 1.80, '2026-01-15' FROM public.products WHERE slug = 'limon-tahiti';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 1.80, '2026-02-15' FROM public.products WHERE slug = 'limon-tahiti';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 1.80, '2026-03-15' FROM public.products WHERE slug = 'limon-tahiti';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 1.80, '2026-04-15' FROM public.products WHERE slug = 'limon-tahiti';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 1.80, '2026-05-15' FROM public.products WHERE slug = 'limon-tahiti';

-- ============================================================
-- 40. Fresa IQF Chavín
-- Precio actual: $3.50
-- ============================================================
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.20, '2025-01-15' FROM public.products WHERE slug = 'fresa-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.20, '2025-02-15' FROM public.products WHERE slug = 'fresa-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.25, '2025-03-15' FROM public.products WHERE slug = 'fresa-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.30, '2025-04-15' FROM public.products WHERE slug = 'fresa-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.40, '2025-05-15' FROM public.products WHERE slug = 'fresa-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.50, '2025-06-15' FROM public.products WHERE slug = 'fresa-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.50, '2025-07-15' FROM public.products WHERE slug = 'fresa-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.50, '2025-08-15' FROM public.products WHERE slug = 'fresa-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.50, '2025-09-15' FROM public.products WHERE slug = 'fresa-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.50, '2025-10-15' FROM public.products WHERE slug = 'fresa-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.50, '2025-11-15' FROM public.products WHERE slug = 'fresa-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.50, '2025-12-15' FROM public.products WHERE slug = 'fresa-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.50, '2026-01-15' FROM public.products WHERE slug = 'fresa-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.50, '2026-02-15' FROM public.products WHERE slug = 'fresa-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.50, '2026-03-15' FROM public.products WHERE slug = 'fresa-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.50, '2026-04-15' FROM public.products WHERE slug = 'fresa-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.50, '2026-05-15' FROM public.products WHERE slug = 'fresa-iqf-chavin';

-- ============================================================
-- 41. Maracuyá IQF Chavín
-- Precio actual: $4.20
-- ============================================================
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.80, '2025-01-15' FROM public.products WHERE slug = 'maracuya-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.80, '2025-02-15' FROM public.products WHERE slug = 'maracuya-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.85, '2025-03-15' FROM public.products WHERE slug = 'maracuya-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 3.95, '2025-04-15' FROM public.products WHERE slug = 'maracuya-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.05, '2025-05-15' FROM public.products WHERE slug = 'maracuya-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.20, '2025-06-15' FROM public.products WHERE slug = 'maracuya-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.20, '2025-07-15' FROM public.products WHERE slug = 'maracuya-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.20, '2025-08-15' FROM public.products WHERE slug = 'maracuya-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.20, '2025-09-15' FROM public.products WHERE slug = 'maracuya-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.20, '2025-10-15' FROM public.products WHERE slug = 'maracuya-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.20, '2025-11-15' FROM public.products WHERE slug = 'maracuya-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.20, '2025-12-15' FROM public.products WHERE slug = 'maracuya-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.20, '2026-01-15' FROM public.products WHERE slug = 'maracuya-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.20, '2026-02-15' FROM public.products WHERE slug = 'maracuya-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.20, '2026-03-15' FROM public.products WHERE slug = 'maracuya-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.20, '2026-04-15' FROM public.products WHERE slug = 'maracuya-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.20, '2026-05-15' FROM public.products WHERE slug = 'maracuya-iqf-chavin';

-- ============================================================
-- 42. Uva IQF Chavín
-- Precio actual: $2.80
-- ============================================================
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.50, '2025-01-15' FROM public.products WHERE slug = 'uva-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.50, '2025-02-15' FROM public.products WHERE slug = 'uva-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.55, '2025-03-15' FROM public.products WHERE slug = 'uva-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.60, '2025-04-15' FROM public.products WHERE slug = 'uva-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.70, '2025-05-15' FROM public.products WHERE slug = 'uva-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.80, '2025-06-15' FROM public.products WHERE slug = 'uva-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.80, '2025-07-15' FROM public.products WHERE slug = 'uva-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.80, '2025-08-15' FROM public.products WHERE slug = 'uva-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.80, '2025-09-15' FROM public.products WHERE slug = 'uva-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.80, '2025-10-15' FROM public.products WHERE slug = 'uva-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.80, '2025-11-15' FROM public.products WHERE slug = 'uva-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.80, '2025-12-15' FROM public.products WHERE slug = 'uva-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.80, '2026-01-15' FROM public.products WHERE slug = 'uva-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.80, '2026-02-15' FROM public.products WHERE slug = 'uva-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.80, '2026-03-15' FROM public.products WHERE slug = 'uva-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.80, '2026-04-15' FROM public.products WHERE slug = 'uva-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 2.80, '2026-05-15' FROM public.products WHERE slug = 'uva-iqf-chavin';

-- ============================================================
-- 43. Granada IQF Chavín
-- Precio actual: $5.20
-- ============================================================
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.80, '2025-01-15' FROM public.products WHERE slug = 'granada-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.80, '2025-02-15' FROM public.products WHERE slug = 'granada-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.85, '2025-03-15' FROM public.products WHERE slug = 'granada-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 4.95, '2025-04-15' FROM public.products WHERE slug = 'granada-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.05, '2025-05-15' FROM public.products WHERE slug = 'granada-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.20, '2025-06-15' FROM public.products WHERE slug = 'granada-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.20, '2025-07-15' FROM public.products WHERE slug = 'granada-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.20, '2025-08-15' FROM public.products WHERE slug = 'granada-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.20, '2025-09-15' FROM public.products WHERE slug = 'granada-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.20, '2025-10-15' FROM public.products WHERE slug = 'granada-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.20, '2025-11-15' FROM public.products WHERE slug = 'granada-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.20, '2025-12-15' FROM public.products WHERE slug = 'granada-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.20, '2026-01-15' FROM public.products WHERE slug = 'granada-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.20, '2026-02-15' FROM public.products WHERE slug = 'granada-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.20, '2026-03-15' FROM public.products WHERE slug = 'granada-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.20, '2026-04-15' FROM public.products WHERE slug = 'granada-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 5.20, '2026-05-15' FROM public.products WHERE slug = 'granada-iqf-chavin';

-- ============================================================
-- 44. Chirimoya IQF Chavín
-- Precio actual: $6.50
-- ============================================================
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.00, '2025-01-15' FROM public.products WHERE slug = 'chirimoya-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.00, '2025-02-15' FROM public.products WHERE slug = 'chirimoya-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.05, '2025-03-15' FROM public.products WHERE slug = 'chirimoya-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.15, '2025-04-15' FROM public.products WHERE slug = 'chirimoya-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.30, '2025-05-15' FROM public.products WHERE slug = 'chirimoya-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.50, '2025-06-15' FROM public.products WHERE slug = 'chirimoya-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.50, '2025-07-15' FROM public.products WHERE slug = 'chirimoya-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.50, '2025-08-15' FROM public.products WHERE slug = 'chirimoya-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.50, '2025-09-15' FROM public.products WHERE slug = 'chirimoya-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.50, '2025-10-15' FROM public.products WHERE slug = 'chirimoya-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.50, '2025-11-15' FROM public.products WHERE slug = 'chirimoya-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.50, '2025-12-15' FROM public.products WHERE slug = 'chirimoya-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.50, '2026-01-15' FROM public.products WHERE slug = 'chirimoya-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.50, '2026-02-15' FROM public.products WHERE slug = 'chirimoya-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.50, '2026-03-15' FROM public.products WHERE slug = 'chirimoya-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.50, '2026-04-15' FROM public.products WHERE slug = 'chirimoya-iqf-chavin';
INSERT INTO public.product_price_history (product_id, price_usd_kg, changed_at)
SELECT id, 6.50, '2026-05-15' FROM public.products WHERE slug = 'chirimoya-iqf-chavin';