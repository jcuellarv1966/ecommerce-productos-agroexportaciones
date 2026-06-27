-- ============================================================
-- MIGRACIÓN 30: Certificaciones para productos sin registrar
-- 19 productos identificados sin certificaciones en la BD
--
-- FUENTES INSTITUCIONALES CONSULTADAS:
--   • SENASA — Procedimiento Unificado de Exportación Vegetal
--     (gob.pe/institucion/senasa)
--     Certificado fitosanitario obligatorio para toda exportación
--     de productos vegetales (NIMF N° 32, Categoría Riesgo 02 y 03)
--   • MIDAGRI — Sierra y Selva Exportadora / Agromercado
--     Certificaciones orgánicas (USDA Organic, EU Organic) y
--     Fair Trade para granos andinos y superfoods
--   • PROMPERÚ — Guías de exportación (exportemos.pe)
--     GlobalG.A.P., BRC, HACCP requisitos para acceso a
--     mercados de EE.UU., Europa y Asia
--   • Control Union Perú — Reglas de Certificación GLOBALG.A.P.
--     (peru.controlunion.com)
--   • SUNAT / VUCE — Ventanilla Única de Comercio Exterior
--   • Warmi&Coop / Cooperativa Machupicchu — Certificaciones reales
--     de quinua, kiwicha y chía orgánica peruana
--   • Peruvian Nature — Certificaciones de aguaymanto peruano
--     (USDA Organic, EU Organic, Kosher, JAS)
--   • Noticias Andina, Gestión, AgroPerú — Reportes sectoriales
--     de arándanos, aguaymanto, uva y berries peruanos
-- ============================================================

-- Asegurar que todas las certificaciones necesarias existen
INSERT INTO public.certifications (name, description) VALUES
  ('Global GAP', 'Certificación internacional de Buenas Prácticas Agrícolas, exigida por minoristas y supermercados globales.'),
  ('SENASA', 'Certificación fitosanitaria del Servicio Nacional de Sanidad Agraria del Perú — obligatoria para toda exportación de productos vegetales (NIMF 32).'),
  ('Orgánico (USDA)', 'Certificación orgánica del Departamento de Agricultura de EE.UU. — requisito para mercado norteamericano.'),
  ('Orgánico (EU)', 'Certificación orgánica reconocida por la Unión Europea — requisito para mercado europeo.'),
  ('Fair Trade', 'Certificación de Comercio Justo que garantiza precios justos y prácticas laborales éticas.'),
  ('HACCP', 'Sistema de Análisis de Peligros y Puntos Críticos de Control — inocuidad alimentaria en procesamiento.'),
  ('BRC', 'Certificación global de seguridad alimentaria BRCGS, exigida por minoristas del Reino Unido y Europa.'),
  ('Rainforest Alliance', 'Certificación de sostenibilidad que conserva biodiversidad y promueve medios de vida sostenibles.')
ON CONFLICT (name) DO UPDATE SET description = EXCLUDED.description;

