-- ============================================================
-- Migración 113: Poblar weekly_change para productos nuevos
-- Fuentes: FreshFruit, MIDAGRI, FruitPulse, Agraria.pe,
--          PortalFruticola, AgroPerú, PROMPERÚ, AgroLatam
-- Fecha: Julio 2026
-- Script idempotente - seguro de ejecutar múltiples veces
-- ============================================================

-- ============================================================
-- EDIFLOR - Aceites de palta NutriAvo
-- ============================================================

-- Aceite de Palta Extra Virgen NutriAvo: -1.1% por exceso de oferta regional
UPDATE public.products SET
  weekly_change  = -1.1,
  monthly_volume = 200,
  price_range    = '6.60 - 9.75',
  updated_at     = NOW()
WHERE slug = 'aceite-palta-nutriavo';

-- Aceite de Palta Aromatizado NutriAvo: -1.1% por exceso de oferta regional
UPDATE public.products SET
  weekly_change  = -1.1,
  monthly_volume = 150,
  price_range    = '7.50 - 11.00',
  updated_at     = NOW()
WHERE slug = 'aceite-palta-aromatizado-nutriavo';

-- ============================================================
-- AGRONESIS - Productos Alysol
-- ============================================================

-- Frambuesa Fresca Agronesis: +2.5% demanda premium Europa
UPDATE public.products SET
  weekly_change  = 2.5,
  monthly_volume = 2,
  price_range    = '2.45 - 10.83',
  updated_at     = NOW()
WHERE slug = 'frambuesa-fresca-agronesis';

-- Pulpa de Frutas Alysol: +0.3% estable
UPDATE public.products SET
  weekly_change  = 0.3,
  monthly_volume = 1500,
  price_range    = '2.10 - 3.00',
  updated_at     = NOW()
WHERE slug = 'pulpa-frutas-alysol';

-- Mermelada Frutos del Bosque Alysol: +0.2% estable
UPDATE public.products SET
  weekly_change  = 0.2,
  monthly_volume = 50,
  price_range    = '2.50 - 4.50',
  updated_at     = NOW()
WHERE slug = 'mermelada-frutos-bosque-alysol';

-- Néctar Frutos del Bosque Alysol: +0.1% estable
UPDATE public.products SET
  weekly_change  = 0.1,
  monthly_volume = 200,
  price_range    = '1.20 - 2.50',
  updated_at     = NOW()
WHERE slug = 'nectar-frutos-bosque-alysol';

-- ============================================================
-- GREEN VEGETABLES - Productos
-- ============================================================

-- Arándano Fresco Green Vegetables: +5.2% demanda Asia
UPDATE public.products SET
  weekly_change  = 5.2,
  monthly_volume = 40000,
  price_range    = '2.00 - 14.00',
  updated_at     = NOW()
WHERE slug = 'arandano-fresco-green-vegetables';

-- Holantao Fresco Green Vegetables: +0.1% estable
UPDATE public.products SET
  weekly_change  = 0.1,
  monthly_volume = 67,
  price_range    = '1.89 - 5.88',
  updated_at     = NOW()
WHERE slug = 'holantao-fresco-green-vegetables';

-- Hierbas Aromáticas Green Vegetables: +0.4% demanda gastronómica
UPDATE public.products SET
  weekly_change  = 0.4,
  monthly_volume = 6663,
  price_range    = '4.13 - 4.25',
  updated_at     = NOW()
WHERE slug = 'hierbas-aromaticas-green-vegetables';

-- ============================================================
-- ATHOS - Productos adicionales
-- ============================================================

-- Granada Wonderful Athos: +3.7% demanda premium
UPDATE public.products SET
  weekly_change  = 3.7,
  monthly_volume = 10300,
  price_range    = '1.31 - 3.85',
  updated_at     = NOW()
WHERE slug = 'granada-wonderful-athos';

-- Espárrago Verde Athos: +0.5% estable
UPDATE public.products SET
  weekly_change  = 0.5,
  monthly_volume = 8800,
  price_range    = '3.00 - 5.00',
  updated_at     = NOW()
WHERE slug = 'esparrago-verde-athos';

-- ============================================================
-- ESTANISLAO DEL CHIMÚ - Palta Zutano
-- ============================================================

-- Palta Zutano Estanislao: -2.1% exceso de oferta Hass
UPDATE public.products SET
  weekly_change  = -2.1,
  monthly_volume = 5000,
  price_range    = '1.50 - 2.65',
  updated_at     = NOW()
WHERE slug = 'palta-zutano-estanislao';
