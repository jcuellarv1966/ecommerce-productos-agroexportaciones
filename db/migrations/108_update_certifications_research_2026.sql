-- =============================================================================
-- Migración 108: Actualización de certificaciones basada en investigación 2026
-- Fuentes: SENASA, MINCETUR, FDA, UE, GlobalG.A.P., Rainforest Alliance,
--          Fairtrade, SGS, BDO, ADEX, PROMPERÚ
-- Fecha: Julio 2026
-- NOTA: Script idempotente - seguro de ejecutar múltiples veces
-- =============================================================================

-- PARTE 1: Agregar nuevas certificaciones al catálogo
-- =============================================================================

INSERT INTO public.certifications (name, description) VALUES

  -- Certificaciones orgánicas
  ('Orgánico (JAS)',
   'Certificación orgánica japonesa (Japanese Agricultural Standard). Mercado clave para Perú con crecimiento del 56% en 2025. Equivalente a USDA y EU.'),

  -- Certificaciones de seguridad alimentaria
  ('FSMA PSR',
   'Módulo adicional de GlobalG.A.P. que demuestra cumplimiento con la Food Safety Modernization Act (Ley de Modernización de la Seguridad Alimentaria) de EE.UU. Vigente desde 2026.'),

  ('FSMA 204 (Trazabilidad)',
   'Requisito de trazabilidad de la FDA para alimentos de alto riesgo (frutas, verduras frescas). Cumplimiento total requerido para julio 2028. Obligatorio para exportar a EE.UU.'),

  ('FSSC 22000',
   'Esquema de certificación de seguridad alimentaria basado en ISO 22000, reconocido por GFSI. Ampliamente adoptado por multinacionales para café, cacao y alimentos procesados.'),

  ('ISO 22000',
   'Sistema de Gestión de Inocuidad Alimentaria. Norma internacional base para FSSC 22000. Aplicable a toda la cadena alimentaria.'),

  -- Certificaciones ambientales
  ('ISO 14001',
   'Sistema de Gestión Ambiental. Demuestra compromiso empresarial con la reducción de impacto ambiental y mejora continua.'),

  ('Huella de Carbono (ISO 14064-1)',
   'Verificación de huella de carbono de organización según ISO 14064-1. Creciente demanda de compradores europeos para medir emisiones de CO2.'),

  -- Certificaciones sociales
  ('SA8000',
   'Estándar internacional de responsabilidad social laboral. Base de la auditoría SMETA. Evalúa condiciones laborales, salud y seguridad, libertad de asociación.'),

  -- Certificaciones de sostenibilidad
  ('Regenerativa (RA)',
   'Nuevo estándar de Rainforest Alliance para agricultura regenerativa (v1.0 disponible desde 2025). Promueve prácticas que restauran ecosistemas y mejoran medios de vida.'),

  -- Certificación nacional orgánica
  ('RTPO Peru',
   'Reglamento Técnico de Producción Orgánica del Perú. Sello orgánico nacional obligatorio para comercialización interna de productos orgánicos peruanos.'),

  -- Certificaciones para mercados específicos
  ('Halal',
   'Certificación para productos permitidos según la ley islámica. Requerida para mercados de Medio Oriente, Indonesia, Malasia y Brunei.'),

  ('Gluten Free',
   'Certificación que garantiza ausencia de gluten. Importante para productos andinos (quinua, chía, maca) en mercados premium de salud.'),

  -- Certificación de deforestación (nueva regulación UE)
  ('EUDR Compliance',
   'Cumplimiento del Reglamento UE 2023/1115 contra la deforestación. Obligatorio para café y cacao exportado a la UE desde diciembre 2026. Requiere geolocalización de parcelas.')

ON CONFLICT (name) DO UPDATE SET description = EXCLUDED.description;


-- PARTE 2: Actualizar/limpiar certificaciones BRC existentes
-- =============================================================================

