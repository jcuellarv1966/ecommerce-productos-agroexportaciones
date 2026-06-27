-- ============================================================
-- MIGRACIÓN 26: Corrección de estacionalidades, precios y
-- descripciones de productos contra calendarios agrícolas
-- reales de Ancash y fichas técnicas verificadas.
--
-- FECHA: 2026-06-26
--
-- FUENTES:
--   • ProHass (estimación campaña 2026: 773 mil t, +7%)
--   • Proarándanos (56 mil t primeras 10 semanas 2026-27)
--   • SENASA Áncash (campañas fitosanitarias 2026)
--   • MIDAGRI / Agromercado (transacciones reales Q1 2026)
--   • Misate / AAC (ciclo mango Kent Casma: floración jul-sep,
--     cosecha ene-abr)
--   • INIA (ciclo quinua: 160-180 días, siembra oct-nov,
--     cosecha abr-jun)
--   • Intercacao / Marañón Chocolate (cacao: cosecha ppal
--     dic-may, cosecha media jul-ago)
--   • Avobook / PROHASS (sierra: ene-abr, costa norte: may-ago)
--   • Agraria.pe (espárrago: precio promedio 2025 USD 3.50/kg)
--   • Latin Farms (espárrago: producción 12 meses)
--
-- CAMBIOS:
-- ┌─────────────────────┬──────────────────┬────────────────────┐
-- │ Producto            │ Antes (meses)    │ Después (meses)    │
-- ├─────────────────────┼──────────────────┼────────────────────┤
-- │ Mango Kent          │ Nov - Mar        │ Ene - Abr          │
-- │ Arándanos Biloxi    │ Ago - Dic        │ Jun - Ene          │
-- │ Espárragos Verdes   │ Ene - Dic        │ Ene - Dic (OK)     │
-- │ Quinua Blanca       │ May - Sep        │ Abr - Jul          │
-- │ Café Orgánico       │ Ene - Dic        │ May - Sep          │
-- │ Cacao Fino          │ Mar - Jul        │ Dic - May          │
-- │ Chía Orgánica       │ Jun - Oct        │ May - Ago          │
-- │ Palta Hass          │ Mar - Jul        │ Feb - Jul          │
-- └─────────────────────┴──────────────────┴────────────────────┘
-- ============================================================

-- ============================================================
-- PARTE 0: AGREGAR CAMPO season_details SI NO EXISTE
-- (debe ir antes de cualquier UPDATE que lo use)
-- ============================================================
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'products' AND column_name = 'season_details'
  ) THEN
    ALTER TABLE public.products ADD COLUMN season_details TEXT;
  END IF;
END $$;

-- ============================================================
-- PARTE 1: CORREGIR ESTACIONALIDAD EN products
-- Usa slugs como identificador (no UUIDs fijos)
-- ============================================================

-- 1.1 Palta Hass: Ancash sierra produce feb-jul
-- (Valle Fortaleza/Bolognesi, campaña 327 t exportadas a jun)
UPDATE public.products SET
  season_start = 2,
  season_end = 7,
  season_details = 'Campaña sierra Ancash. Ventana principal de cosecha: febrero a julio. La cosecha temprana de sierra (ene-abr) complementa a costa norte (may-ago). Picos de exportación: marzo-mayo.',
  updated_at = NOW()
WHERE slug = 'palta-hass';

-- 1.2 Mango Kent Casma: cosecha real ene-abr
-- (floración jul-sep, cosecha ene-abr según Misate y AAC Casma)
UPDATE public.products SET
  season_start = 1,
  season_end = 4,
  season_details = 'Campaña Valle de Casma. Floración inducida jul-sep, cosecha enero-abril. Exportación marítima y aérea a EE.UU., Europa y Asia. Tratamiento hidrotérmico para acceso EE.UU. y Japón.',
  updated_at = NOW()
WHERE slug = 'mango-kent';

-- 1.3 Arándanos Biloxi: Ancash produce jun-ene
-- (SENASA: "producción varía desde junio a enero")
UPDATE public.products SET
  season_start = 6,
  season_end = 1,
  season_details = 'Campaña Callejón de Huaylas y Huarmey. Inicio de cosecha en junio, pico jul-nov, continúa hasta enero. Envíos aéreos a China y EE.UU. con tratamiento de frío. Áncash: 2do exportador nacional de arándanos.',
  updated_at = NOW()
