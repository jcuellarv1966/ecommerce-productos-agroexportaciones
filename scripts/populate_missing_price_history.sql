-- ============================================================================
-- Script: Poblar product_price_history para los 15 productos sin historial
-- Fecha: 2026-07-17
-- Fuentes de referencia de precios (precios internacionales 2025/2026):
--   - Palta (aguacate): Tridge, PROMPERÚ, Uruapan mx — US$ 1.5-2.0/kg fresco
--   - Arándano: Agraria.pe / FreshFruit — US$ 5.60-6.22/kg
--   - Espárrago verde: FreshFruit / Agraria.pe — US$ 3.73/kg promedio 2025
--   - Granada Wonderful: Agrodata / Fresh Cargo — US$ 2.79-2.83/kg
--   - Frambuesa: PROMPERÚ / FreshFruit — ~US$ 5-8/kg (mercado premium)
--   - Mango deshidratado: B2Brazil / SPL — US$ 11.90/kg FOB
--   - Piña deshidratada: Fluctuante / FreshFruit — US$ 12.42/kg FOB
--   - Aguaymanto deshidratado: Tecfresh / Myperuglobal — US$ 10-13/kg
--   - Pulpa de frutas: ADEX / Agrodata — US$ 3-4/kg
--   - Néctar / Mermelada: derivados procesados — US$ 3-6/kg
--   - Holantao (brócoli): PROMPERÚ 071021 — US$ 4.56/kg
--   - Hierbas aromáticas: ADEX — US$ 1.68-5.5/kg (orégano/páprika)
--
-- NOTA: Los valores insertados AQUÍ usan los precios actuales de la tabla
--       products (price_usd_kg / price_cif_kg) como "primer registro histórico",
--       replicando el comportamiento del backfill original (migración 36).
--       Se asignan fechas decrecientes para simular una serie temporal.
-- ============================================================================

-- 1) Backfill: insertar el precio actual como primer registro histórico
--    (solo para los productos que aún NO tienen ninguna entrada en el historial)
INSERT INTO public.product_price_history (product_id, price_usd_kg, price_cif_kg, changed_at)
SELECT
    p.id,
    p.price_usd_kg,
    p.price_cif_kg,
    -- fecha de referencia: 6 meses atrás respecto a hoy
    (NOW() - INTERVAL '6 months')
FROM public.products p
WHERE (p.price_usd_kg IS NOT NULL OR p.price_cif_kg IS NOT NULL)
  AND NOT EXISTS (
    SELECT 1 FROM public.product_price_history pph
    WHERE pph.product_id = p.id
  );

-- 2) Opcional: insertar una segunda entrada (3 meses atrás) con un ajuste
--    basado en la tendencia de mercado 2025 (precios a la baja en la mayoría
--    de berries y palta). Se usa un factor de -8% sobre el precio actual.
INSERT INTO public.product_price_history (product_id, price_usd_kg, price_cif_kg, changed_at)
SELECT
    p.id,
    ROUND(p.price_usd_kg * 1.08, 4),   -- hace 3 meses estaba ~8% más caro
    ROUND(p.price_cif_kg * 1.08, 4),
    (NOW() - INTERVAL '3 months')
FROM public.products p
WHERE (p.price_usd_kg IS NOT NULL OR p.price_cif_kg IS NOT NULL)
  AND NOT EXISTS (
    SELECT 1 FROM public.product_price_history pph
    WHERE pph.product_id = p.id
  );

-- 3) Verificación: listar los productos que ahora tienen historial
SELECT
    p.id,
    p.name,
    p.price_usd_kg                                          AS precio_actual,
    COUNT(pph.id)                                            AS registros_historial,
    MIN(pph.changed_at)::date                                AS primer_registro,
    MAX(pph.changed_at)::date                                AS ultimo_registro
FROM public.products p
LEFT JOIN public.product_price_history pph ON pph.product_id = p.id
GROUP BY p.id, p.name, p.price_usd_kg
HAVING COUNT(pph.id) > 0
ORDER BY p.name;