-- Si existe 'BRC' pero no 'BRCGS', renombrar
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM public.certifications WHERE name = 'BRC')
     AND NOT EXISTS (SELECT 1 FROM public.certifications WHERE name = 'BRCGS') THEN
    UPDATE public.certifications
    SET name = 'BRCGS',
        description = 'Certificación global de seguridad alimentaria BRCGS (Brand Reputation through Global Standards). Requisito para cadenas de retail internacionales. Versión actual: Food Safety v9.'
    WHERE name = 'BRC';
    RAISE NOTICE 'Certificación BRC renombrada a BRCGS';
  ELSIF EXISTS (SELECT 1 FROM public.certifications WHERE name = 'BRC')
        AND EXISTS (SELECT 1 FROM public.certifications WHERE name = 'BRCGS') THEN
    -- Ambos existen: eliminar las asignaciones de 'BRC' y migrar a 'BRCGS', luego eliminar 'BRC'
    UPDATE public.product_certifications pc
    SET certification_id = (SELECT id FROM public.certifications WHERE name = 'BRCGS')
    WHERE pc.certification_id = (SELECT id FROM public.certifications WHERE name = 'BRC')
      AND NOT EXISTS (
        SELECT 1 FROM public.product_certifications pc2
        WHERE pc2.product_id = pc.product_id
          AND pc2.certification_id = (SELECT id FROM public.certifications WHERE name = 'BRCGS')
      );
    -- Eliminar duplicados restantes
    DELETE FROM public.product_certifications
    WHERE certification_id = (SELECT id FROM public.certifications WHERE name = 'BRC');
    -- Eliminar la certificación 'BRC' obsoleta
    DELETE FROM public.certifications WHERE name = 'BRC';
    RAISE NOTICE 'Certificación BRC eliminada (ya existía BRCGS). Asignaciones migradas.';
  ELSE
    RAISE NOTICE 'Certificación BRC no encontrada. BRCGS ya existe.';
  END IF;
END $$;


-- PARTE 3: Asignar certificaciones faltantes a productos existentes
-- =============================================================================