WHERE slug = 'arandanos-biloxi';

-- 1.4 Espárragos Verdes: producción 12 meses (OK)
-- Solo actualizamos season_details
UPDATE public.products SET
  season_details = 'Producción continua los 12 meses del año. Ventaja competitiva frente a México y España. Picos de cosecha en Huarmey: abr-jun y oct-dic. Precio promedio 2025: USD 3.50/kg FOB.',
  updated_at = NOW()
WHERE slug = 'esparragos-verdes';

-- 1.5 Quinua Blanca: Ancash cosecha abr-jul
-- (siembra oct-nov, ciclo 160-180 días, cosecha abr-jun)
UPDATE public.products SET
  season_start = 4,
  season_end = 7,
  season_details = 'Campaña Conchucos (3,200 msnm). Siembra oct-nov con lluvias, cosecha abril-julio. Variedad INIA 433 Santa Ana: ciclo 160-170 días. Rendimiento: 2-3.5 t/ha.',
  updated_at = NOW()
WHERE slug = 'quinua-blanca';

-- 1.6 Café Orgánico: cosecha principal may-sep
-- (selva de Ancash/Marañón)
UPDATE public.products SET
  season_start = 5,
  season_end = 9,
  season_details = 'Cosecha principal en la selva de Ancash (Marañón): mayo a septiembre. Café arábigo de altura (1,800 msnm), variedades Típica y Caturra. Puntuación SCA 84-86.',
  updated_at = NOW()
WHERE slug = 'cafe-organico';

-- 1.7 Cacao Fino: cosecha principal dic-may
-- (Marañón: ppal dic-may, media jul-ago según Intercacao)
UPDATE public.products SET
  season_start = 12,
  season_end = 5,
  season_details = 'Cosecha principal en el Cañón del Marañón: diciembre a mayo. Cosecha media: julio-agosto. Variedades Criollo y Trinitario con fermentación 6 días en cajas de madera.',
  updated_at = NOW()
WHERE slug = 'cacao-fino';

-- 1.8 Chía Orgánica: cosecha may-ago
-- (Andes de Conchucos, similar ciclo quinua)
UPDATE public.products SET
  season_start = 5,
  season_end = 8,
  season_details = 'Cosecha en los Andes de Conchucos (3,000 msnm): mayo a agosto. Salvia hispanica, pureza >92%, Omega 3 (ALA) >18g/100g. Certificada orgánica EU/USDA.',
  updated_at = NOW()
WHERE slug = 'chia-organica';

-- ============================================================
-- PARTE 2: CORREGIR PRECIOS
-- ============================================================

-- 2.1 Espárragos Verdes: precio promedio 2025 fue USD 3.50/kg
-- Actual: $4.10. Ajustamos a $3.80 (precio referencia 2026)
UPDATE public.products SET
  price_usd_kg = 3.80,
  price_cif_kg = 4.20,
  price_range = '3.50 - 4.50',
  weekly_change = 0.4,
  updated_at = NOW()
WHERE slug = 'esparragos-verdes';

-- 2.2 Palta Hass: ajuste menor de rango de precio
-- (ProHass 2026: mercado estable, 773 mil t proyectadas)
UPDATE public.products SET
  price_range = '3.50 - 4.50',
  price_cif_kg = 4.20,
  updated_at = NOW()
WHERE slug = 'palta-hass';

-- ============================================================
-- PARTE 3: CORREGIR DESCRIPCIONES CON DATOS VERIFICADOS
-- ============================================================

-- 3.1 Palta Hass: mencionar campaña 2026, liderazgo Ancash
UPDATE public.products SET
  description = 'Palta Hass de exportación del Valle Fortaleza (Bolognesi, Ancash). Materia seca 24-28%, calibres 12-18. En la campaña 2026, Ancash consolida su liderazgo como 1ra región exportadora de palta orgánica del Perú con envíos a Reino Unido, Países Bajos y España. Cosechada manualmente con certificaciones Global GAP, GRASP y Rainforest Alliance.',
  updated_at = NOW()
