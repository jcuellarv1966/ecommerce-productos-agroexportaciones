-- ============================================================
-- Poblar tabla: certifications
-- Certificaciones de exportación agrícola
-- ============================================================

INSERT INTO public.certifications (name, description) VALUES
  ('Global GAP', 'Certificación internacional de Buenas Prácticas Agrícolas.'),
  ('SENASA', 'Certificación fitosanitaria del Servicio Nacional de Sanidad Agraria del Perú.'),
  ('Orgánico (USDA)', 'Certificación orgánica reconocida por el mercado norteamericano.'),
  ('Orgánico (EU)', 'Certificación orgánica reconocida por la Unión Europea.'),
  ('Fair Trade', 'Certificación de Comercio Justo y prácticas laborales éticas.'),
  ('HACCP', 'Sistema de Análisis de Peligros y Puntos Críticos de Control.')
ON CONFLICT (name) DO UPDATE SET
  description = EXCLUDED.description,
  logo_url = EXCLUDED.logo_url;

-- Verificación
SELECT id, name, description FROM public.certifications ORDER BY name;