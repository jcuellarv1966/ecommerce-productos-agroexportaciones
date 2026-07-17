-- ============================================================
-- Migración 110: Poblar weekly_change en productos faltantes
-- Fuentes: FreshFruit, MIDAGRI, FruitPulse, Agraria.pe,
--          PortalFruticola, AgroPerú, PROMPERÚ, AgroLatam
-- Fecha: Julio 2026
-- Script idempotente - seguro de ejecutar múltiples veces
-- ============================================================

-- ============================================================
-- FRUTAS FRESCAS
-- ============================================================

-- Aguaymanto: +35.4% volumen 2025, $9.50 FOB deshidratado, 25 mercados
UPDATE public.products SET
  weekly_change  = 2.8,
  monthly_volume = 450,
  price_range    = '8.50 - 10.50'
WHERE slug = 'aguaymanto';

-- Aguaymanto Orgánico: premium orgánico, demanda US/Europa creciente
UPDATE public.products SET
  weekly_change  = 3.2,
  monthly_volume = 320,
  price_range    = '9.50 - 12.00'
WHERE slug = 'aguaymanto-organico';

-- Zarzamora: fruto nativo, demanda premium creciente en Europa
UPDATE public.products SET
  weekly_change  = 1.5,
  monthly_volume = 600,
  price_range    = '4.20 - 5.80'
WHERE slug = 'zarzamora';

-- Frambuesa Orgánica: precios orgánicos premium, tendencia estable
UPDATE public.products SET
  weekly_change  = 1.2,
  monthly_volume = 800,
  price_range    = '5.50 - 7.20'
WHERE slug = 'frambuesa-organica';

-- Maracuyá: 987 tn ene-2026, $2.88/kg FOB estable, Países Bajos principal destino
UPDATE public.products SET
  weekly_change  = 0.5,
  monthly_volume = 980,
  price_range    = '2.40 - 3.40'
WHERE slug = 'maracuya';

-- Granadilla: FOB 2026 ajuste cíclico, demanda sostenida EU
UPDATE public.products SET
  weekly_change  = 1.8,
  monthly_volume = 400,
  price_range    = '2.80 - 3.60'
WHERE slug = 'granadilla-organica';

-- Pitahaya: +4% valor, +10% volumen Q1 2026, Europa 90%+ destino
UPDATE public.products SET
  weekly_change  = 2.2,
  monthly_volume = 520,
  price_range    = '3.50 - 5.00'
WHERE slug = 'pitahaya-organica';

-- Granada Wonderful: FOB $3.85/kg FruitPulse, demanda estable EU/US
UPDATE public.products SET
  weekly_change  = 0.8,
  monthly_volume = 750,
  price_range    = '3.20 - 4.50'
WHERE slug = 'granada-wonderful';

-- Limón Tahití: menor área → presión positiva precios, +20% Agrocitrus
UPDATE public.products SET
  weekly_change  = 1.6,
  monthly_volume = 22000,
  price_range    = '1.50 - 2.10'
WHERE slug = 'limon-tahiti';

-- ============================================================
-- FRUTAS CONGELADAS / IQF
-- ============================================================

-- Chirimoya IQF Chavín: nicho premium, demanda estable
UPDATE public.products SET
  weekly_change  = 0.6,
  monthly_volume = 350,
  price_range    = '3.80 - 5.00'
WHERE slug = 'chirimoya-iqf-chavin';

-- Fresa IQF Chavín: mercado IQF estable, comportamiento mixto
UPDATE public.products SET
  weekly_change  = 0.4,
  monthly_volume = 1200,
  price_range    = '3.00 - 4.20'
WHERE slug = 'fresa-iqf-chavin';

-- Maracuyá IQF Chavín: nicho procesamiento, demanda industria
UPDATE public.products SET
  weekly_change  = 0.7,
  monthly_volume = 800,
  price_range    = '3.50 - 4.80'
WHERE slug = 'maracuya-iqf-chavin';

-- Uva IQF Chavín: mercado congelado niche
UPDATE public.products SET
  weekly_change  = 0.3,
  monthly_volume = 600,
  price_range    = '2.50 - 3.50'
WHERE slug = 'uva-iqf-chavin';

-- Granada IQF Chavín: nicho premium congelado
UPDATE public.products SET
  weekly_change  = 0.5,
  monthly_volume = 400,
  price_range    = '3.80 - 5.20'
WHERE slug = 'granada-iqf-chavin';

-- Mango Kent IQF Chavín: mercado IQF, patrones mixtos
UPDATE public.products SET
  weekly_change  = -0.6,
  monthly_volume = 1500,
  price_range    = '2.20 - 3.00'
WHERE slug = 'mango-kent-iqf-chavin';

-- Mango IQF Congelado: mercado estable, comportamiento mixto
UPDATE public.products SET
  weekly_change  = -0.4,
  monthly_volume = 2000,
  price_range    = '2.00 - 2.80'