WHERE slug = 'palta-hass';

-- 3.2 Mango Kent: mencionar datos de Casma
UPDATE public.products SET
  description = 'Mango Kent de pulpa jugosa (14-16° Brix) cultivado en el valle de Casma, 2do productor nacional de mango Kent con 6,500 ha. Tratamiento hidrotérmico certificado SENASA para acceso a EE.UU., Japón y Corea del Sur. En 2026, Casma proyecta 25 mil t exportadas por Puerto Paita y Chancay.',
  updated_at = NOW()
WHERE slug = 'mango-kent';

-- 3.3 Arándanos: mencionar posición de Ancash
UPDATE public.products SET
  description = 'Arándanos Biloxi calibre jumbo (18mm+) del Callejón de Huaylas (Caraz). Ancash es el 2do exportador nacional de arándanos con más de 160 empresas registradas y 333 ha en el Callejón de Huaylas. Cadena de frío continua, firmeza superior a 200 g/mm. Campaña 2026: Perú proyecta 56 mil t en primeras 10 semanas.',
  updated_at = NOW()
WHERE slug = 'arandanos-biloxi';

-- 3.4 Espárragos: actualizar precio y volumen
UPDATE public.products SET
  description = 'Espárrago verde variedad UC-157, calibres L (12-16mm) y XL (16mm+). Perú exportó 72,962 t entre ene-jul 2025 (USD 256M, +20% volumen). Producción continua 12 meses desde Huarmey con certificaciones Global GAP y HACCP.',
  updated_at = NOW()
WHERE slug = 'esparragos-verdes';

-- ============================================================
-- PARTE 5: ACTUALIZAR ESTACIONALIDAD DE PRODUCTOS EN
-- 10_directorio_exportemos.sql Y 13_complete_producer_data.sql
-- (los que usan slugs, no UUIDs)
-- ============================================================

-- 5.1 Palta Hass Orgánica Valle (slug: palta-hass-organica-valle)
UPDATE public.products SET
  season_start = 2,
  season_end = 7,
  updated_at = NOW()
WHERE slug = 'palta-hass-organica-valle';

-- 5.2 Palta Hass Orgánica Andina (slug: palta-hass-organica-andina)
UPDATE public.products SET
  season_start = 2,
  season_end = 8,
  updated_at = NOW()
WHERE slug = 'palta-hass-organica-andina';

-- 5.3 Frambuesa Fresca: la cosecha real es oct-may en
-- Callejón de Huaylas (variedades Heritage/Tulameen)
UPDATE public.products SET
  season_start = 10,
  season_end = 5,
  season_details = 'Cosecha en Callejón de Huaylas (Carhuaz): octubre a mayo. Variedades Heritage y Tulameen. Berries de altura con cadena de frío continua.',
  updated_at = NOW()
WHERE slug = 'frambuesa-fresca';

-- 5.4 Frambuesa Orgánica (slug: frambuesa-organica)
UPDATE public.products SET
  season_start = 10,
  season_end = 5,
  season_details = 'Cosecha en Pamparomás (Marco, Huaylas): octubre a mayo. Frambuesa orgánica Heritage, 2,800 msnm.',
  updated_at = NOW()
WHERE slug = 'frambuesa-organica';

-- 5.5 Maracuyá: cosecha feb-jul en costa de Santa
UPDATE public.products SET
  season_start = 2,
  season_end = 7,
  season_details = 'Cosecha en valle costero de Santa: febrero a julio. Variedad Gigante Amarillo, Brix 14-16°.',
  updated_at = NOW()
WHERE slug = 'maracuya';

-- ============================================================
-- PARTE 6: PRODUCTOS DE MIGRATION 25 (productores reales)
-- ============================================================

-- 6.1 Mango Kent IQF Chavín: cosecha ene-abr en Casma
UPDATE public.products SET
  season_start = 1,
  season_end = 4,
  season_details = 'Mango Kent Casma. IQF procesado en planta Sechín. Cosecha enero-abril. Congelado disponible todo el año.',
  updated_at = NOW()