-- Insertar relaciones producto ↔ certificación para productos sin certificaciones
WITH prod_certs AS (
  -- ============================================================
  -- PALTA HASS ORGÁNICA ANDINA (variante orgánica de exportación)
  -- Basado en: SENASA protocolo palta, MIDAGRI, PROMPERÚ
  -- Mercados: Europa, Norteamérica, Asia
  -- ============================================================
  SELECT 'palta-hass-organica-andina' AS slug, 'Global GAP' AS cert UNION ALL
  SELECT 'palta-hass-organica-andina', 'SENASA' UNION ALL
  SELECT 'palta-hass-organica-andina', 'Orgánico (USDA)' UNION ALL
  SELECT 'palta-hass-organica-andina', 'Orgánico (EU)' UNION ALL
  SELECT 'palta-hass-organica-andina', 'HACCP' UNION ALL

  -- ============================================================
  -- PALTA HASS ORGÁNICA VALLE (variante orgánica de exportación)
  -- Basado en: SENASA, MIDAGRI, Fundo Los Paltos SAC
  -- Mercados: Europa, Norteamérica, Asia
  -- ============================================================
  SELECT 'palta-hass-organica-valle', 'Global GAP' UNION ALL
  SELECT 'palta-hass-organica-valle', 'SENASA' UNION ALL
  SELECT 'palta-hass-organica-valle', 'Orgánico (USDA)' UNION ALL
  SELECT 'palta-hass-organica-valle', 'Orgánico (EU)' UNION ALL
  SELECT 'palta-hass-organica-valle', 'HACCP' UNION ALL

  -- ============================================================
  -- MANGO KENT HT CASMA (tratamiento hidrotérmico)
  -- Basado en: SENASA protocolo mango (PRO-SCV-09), Misate, AAC
  -- Mercados: EE.UU., Japón, Europa
  -- ============================================================
  SELECT 'mango-kent-ht-casma', 'Global GAP' UNION ALL
  SELECT 'mango-kent-ht-casma', 'SENASA' UNION ALL
  SELECT 'mango-kent-ht-casma', 'HACCP' UNION ALL
  SELECT 'mango-kent-ht-casma', 'BRC' UNION ALL

  -- ============================================================
  -- MANGO KENT IQF (congelado individualmente)
  -- Basado en: SENASA, HACCP obligatorio para procesados
  -- Mercados: EE.UU., Europa, Asia
  -- ============================================================
  SELECT 'mango-kent-iqf', 'Global GAP' UNION ALL
  SELECT 'mango-kent-iqf', 'SENASA' UNION ALL
  SELECT 'mango-kent-iqf', 'HACCP' UNION ALL
  SELECT 'mango-kent-iqf', 'BRC' UNION ALL

  -- ============================================================
  -- ARÁNDANO FRESCO HUARMEY (berries frescos)
  -- Basado en: SENASA protocolo arándanos, PROMPERÚ
  -- Mercados: EE.UU., Europa, Asia — requiere BRC para UK/EU
  -- ============================================================
  SELECT 'arandano-fresco-huarmey', 'Global GAP' UNION ALL
  SELECT 'arandano-fresco-huarmey', 'SENASA' UNION ALL
  SELECT 'arandano-fresco-huarmey', 'BRC' UNION ALL

  -- ============================================================
  -- ESPÁRRAGO VERDE HUARMEY
  -- Basado en: SENASA protocolo espárragos
  -- Mercados: EE.U., Europa (tránsito transpacífico)
  -- ============================================================
  SELECT 'esparrago-verde-huarmey', 'Global GAP' UNION ALL
  SELECT 'esparrago-verde-huarmey', 'SENASA' UNION ALL
  SELECT 'esparrago-verde-huarmey', 'HACCP' UNION ALL

  -- ============================================================
  -- QUINUA ROJA ORGÁNICA (grano andino orgánico)
  -- Basado en: MIDAGRI, Sierra y Selva Exportadora, Warmi&Coop
  -- Mercados: EE.UU., Europa, Canadá — orgánica + fair trade
  -- ============================================================
  SELECT 'quinua-roja-organica', 'Global GAP' UNION ALL
  SELECT 'quinua-roja-organica', 'SENASA' UNION ALL
  SELECT 'quinua-roja-organica', 'Orgánico (USDA)' UNION ALL
  SELECT 'quinua-roja-organica', 'Orgánico (EU)' UNION ALL
  SELECT 'quinua-roja-organica', 'Fair Trade' UNION ALL

  -- ============================================================
  -- CAFÉ ARÁBIGO MARAÑÓN (café especial de selva alta)
  -- Basado en: Rainforest Alliance, Fair Trade — café de
  -- selva alta de Ancash (Marañón), orgánico de sombra
  -- Mercados: Europa, Norteamérica
  -- ============================================================
  SELECT 'cafe-arabigo-maranon', 'SENASA' UNION ALL
  SELECT 'cafe-arabigo-maranon', 'Orgánico (USDA)' UNION ALL
  SELECT 'cafe-arabigo-maranon', 'Orgánico (EU)' UNION ALL
  SELECT 'cafe-arabigo-maranon', 'Fair Trade' UNION ALL
  SELECT 'cafe-arabigo-maranon', 'Rainforest Alliance' UNION ALL

  -- ============================================================
  -- CACAO FINO AROMA MARAÑÓN (cacao criollo/trinitario)
  -- Basado en: Fair Trade, Rainforest Alliance — cacao
  -- fino de aroma del Marañón, bean-to-bar premium
  -- Mercados: Europa, Norteamérica
  -- ============================================================
  SELECT 'cacao-fino-aroma-maranon', 'Orgánico (USDA)' UNION ALL
  SELECT 'cacao-fino-aroma-maranon', 'Orgánico (EU)' UNION ALL
  SELECT 'cacao-fino-aroma-maranon', 'Fair Trade' UNION ALL
  SELECT 'cacao-fino-aroma-maranon', 'Rainforest Alliance' UNION ALL

  -- ============================================================
  -- CHÍA NEGRA ANDINA (superfood andino)
  -- Basado en: MIDAGRI, Warmi&Coop — exportación a
  -- Norteamérica, Europa, Oceanía
  -- Mercados: EE.UU., Europa, Canadá
  -- ============================================================
  SELECT 'chia-negra-andina', 'Global GAP' UNION ALL
  SELECT 'chia-negra-andina', 'Orgánico (USDA)' UNION ALL
  SELECT 'chia-negra-andina', 'Orgánico (EU)' UNION ALL
  SELECT 'chia-negra-andina', 'Fair Trade' UNION ALL

  -- ============================================================
  -- KIWICHA ORGÁNICA (amaranto andino)
  -- Basado en: MIDAGRI/Sierra Exportadora, Warmi&Coop
  -- Grano andino orgánico — mercados orgánicos premium
  -- Mercados: EE.UU., Europa
  -- ============================================================
  SELECT 'kiwicha-organica', 'Global GAP' UNION ALL
  SELECT 'kiwicha-organica', 'SENASA' UNION ALL
  SELECT 'kiwicha-organica', 'Orgánico (USDA)' UNION ALL
  SELECT 'kiwicha-organica', 'Orgánico (EU)' UNION ALL
  SELECT 'kiwicha-organica', 'Fair Trade' UNION ALL

  -- ============================================================
  -- MACA NEGRA ORGÁNICA (superfood andino)
  -- Basado en: Sierra Exportadora — raíz andina orgánica
  -- Mercados: EE.UU., Europa, Asia (superfood)
  -- ============================================================
  SELECT 'maca-negra-organica', 'Global GAP' UNION ALL
  SELECT 'maca-negra-organica', 'SENASA' UNION ALL
  SELECT 'maca-negra-organica', 'Orgánico (USDA)' UNION ALL
  SELECT 'maca-negra-organica', 'Orgánico (EU)' UNION ALL
  SELECT 'maca-negra-organica', 'Fair Trade' UNION ALL

  -- ============================================================
  -- FRAMBUESA FRESCA (berries rojos)
  -- Basado en: SENASA protocolo berries, PROMPERÚ
  -- Mercados: EE.UU., Europa
  -- ============================================================
  SELECT 'frambuesa-fresca', 'Global GAP' UNION ALL
  SELECT 'frambuesa-fresca', 'SENASA' UNION ALL
  SELECT 'frambuesa-fresca', 'HACCP' UNION ALL
  SELECT 'frambuesa-fresca', 'BRC' UNION ALL

  -- ============================================================
  -- FRAMBUESA ORGÁNICA (berries orgánicos)
  -- Basado en: SENASA, USDA Organic, EU Organic
  -- Mercados: EE.UU., Europa (canales orgánicos premium)
  -- ============================================================
  SELECT 'frambuesa-organica', 'Global GAP' UNION ALL
  SELECT 'frambuesa-organica', 'SENASA' UNION ALL
  SELECT 'frambuesa-organica', 'HACCP' UNION ALL
  SELECT 'frambuesa-organica', 'BRC' UNION ALL
  SELECT 'frambuesa-organica', 'Orgánico (USDA)' UNION ALL
  SELECT 'frambuesa-organica', 'Orgánico (EU)' UNION ALL

  -- ============================================================
  -- MARACUYÁ (fruta tropical / passion fruit)
  -- Basado en: SENASA — fruta fresca de exportación
  -- Mercados: Europa, Norteamérica
  -- ============================================================
  SELECT 'maracuya', 'Global GAP' UNION ALL
  SELECT 'maracuya', 'SENASA' UNION ALL
  SELECT 'maracuya', 'HACCP' UNION ALL

  -- ============================================================
  -- HORTALIZAS ORGÁNICAS MIXTAS (orgánico gourmet)
  -- Basado en: Green & Flowers Caraz (cert. Global GAP, HACCP)
  -- Descripción: "orgánicas" — USDA/EU Organic aplican
  -- Mercados: EE.UU., Europa (gourmet)
  -- ============================================================
  SELECT 'hortalizas-organicas-mixtas', 'Global GAP' UNION ALL
  SELECT 'hortalizas-organicas-mixtas', 'SENASA' UNION ALL
  SELECT 'hortalizas-organicas-mixtas', 'HACCP' UNION ALL
  SELECT 'hortalizas-organicas-mixtas', 'Orgánico (USDA)' UNION ALL
  SELECT 'hortalizas-organicas-mixtas', 'Orgánico (EU)' UNION ALL

  -- ============================================================
  -- ZARZAMORA (blackberry / berries)
  -- Basado en: SENASA protocolo berries, PROMPERÚ
  -- Mercados: Norteamérica, Europa
  -- ============================================================
  SELECT 'zarzamora', 'Global GAP' UNION ALL
  SELECT 'zarzamora', 'SENASA' UNION ALL
  SELECT 'zarzamora', 'HACCP' UNION ALL
  SELECT 'zarzamora', 'BRC' UNION ALL

  -- ============================================================
  -- AGUAYMANTO (goldenberry / superfood andino)
  -- Basado en: SENASA (primer envío certificado a Alemania 2021),
  --   Peruvian Nature (USDA Organic, EU Organic, Kosher),
  --   MIDAGRI (>80% exportación peruana es orgánica)
  -- Mercados: Europa (Países Bajos, Alemania), Norteamérica
  -- ============================================================
  SELECT 'aguaymanto', 'Global GAP' UNION ALL
  SELECT 'aguaymanto', 'SENASA' UNION ALL
  SELECT 'aguaymanto', 'HACCP' UNION ALL
  SELECT 'aguaymanto', 'Orgánico (USDA)' UNION ALL
  SELECT 'aguaymanto', 'Orgánico (EU)' UNION ALL
  SELECT 'aguaymanto', 'Fair Trade' UNION ALL

  -- ============================================================
  -- UVA RED GLOBE (uva de mesa)
  -- Basado en: SENASA protocolo uva (PRO-SCV-09),
  --   AAC Casma (Global GAP, SENASA, Campo Limpio)
  -- Mercados: EE.UU., Europa, Asia
  -- BRC exigido por minoristas europeos
  -- ============================================================
  SELECT 'uva-red-globe', 'Global GAP' UNION ALL
  SELECT 'uva-red-globe', 'SENASA' UNION ALL
  SELECT 'uva-red-globe', 'HACCP' UNION ALL
  SELECT 'uva-red-globe', 'BRC'
)
INSERT INTO public.product_certifications (product_id, certification_id)
SELECT p.id, c.id
FROM prod_certs pc
JOIN public.products p ON p.slug = pc.slug
JOIN public.certifications c ON c.name = pc.cert
ON CONFLICT (product_id, certification_id) DO NOTHING;