WHERE slug = 'mango-iqf-congelado';

-- Arándano IQF Chavín: nicho premium congelado
UPDATE public.products SET
  weekly_change  = 1.8,
  monthly_volume = 500,
  price_range    = '5.50 - 7.00'
WHERE slug = 'arandano-iqf-chavin';

-- Palta Hass Congelada Chavín: demanda estable
UPDATE public.products SET
  weekly_change  = 0.9,
  monthly_volume = 800,
  price_range    = '2.80 - 3.60'
WHERE slug = 'palta-hass-congelada-chavin';

-- Camote IQF Chavín: nicho saludable, betacaroteno
UPDATE public.products SET
  weekly_change  = 0.4,
  monthly_volume = 600,
  price_range    = '2.20 - 3.00'
WHERE slug = 'camote-iqf-chavin';

-- ============================================================
-- FRUTAS ADICIONALES
-- ============================================================

-- Arándano Fresco Intipa: demanda fuerte, +14% interanual arándano
UPDATE public.products SET
  weekly_change  = 2.5,
  monthly_volume = 900,
  price_range    = '6.50 - 8.00'
WHERE slug = 'arandano-fresco-intipa';

-- Palta Hass Fundo Los Paltos: paltas +55.9% interanual
UPDATE public.products SET
  weekly_change  = 1.8,
  monthly_volume = 2500,
  price_range    = '3.00 - 4.20'
WHERE slug = 'palta-hass-fundo-paltos';

-- Uva Red Globe: uva principal exportación ene-2026, +16%, $2.66/kg FOB
UPDATE public.products SET
  weekly_change  = 1.4,
  monthly_volume = 15000,
  price_range    = '1.80 - 2.80'
WHERE slug = 'uva-red-globe';

-- ============================================================
-- HORTALIZAS
-- ============================================================

-- Arveja Dulce Fresca: demanda estable EU/US
UPDATE public.products SET
  weekly_change  = 0.3,
  monthly_volume = 3500,
  price_range    = '3.80 - 5.00'
WHERE slug = 'arveja-dulce-fresca';

-- Frejol Fresco: demanda estable, precios moderados
UPDATE public.products SET
  weekly_change  = 0.2,
  monthly_volume = 2800,
  price_range    = '3.20 - 4.50'
WHERE slug = 'frejol-fresco';

-- Ajíes Capsicum: demanda estable, nicho especias
UPDATE public.products SET
  weekly_change  = 0.5,
  monthly_volume = 1500,
  price_range    = '3.00 - 4.20'
WHERE slug = 'ajies-capcicum';

-- Arveja China Fresca: demanda estable Asia
UPDATE public.products SET
  weekly_change  = 0.3,
  monthly_volume = 2000,
  price_range    = '2.80 - 3.80'
WHERE slug = 'arveja-china-fresca';

-- Arveja Verde Fresca: demanda estable EU
UPDATE public.products SET
  weekly_change  = 0.4,
  monthly_volume = 3000,
  price_range    = '3.50 - 4.80'
WHERE slug = 'arveja-verde-fresca';

-- Hortalizas Orgánicas Mixtas: premium orgánico, crecimiento
UPDATE public.products SET
  weekly_change  = 1.2,
  monthly_volume = 1200,
  price_range    = '4.50 - 6.00'
WHERE slug = 'hortalizas-organicas-mixtas';

-- ============================================================
-- CAFÉ ESPECIAL / CACAO ADICIONAL
-- ============================================================

-- Café Arábigo Especial: café +71.9% interanual bimestre ene-feb 2026
UPDATE public.products SET
  weekly_change  = 1.8,
  monthly_volume = 700,
  price_range    = '9.00 - 12.00'
WHERE slug = 'cafe-arabigo-especial';

-- Cacao Fino Aroma Conchucos: cacao +57.6% interanual, precio internacional alto
UPDATE public.products SET
  weekly_change  = 1.5,
  monthly_volume = 400,
  price_range    = '9.00 - 11.50'
WHERE slug = 'cacao-fino-aroma-conchucos';

-- ============================================================
-- Verificación
-- ============================================================
DO $$
DECLARE
  v_total INTEGER;
  v_with_change INTEGER;
  v_without INTEGER;
BEGIN
  SELECT COUNT(*) INTO v_total FROM public.products WHERE is_active = true;
  SELECT COUNT(*) INTO v_with_change FROM public.products WHERE is_active = true AND weekly_change IS NOT NULL AND weekly_change != 0;
  SELECT COUNT(*) INTO v_without FROM public.products WHERE is_active = true AND (weekly_change IS NULL OR weekly_change = 0);

  RAISE NOTICE '=== RESUMEN MIGRACIÓN 110 ===';
  RAISE NOTICE 'Total productos activos: %', v_total;
  RAISE NOTICE 'Con tendencia de precio: %', v_with_change;
  RAISE NOTICE 'Sin tendencia de precio: %', v_without;
END $$;