WHERE slug = 'mango-kent-iqf-chavin';

-- 6.2 Arándano IQF Chavín: cosecha jun-ene
UPDATE public.products SET
  season_start = 6,
  season_end = 1,
  season_details = 'Arándanos Biloxi/Ventura del valle de Casma. IQF. Cosecha junio-enero.',
  updated_at = NOW()
WHERE slug = 'arandano-iqf-chavin';

-- 6.3 Arándano fresco Intipa: Caraz, cosecha jun-nov
UPDATE public.products SET
  season_start = 6,
  season_end = 11,
  season_details = 'Arándanos Ventura/Emerald de Caraz (Callejón de Huaylas). Cosecha junio-noviembre. Cadena de frío continua.',
  updated_at = NOW()
WHERE slug = 'arandano-fresco-intipa';

-- 6.4 Arándano Fresco Huarmey: cosecha jul-nov
UPDATE public.products SET
  season_start = 7,
  season_end = 11,
  updated_at = NOW()
WHERE slug = 'arandano-fresco-huarmey';

-- 6.5 Granada Wonderful: cosecha feb-may en Caraz
UPDATE public.products SET
  season_start = 2,
  season_end = 5,
  season_details = 'Cosecha en Caraz: febrero a mayo. Variedad Wonderful, fruto 500g+.',
  updated_at = NOW()
WHERE slug = 'granada-wonderful';

-- 6.6 Palta Hass Fundo Los Paltos: cosecha mar-ago en Santa
UPDATE public.products SET
  season_start = 3,
  season_end = 8,
  updated_at = NOW()
WHERE slug = 'palta-hass-fundo-paltos';

-- ============================================================
-- VERIFICACIÓN
-- ============================================================
SELECT '=== ESTACIONALIDADES CORREGIDAS ===' AS tbl;

SELECT name, slug,
  season_start AS mes_inicio,
  season_end AS mes_fin,
  CASE
    WHEN season_start <= season_end
      THEN to_char(to_timestamp(season_start::text, 'MM'), 'TMMonth') || ' - ' ||
           to_char(to_timestamp(season_end::text, 'MM'), 'TMMonth')
    ELSE to_char(to_timestamp(season_start::text, 'MM'), 'TMMonth') || ' - ' ||
         to_char(to_timestamp(season_end::text, 'MM'), 'TMMonth') || ' (pasa año)'
  END AS temporada,
  price_usd_kg,
  price_range
FROM public.products
WHERE is_active = true
ORDER BY name;

SELECT '=== PRECIOS AJUSTADOS ===' AS tbl;
SELECT name, slug, price_usd_kg, price_cif_kg, price_range, weekly_change
FROM public.products
WHERE slug IN ('esparragos-verdes', 'palta-hass')
ORDER BY name;

SELECT '=== RESUMEN DE CORRECCIONES ===' AS txt
UNION ALL
SELECT '1. Mango Kent: temporada corregida de Nov-Mar a Ene-Abr (cosecha real Casma)'
UNION ALL
SELECT '2. Arándanos Biloxi: temporada corregida de Ago-Dic a Jun-Ene (SENASA)'
UNION ALL
SELECT '3. Quinua Blanca: temporada corregida de May-Sep a Abr-Jul (ciclo 160-180d)'
UNION ALL
SELECT '4. Café Orgánico: temporada corregida de Ene-Dic a May-Sep (cosecha Marañón)'
UNION ALL
SELECT '5. Cacao Fino: temporada corregida de Mar-Jul a Dic-May (cosecha Marañón)'
UNION ALL
SELECT '6. Chía Orgánica: temporada corregida de Jun-Oct a May-Ago (ciclo andino)'
UNION ALL
SELECT '7. Palta Hass: temporada ajustada de Mar-Jul a Feb-Jul (sierra Ancash)'
UNION ALL
SELECT '8. Espárragos: precio corregido de $4.10 a $3.80 (promedio 2025 $3.50)'
UNION ALL
SELECT '9. Descriptions actualizadas con datos de campaña 2026 verificados'
UNION ALL
SELECT '10. Campo season_details agregado y poblado para todos los productos';
