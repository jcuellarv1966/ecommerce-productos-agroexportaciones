-- ============================================================
-- MIGRACIÓN 91: Actualizar logo_url de las certificaciones
-- ============================================================
-- Asigna el logo de cada certificación (badges SVG generados por
-- scripts/generate-certification-logos.cjs en /certifications/logos/<slug>.svg).
-- Para usar el logo OFICIAL exacto: reemplazar el archivo
-- client/public/certifications/logos/<slug>.<ext> (y admin/public/.../)
-- por el logo oficial y ajustar la extensión en la ruta correspondiente.
--
-- Ejecutar en el SQL Editor de Supabase (rol con permisos de escritura).

UPDATE public.certifications AS c
SET logo_url = src.logo_url
FROM (VALUES
  ('Global GAP',          '/certifications/logos/global-gap.svg'),
  ('SENASA',              '/certifications/logos/senasa.svg'),
  ('Orgánico (USDA)',     '/certifications/logos/organico-usda.svg'),
  ('Orgánico (EU)',       '/certifications/logos/organico-eu.svg'),
  ('Fair Trade',          '/certifications/logos/fair-trade.svg'),
  ('HACCP',               '/certifications/logos/haccp.svg'),
  ('BRC',                 '/certifications/logos/brc.svg'),
  ('Campo Limpio',        '/certifications/logos/campo-limpio.svg'),
  ('For Life',            '/certifications/logos/for-life.svg'),
  ('GMP',                 '/certifications/logos/gmp.svg'),
  ('Grasp',               '/certifications/logos/grasp.svg'),
  ('GRASP',               '/certifications/logos/grasp.svg'),
  ('Huella de Carbono',   '/certifications/logos/huella-de-carbono.svg'),
  ('Kosher',              '/certifications/logos/kosher.svg'),
  ('LEAF Marque',         '/certifications/logos/leaf-marque.svg'),
  ('Rainforest Alliance', '/certifications/logos/rainforest-alliance.svg'),
  ('SMETA',               '/certifications/logos/smeta.svg'),
  ('SPRING',              '/certifications/logos/spring.svg')
) AS src(name, logo_url)
WHERE c.name = src.name;

-- Verificación
-- SELECT name, logo_url FROM public.certifications ORDER BY name;