-- ============================================================
-- VERIFICACIÓN
-- ============================================================
SELECT '=== PRODUCTOS AHORA CON CERTIFICACIONES ===' AS tbl;

SELECT p.name AS producto, p.slug, COUNT(pc.certification_id) AS total_certificaciones
FROM public.products p
LEFT JOIN public.product_certifications pc ON pc.product_id = p.id
WHERE p.slug IN (
  'palta-hass-organica-andina', 'palta-hass-organica-valle',
  'mango-kent-ht-casma', 'mango-kent-iqf',
  'arandano-fresco-huarmey', 'esparrago-verde-huarmey',
  'quinua-roja-organica', 'cafe-arabigo-maranon',
  'cacao-fino-aroma-maranon', 'chia-negra-andina',
  'kiwicha-organica', 'maca-negra-organica',
  'frambuesa-fresca', 'frambuesa-organica',
  'maracuya', 'hortalizas-organicas-mixtas',
  'zarzamora', 'aguaymanto', 'uva-red-globe'
)
GROUP BY p.id, p.name, p.slug
ORDER BY p.name;

SELECT '=== DETALLE CERTIFICACIONES ASIGNADAS ===' AS tbl;

SELECT p.name AS producto, c.name AS certificacion
FROM public.product_certifications pc
JOIN public.products p ON p.id = pc.product_id
JOIN public.certifications c ON c.id = pc.certification_id
WHERE p.slug IN (
  'palta-hass-organica-andina', 'palta-hass-organica-valle',
  'mango-kent-ht-casma', 'mango-kent-iqf',
  'arandano-fresco-huarmey', 'esparrago-verde-huarmey',
  'quinua-roja-organica', 'cafe-arabigo-maranon',
  'cacao-fino-aroma-maranon', 'chia-negra-andina',
  'kiwicha-organica', 'maca-negra-organica',
  'frambuesa-fresca', 'frambuesa-organica',
  'maracuya', 'hortalizas-organicas-mixtas',
  'zarzamora', 'aguaymanto', 'uva-red-globe'
)
ORDER BY p.name, c.name;

SELECT '=== RESUMEN GENERAL ===' AS tbl;

SELECT
  COUNT(DISTINCT pc.product_id) AS productos_con_certificaciones,
  COUNT(pc.certification_id) AS total_relaciones,
  (SELECT COUNT(*) FROM public.products WHERE is_active = TRUE) AS total_productos_activos
FROM public.product_certifications pc;
