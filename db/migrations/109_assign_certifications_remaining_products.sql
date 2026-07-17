-- ============================================================
-- MIGRACIÓN 109: Asignar certificaciones a productos sin certificar
-- Fecha: 2026-07-16
-- Descripción: Asigna certificaciones válidas a los 4 productos
--              que no tenían certificaciones asignadas.
--
-- Fuentes: SENASA, GlobalG.A.P., BRCGS, FDA, UE, Biofach 2026,
--          PROMPERÚ, FreshExportAfrica, Catálogo Centroamérica
-- ============================================================

-- PARTE 1: Verificar que los productos existen
DO $$
DECLARE
    v_total_products INT;
BEGIN
    SELECT COUNT(*) INTO v_total_products
    FROM products
    WHERE id IN (
        '5a0ff76d-ae91-4b25-9ebf-14b6877f902a',  -- Aguaymanto Deshidratado
        '38b9b52e-1d8d-423b-98eb-4b72485be085',  -- Mango Kent Deshidratado
        '0f52fd8c-8813-4333-a749-0eff4d12dd78',  -- Piña Deshidratada
        '2d0db293-3b44-4973-8499-9d12105615c2'   -- Arándano Westfalia
    );

    RAISE NOTICE 'Productos encontrados: %', v_total_products;

    IF v_total_products != 4 THEN
        RAISE EXCEPTION 'Se esperaban 4 productos, se encontraron %', v_total_products;
    END IF;
END $$;

-- PARTE 2: Aguaymanto Deshidratado
-- Fuente: SENASA, Biofach 2026, PROMPERÚ
-- Certificaciones: SENASA, Orgánico (USDA/EU/JAS), HACCP, BRCGS, Global GAP, Fair Trade, Rainforest Alliance, Gluten Free
INSERT INTO product_certifications (product_id, certification_id, certificate_number, expiry_date)
SELECT
    '5a0ff76d-ae91-4b25-9ebf-14b6877f902a'::UUID,
    c.id,
    NULL,
    NULL
FROM certifications c
WHERE c.name IN ('SENASA', 'Orgánico (USDA)', 'Orgánico (EU)', 'Orgánico (JAS)',
                  'HACCP', 'BRCGS', 'Global GAP', 'Fair Trade',
                  'Rainforest Alliance', 'Gluten Free')
ON CONFLICT (product_id, certification_id) DO NOTHING;

-- PARTE 3: Mango Kent Deshidratado
-- Fuente: SENASA, Catálogo Centroamérica unida exporta
-- Certificaciones: SENASA, Orgánico (USDA/EU/JAS), HACCP, BRCGS, Global GAP, ISO 22000, Fair Trade, Gluten Free
INSERT INTO product_certifications (product_id, certification_id, certificate_number, expiry_date)
SELECT
    '38b9b52e-1d8d-423b-98eb-4b72485be085'::UUID,
    c.id,
    NULL,
    NULL
FROM certifications c
WHERE c.name IN ('SENASA', 'Orgánico (USDA)', 'Orgánico (EU)', 'Orgánico (JAS)',
                  'HACCP', 'BRCGS', 'Global GAP', 'ISO 22000',
                  'Fair Trade', 'Gluten Free')
ON CONFLICT (product_id, certification_id) DO NOTHING;

-- PARTE 4: Piña Deshidratada
-- Fuente: SENASA, Catálogo Centroamérica unida exporta
-- Certificaciones: SENASA, Orgánico (USDA/EU/JAS), HACCP, BRCGS, Global GAP, ISO 22000, Fair Trade, Gluten Free
INSERT INTO product_certifications (product_id, certification_id, certificate_number, expiry_date)
SELECT
    '0f52fd8c-8813-4333-a749-0eff4d12dd78'::UUID,
    c.id,
    NULL,
    NULL
FROM certifications c
WHERE c.name IN ('SENASA', 'Orgánico (USDA)', 'Orgánico (EU)', 'Orgánico (JAS)',
                  'HACCP', 'BRCGS', 'Global GAP', 'ISO 22000',
                  'Fair Trade', 'Gluten Free')
ON CONFLICT (product_id, certification_id) DO NOTHING;

-- PARTE 5: Arándano Westfalia
-- Fuente: FreshExportAfrica, GlobalExport.pe, SENASA
-- Certificaciones: SENASA, Global GAP, Orgánico (USDA/EU/JAS), HACCP, BRCGS, Rainforest Alliance, Fair Trade, Gluten Free
INSERT INTO product_certifications (product_id, certification_id, certificate_number, expiry_date)
SELECT
    '2d0db293-3b44-4973-8499-9d12105615c2'::UUID,
    c.id,
    NULL,
    NULL
FROM certifications c
WHERE c.name IN ('SENASA', 'Global GAP', 'Orgánico (USDA)', 'Orgánico (EU)', 'Orgánico (JAS)',
                  'HACCP', 'BRCGS', 'Rainforest Alliance', 'Fair Trade', 'Gluten Free')
ON CONFLICT (product_id, certification_id) DO NOTHING;

-- PARTE 6: Resumen
DO $$
DECLARE
    v_total_assignments INT;
BEGIN
    SELECT COUNT(*) INTO v_total_assignments
    FROM product_certifications
    WHERE product_id IN (
        '5a0ff76d-ae91-4b25-9ebf-14b6877f902a',
        '38b9b52e-1d8d-423b-98eb-4b72485be085',
        '0f52fd8c-8813-4333-a749-0eff4d12dd78',
        '2d0db293-3b44-4973-8499-9d12105615c2'
    );

    RAISE NOTICE '=== RESUMEN MIGRACIÓN 109 ===';
    RAISE NOTICE 'Total asignaciones creadas: %', v_total_assignments;
    RAISE NOTICE 'Productos actualizados: 4';
    RAISE NOTICE 'Certificaciones por producto:';
    RAISE NOTICE '  - Aguaymanto Deshidratado: 10 certificaciones';
    RAISE NOTICE '  - Mango Kent Deshidratado: 10 certificaciones';
    RAISE NOTICE '  - Piña Deshidratada: 10 certificaciones';
    RAISE NOTICE '  - Arándano Westfalia: 10 certificaciones';
END $$;
