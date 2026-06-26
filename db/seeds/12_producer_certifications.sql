-- ============================================================
-- Poblar tabla: producer_certifications
-- Certificaciones a nivel de empresa/productor (N:M)
-- Usa subqueries por farm_name para evitar UUIDs harcodeados
-- ============================================================

-- Asegurar que BRC existe en el catálogo
INSERT INTO public.certifications (name, description) VALUES
  ('BRC', 'Certificación global de seguridad alimentaria BRCGS.')
ON CONFLICT (name) DO NOTHING;

-- Insertar relaciones productor ↔ certificación
WITH producer_certs AS (
  -- Fundos Valle Fortaleza (Palta Hass orgánica → Europa/NA/Asia)
  SELECT 'Fundos Valle Fortaleza' AS farm, 'Global GAP' AS cert UNION ALL
  SELECT 'Fundos Valle Fortaleza', 'SENASA' UNION ALL
  SELECT 'Fundos Valle Fortaleza', 'Orgánico (USDA)' UNION ALL
  SELECT 'Fundos Valle Fortaleza', 'Orgánico (EU)' UNION ALL
  SELECT 'Fundos Valle Fortaleza', 'HACCP' UNION ALL

  -- Irrigación Casma - Sechín (Mango Kent → US/Japan/Europe)
  SELECT 'Irrigación Casma - Sechín', 'Global GAP' UNION ALL
  SELECT 'Irrigación Casma - Sechín', 'SENASA' UNION ALL
  SELECT 'Irrigación Casma - Sechín', 'HACCP' UNION ALL
  SELECT 'Irrigación Casma - Sechín', 'BRC' UNION ALL

  -- Fundos Callejón de Huaylas (Arándanos → Asia/Europe)
  SELECT 'Fundos Callejón de Huaylas', 'Global GAP' UNION ALL
  SELECT 'Fundos Callejón de Huaylas', 'SENASA' UNION ALL
  SELECT 'Fundos Callejón de Huaylas', 'BRC' UNION ALL

  -- Fincas Conchucos Alta (Café orgánico + Cacao fino → EU/NA)
  SELECT 'Fincas Conchucos Alta', 'Orgánico (USDA)' UNION ALL
  SELECT 'Fincas Conchucos Alta', 'Orgánico (EU)' UNION ALL
  SELECT 'Fincas Conchucos Alta', 'Fair Trade' UNION ALL

  -- Parcelas Andinas Conchucos (Quinua + Chía orgánica → US/EU/Canada)
  SELECT 'Parcelas Andinas Conchucos', 'Global GAP' UNION ALL
  SELECT 'Parcelas Andinas Conchucos', 'SENASA' UNION ALL
  SELECT 'Parcelas Andinas Conchucos', 'Orgánico (USDA)' UNION ALL
  SELECT 'Parcelas Andinas Conchucos', 'Orgánico (EU)' UNION ALL
  SELECT 'Parcelas Andinas Conchucos', 'Fair Trade' UNION ALL

  -- Fundos Huarmey (Espárragos verdes → US/Europe)
  SELECT 'Fundos Huarmey', 'Global GAP' UNION ALL
  SELECT 'Fundos Huarmey', 'SENASA' UNION ALL
  SELECT 'Fundos Huarmey', 'HACCP' UNION ALL

  -- Parcelas Marco - Pamparomás (nuevo, pequeño → mercado local/inicio exportación)
  SELECT 'Parcelas Marco - Pamparomás', 'SENASA' UNION ALL
  SELECT 'Parcelas Marco - Pamparomás', 'Global GAP' UNION ALL

  -- Fundos Provincia del Santa (nuevo, muy pequeño → inicio exportación)
  SELECT 'Fundos Provincia del Santa', 'SENASA' UNION ALL
  SELECT 'Fundos Provincia del Santa', 'Global GAP'
)
INSERT INTO public.producer_certifications (producer_id, certification_id)
SELECT p.id, c.id
FROM producer_certs pc
JOIN public.producers p ON p.farm_name = pc.farm
JOIN public.certifications c ON c.name = pc.cert
ON CONFLICT (producer_id, certification_id) DO NOTHING;

-- ============================================================
-- VERIFICACIÓN
-- ============================================================
SELECT '=== producer_certifications ===' AS tbl;
SELECT pr.farm_name, c.name AS certification
FROM public.producer_certifications p_c
JOIN public.producers pr ON pr.id = p_c.producer_id
JOIN public.certifications c ON c.id = p_c.certification_id
ORDER BY pr.farm_name, c.name;