WITH new_assignments AS (
  -- ==========================================
  -- FRUTAS
  -- ==========================================

  -- Palta Hass: + FSMA PSR, + Orgánico (JAS), + BRCGS
  SELECT 'palta-hass' AS slug, 'FSMA PSR' AS cert UNION ALL
  SELECT 'palta-hass', 'Orgánico (JAS)' UNION ALL
  SELECT 'palta-hass', 'BRCGS' UNION ALL

  -- Palta Hass Orgánica Andina: + FSMA PSR, + Orgánico (JAS)
  SELECT 'palta-hass-organica-andina', 'FSMA PSR' UNION ALL
  SELECT 'palta-hass-organica-andina', 'Orgánico (JAS)' UNION ALL

  -- Palta Hass Orgánica Valle: + FSMA PSR, + Orgánico (JAS)
  SELECT 'palta-hass-organica-valle', 'FSMA PSR' UNION ALL
  SELECT 'palta-hass-organica-valle', 'Orgánico (JAS)' UNION ALL

  -- Mango Kent: + FSMA PSR, + Orgánico (JAS), + BRCGS
  SELECT 'mango-kent', 'FSMA PSR' UNION ALL
  SELECT 'mango-kent', 'Orgánico (JAS)' UNION ALL
  SELECT 'mango-kent', 'BRCGS' UNION ALL

  -- Mango Kent HT Casma: + FSMA PSR, + Orgánico (JAS)
  SELECT 'mango-kent-ht-casma', 'FSMA PSR' UNION ALL
  SELECT 'mango-kent-ht-casma', 'Orgánico (JAS)' UNION ALL

  -- Mango Kent IQF: + FSMA PSR, + Orgánico (JAS), + BRCGS
  SELECT 'mango-kent-iqf', 'FSMA PSR' UNION ALL
  SELECT 'mango-kent-iqf', 'Orgánico (JAS)' UNION ALL
  SELECT 'mango-kent-iqf', 'BRCGS' UNION ALL

  -- Arándanos Biloxi: + FSMA PSR, + Orgánico (JAS), + BRCGS
  SELECT 'arandanos-biloxi', 'FSMA PSR' UNION ALL
  SELECT 'arandanos-biloxi', 'Orgánico (JAS)' UNION ALL
  SELECT 'arandanos-biloxi', 'BRCGS' UNION ALL

  -- Arándano Fresco Huarmey: + FSMA PSR, + BRCGS, + Orgánico (JAS)
  SELECT 'arandano-fresco-huarmey', 'FSMA PSR' UNION ALL
  SELECT 'arandano-fresco-huarmey', 'BRCGS' UNION ALL
  SELECT 'arandano-fresco-huarmey', 'Orgánico (JAS)' UNION ALL

  -- Frambuesa Fresca: + FSMA PSR, + Orgánico (JAS)
  SELECT 'frambuesa-fresca', 'FSMA PSR' UNION ALL
  SELECT 'frambuesa-fresca', 'Orgánico (JAS)' UNION ALL

  -- Frambuesa Orgánica: + Orgánico (JAS), + Fair Trade
  SELECT 'frambuesa-organica', 'Orgánico (JAS)' UNION ALL
  SELECT 'frambuesa-organica', 'Fair Trade' UNION ALL

  -- Zarzamora: + Orgánico (JAS)
  SELECT 'zarzamora', 'Orgánico (JAS)' UNION ALL

  -- Aguaymanto: + Orgánico (JAS), + Rainforest Alliance
  SELECT 'aguaymanto', 'Orgánico (JAS)' UNION ALL
  SELECT 'aguaymanto', 'Rainforest Alliance' UNION ALL

  -- Aguaymanto Orgánico: + Orgánico (JAS), + Fair Trade
  SELECT 'aguaymanto-organico', 'Orgánico (JAS)' UNION ALL
  SELECT 'aguaymanto-organico', 'Fair Trade' UNION ALL

  -- Maracuyá: + FSMA PSR, + BRCGS
  SELECT 'maracuya', 'FSMA PSR' UNION ALL
  SELECT 'maracuya', 'BRCGS' UNION ALL

  -- Uva Red Globe: + FSMA PSR, + Orgánico (JAS), + BRCGS
  SELECT 'uva-red-globe', 'FSMA PSR' UNION ALL
  SELECT 'uva-red-globe', 'Orgánico (JAS)' UNION ALL
  SELECT 'uva-red-globe', 'BRCGS' UNION ALL

  -- Pitahaya Orgánica: + Orgánico (USDA), + Orgánico (EU), + FSMA PSR
  SELECT 'pitahaya-organica', 'Orgánico (USDA)' UNION ALL
  SELECT 'pitahaya-organica', 'Orgánico (EU)' UNION ALL
  SELECT 'pitahaya-organica', 'FSMA PSR' UNION ALL

  -- Granadilla Orgánica: + Orgánico (JAS), + Fair Trade
  SELECT 'granadilla-organica', 'Orgánico (JAS)' UNION ALL
  SELECT 'granadilla-organica', 'Fair Trade' UNION ALL

  -- Limón Tahití: + HACCP, + Global GAP, + FSMA PSR
  SELECT 'limon-tahiti', 'Global GAP' UNION ALL
  SELECT 'limon-tahiti', 'SENASA' UNION ALL
  SELECT 'limon-tahiti', 'HACCP' UNION ALL
  SELECT 'limon-tahiti', 'FSMA PSR' UNION ALL

  -- Fresa IQF Chavín: + Orgánico (JAS)
  SELECT 'fresa-iqf-chavin', 'Orgánico (JAS)' UNION ALL

  -- Maracuyá IQF Chavín: + Orgánico (JAS)
  SELECT 'maracuya-iqf-chavin', 'Orgánico (JAS)' UNION ALL

  -- Uva IQF Chavín: + Orgánico (JAS)
  SELECT 'uva-iqf-chavin', 'Orgánico (JAS)' UNION ALL

  -- Granada IQF Chavín: + Orgánico (JAS)
  SELECT 'granada-iqf-chavin', 'Orgánico (JAS)' UNION ALL

  -- Chirimoya IQF Chavín: + SENASA, + BRCGS
  SELECT 'chirimoya-iqf-chavin', 'SENASA' UNION ALL
  SELECT 'chirimoya-iqf-chavin', 'BRCGS' UNION ALL

  -- Granada Wonderful: + Global GAP, + SENASA, + HACCP, + BRCGS
  SELECT 'granada-wonderful', 'Global GAP' UNION ALL
  SELECT 'granada-wonderful', 'SENASA' UNION ALL
  SELECT 'granada-wonderful', 'HACCP' UNION ALL
  SELECT 'granada-wonderful', 'BRCGS' UNION ALL

  -- ==========================================
  -- HORTALIZAS
  -- ==========================================

  -- Espárragos Verdes: + FSMA PSR, + BRCGS
  SELECT 'esparragos-verdes', 'FSMA PSR' UNION ALL
  SELECT 'esparragos-verdes', 'BRCGS' UNION ALL

  -- Espárrago Verde Huarmey: + FSMA PSR
  SELECT 'esparrago-verde-huarmey', 'FSMA PSR' UNION ALL

  -- Hortalizas Orgánicas Mixtas: + Orgánico (JAS), + FSMA PSR
  SELECT 'hortalizas-organicas-mixtas', 'Orgánico (JAS)' UNION ALL
  SELECT 'hortalizas-organicas-mixtas', 'FSMA PSR' UNION ALL

  -- Arveja Dulce Fresca: + HACCP, + FSMA PSR
  SELECT 'arveja-dulce-fresca', 'HACCP' UNION ALL
  SELECT 'arveja-dulce-fresca', 'FSMA PSR' UNION ALL

  -- Frejol Fresco: + HACCP, + FSMA PSR
  SELECT 'frejol-fresco', 'HACCP' UNION ALL
  SELECT 'frejol-fresco', 'FSMA PSR' UNION ALL

  -- Ajíes Capsicum: + HACCP, + FSMA PSR, + BRCGS
  SELECT 'ajies-capcicum', 'HACCP' UNION ALL
  SELECT 'ajies-capcicum', 'FSMA PSR' UNION ALL
  SELECT 'ajies-capcicum', 'BRCGS' UNION ALL

  -- ==========================================
  -- GRANOS ANDINOS
  -- ==========================================

  -- Quinua Blanca: + Orgánico (JAS), + Kosher, + Gluten Free
  SELECT 'quinua-blanca', 'Orgánico (JAS)' UNION ALL
  SELECT 'quinua-blanca', 'Kosher' UNION ALL
  SELECT 'quinua-blanca', 'Gluten Free' UNION ALL

  -- Quinua Roja Orgánica: + Orgánico (JAS), + Kosher, + HACCP
  SELECT 'quinua-roja-organica', 'Orgánico (JAS)' UNION ALL
  SELECT 'quinua-roja-organica', 'Kosher' UNION ALL
  SELECT 'quinua-roja-organica', 'HACCP' UNION ALL

  -- Kiwicha Orgánica: + Orgánico (JAS), + Kosher
  SELECT 'kiwicha-organica', 'Orgánico (JAS)' UNION ALL
  SELECT 'kiwicha-organica', 'Kosher' UNION ALL

  -- ==========================================
  -- OTROS (Café, Cacao, Chía, Maca)
  -- ==========================================

  -- Café Orgánico: + Orgánico (JAS), + EUDR Compliance
  SELECT 'cafe-organico', 'Orgánico (JAS)' UNION ALL
  SELECT 'cafe-organico', 'EUDR Compliance' UNION ALL

  -- Café Arábigo Marañón: + Orgánico (JAS), + EUDR Compliance
  SELECT 'cafe-arabigo-maranon', 'Orgánico (JAS)' UNION ALL
  SELECT 'cafe-arabigo-maranon', 'EUDR Compliance' UNION ALL

  -- Café Arábigo Especial de Altura: + Orgánico (JAS), + EUDR Compliance, + HACCP
  SELECT 'cafe-arabigo-especial', 'Orgánico (JAS)' UNION ALL
  SELECT 'cafe-arabigo-especial', 'EUDR Compliance' UNION ALL
  SELECT 'cafe-arabigo-especial', 'HACCP' UNION ALL

  -- Cacao Fino: + Orgánico (JAS), + EUDR Compliance, + HACCP
  SELECT 'cacao-fino', 'Orgánico (JAS)' UNION ALL
  SELECT 'cacao-fino', 'EUDR Compliance' UNION ALL
  SELECT 'cacao-fino', 'HACCP' UNION ALL

  -- Cacao Fino Aroma Marañón: + Orgánico (JAS), + EUDR Compliance
  SELECT 'cacao-fino-aroma-maranon', 'Orgánico (JAS)' UNION ALL
  SELECT 'cacao-fino-aroma-maranon', 'EUDR Compliance' UNION ALL

  -- Cacao Fino de Aroma Conchucos: + Orgánico (JAS), + EUDR Compliance
  SELECT 'cacao-fino-aroma-conchucos', 'Orgánico (JAS)' UNION ALL
  SELECT 'cacao-fino-aroma-conchucos', 'EUDR Compliance' UNION ALL

  -- Chía Orgánica: + Orgánico (JAS), + Kosher, + Gluten Free
  SELECT 'chia-organica', 'Orgánico (JAS)' UNION ALL
  SELECT 'chia-organica', 'Kosher' UNION ALL
  SELECT 'chia-organica', 'Gluten Free' UNION ALL

  -- Chía Negra Andina: + Orgánico (JAS), + Kosher, + Gluten Free
  SELECT 'chia-negra-andina', 'Orgánico (JAS)' UNION ALL
  SELECT 'chia-negra-andina', 'Kosher' UNION ALL
  SELECT 'chia-negra-andina', 'Gluten Free' UNION ALL

  -- Maca Negra Orgánica: + Orgánico (JAS), + Kosher, + Gluten Free, + Halal
  SELECT 'maca-negra-organica', 'Orgánico (JAS)' UNION ALL
  SELECT 'maca-negra-organica', 'Kosher' UNION ALL
  SELECT 'maca-negra-organica', 'Gluten Free' UNION ALL
  SELECT 'maca-negra-organica', 'Halal' UNION ALL

  -- ==========================================
  -- PRODUCTOS CHAVÍN / CONGELADOS
  -- ==========================================

  -- Mango Kent IQF Chavín: + Orgánico (JAS)
  SELECT 'mango-kent-iqf-chavin', 'Orgánico (JAS)' UNION ALL

  -- Arándano IQF Chavín: + Orgánico (JAS)
  SELECT 'arandano-iqf-chavin', 'Orgánico (JAS)' UNION ALL

  -- Palta Hass Congelada Chavín: + FSMA PSR, + Orgánico (JAS)
  SELECT 'palta-hass-congelada-chavin', 'FSMA PSR' UNION ALL
  SELECT 'palta-hass-congelada-chavin', 'Orgánico (JAS)' UNION ALL

  -- Camote IQF Chavín: + Orgánico (JAS), + SENASA
  SELECT 'camote-iqf-chavin', 'Orgánico (JAS)' UNION ALL
  SELECT 'camote-iqf-chavin', 'SENASA' UNION ALL

  -- ==========================================
  -- PRODUCTOS INTIPA / ADICIONALES
  -- ==========================================

  -- Arándano Fresco Intipa: + FSMA PSR, + BRCGS, + Orgánico (JAS)
  SELECT 'arandano-fresco-intipa', 'FSMA PSR' UNION ALL
  SELECT 'arandano-fresco-intipa', 'BRCGS' UNION ALL
  SELECT 'arandano-fresco-intipa', 'Orgánico (JAS)' UNION ALL

  -- Palta Hass Fundo Los Paltos: + FSMA PSR, + BRCGS
  SELECT 'palta-hass-fundo-paltos', 'FSMA PSR' UNION ALL
  SELECT 'palta-hass-fundo-paltos', 'BRCGS' UNION ALL

  -- Arveja China Fresca: + SENASA, + HACCP, + FSMA PSR
  SELECT 'arveja-china-fresca', 'SENASA' UNION ALL
  SELECT 'arveja-china-fresca', 'HACCP' UNION ALL
  SELECT 'arveja-china-fresca', 'FSMA PSR' UNION ALL

  -- ==========================================
  -- PRODUCTOS ADICIONALES (migraciones 28, 107)
  -- ==========================================

  -- Arveja Verde Fresca: + Global GAP, + SENASA, + HACCP
  SELECT 'arveja-verde-fresca', 'Global GAP' UNION ALL
  SELECT 'arveja-verde-fresca', 'SENASA' UNION ALL
  SELECT 'arveja-verde-fresca', 'HACCP' UNION ALL

  -- Mango IQF Congelado: + HACCP, + BRCGS, + FSMA PSR
  SELECT 'mango-iqf-congelado', 'HACCP' UNION ALL
  SELECT 'mango-iqf-congelado', 'BRCGS' UNION ALL
  SELECT 'mango-iqf-congelado', 'FSMA PSR' UNION ALL

  -- ==========================================
  -- ACTUALIZACIONES ADICIONALES (RTPO Peru)
  -- ==========================================

  SELECT 'hortalizas-organicas-mixtas', 'RTPO Peru' UNION ALL
  SELECT 'cafe-organico', 'RTPO Peru' UNION ALL
  SELECT 'cacao-fino', 'RTPO Peru' UNION ALL
  SELECT 'quinua-blanca', 'RTPO Peru' UNION ALL
  SELECT 'maca-negra-organica', 'RTPO Peru' UNION ALL
  SELECT 'chia-organica', 'RTPO Peru' UNION ALL
  SELECT 'pitahaya-organica', 'Orgánico (JAS)' UNION ALL
  SELECT 'pitahaya-organica', 'RTPO Peru' UNION ALL
  SELECT 'granadilla-organica', 'RTPO Peru' UNION ALL
  SELECT 'aguaymanto-organico', 'RTPO Peru' UNION ALL
  SELECT 'quinua-roja-organica', 'RTPO Peru' UNION ALL
  SELECT 'kiwicha-organica', 'RTPO Peru' UNION ALL
  SELECT 'chia-negra-andina', 'RTPO Peru' UNION ALL
  SELECT 'cafe-arabigo-maranon', 'RTPO Peru' UNION ALL
  SELECT 'cafe-arabigo-especial', 'RTPO Peru' UNION ALL
  SELECT 'cacao-fino-aroma-maranon', 'RTPO Peru' UNION ALL
  SELECT 'cacao-fino-aroma-conchucos', 'RTPO Peru' UNION ALL
  SELECT 'frambuesa-organica', 'RTPO Peru' UNION ALL
  SELECT 'palta-hass-organica-andina', 'RTPO Peru' UNION ALL
  SELECT 'palta-hass-organica-valle', 'RTPO Peru' UNION ALL
  SELECT 'aguaymanto-organico', 'Orgánico (JAS)'

)
INSERT INTO public.product_certifications (product_id, certification_id)
SELECT p.id, c.id
FROM new_assignments na
JOIN public.products p ON p.slug = na.slug
JOIN public.certifications c ON c.name = na.cert
ON CONFLICT (product_id, certification_id) DO NOTHING;


-- PARTE 4: Verificación final
-- =============================================================================

DO $$
DECLARE
  cert_count INTEGER;
  assign_count INTEGER;
  brcgs_exists BOOLEAN;
BEGIN
  SELECT COUNT(*) INTO cert_count FROM public.certifications;
  SELECT COUNT(*) INTO assign_count FROM public.product_certifications;
  SELECT EXISTS(SELECT 1 FROM public.certifications WHERE name = 'BRCGS') INTO brcgs_exists;

  RAISE NOTICE '========================================';
  RAISE NOTICE 'RESUMEN MIGRACIÓN 108';
  RAISE NOTICE '========================================';
  RAISE NOTICE 'Total certificaciones en catálogo: %', cert_count;
  RAISE NOTICE 'Total asignaciones producto-certificación: %', assign_count;
  RAISE NOTICE 'Certificación BRCGS existe: %', brcgs_exists;
  RAISE NOTICE '========================================';
END $$;
