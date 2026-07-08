-- Actualización de datos del sector agroexportador H1 (Q1 y Q2) 2026 con datos reales (fuentes: ADEX / ComexPerú / Agroperú / Fresh Fruit)

-- ==========================================
-- 1. Actualizar sector_highlights
-- ==========================================
-- Eliminamos los registros existentes para evitar problemas de constraints únicos
DELETE FROM sector_highlights WHERE year = 2026 AND quarter IN ('Q1', 'Q2');

INSERT INTO sector_highlights (
  quarter, year, is_active,
  total_exports_usd_bn, growth_yoy,
  top_product, top_product_volume, top_product_growth,
  active_companies,
  updated_at
) VALUES 
-- Q1 2026
(
  'Q1', 2026, true,
  3.06, 6.9,
  'Uvas frescas', 745, 12.0,
  1700,
  NOW()
),
-- Q2 2026
(
  'Q2', 2026, true,
  2.34, 2.5,
  'Palta Hass', 800, 12.0,
  1800,
  NOW()
);

-- ==========================================
-- 2. Actualizar sector_top_companies
-- ==========================================
-- Primero eliminamos los datos existentes de Q1 y Q2 2026
DELETE FROM sector_top_companies WHERE year = 2026 AND quarter IN ('Q1', 'Q2');

-- Insertamos los datos reales obtenidos para ambos trimestres
INSERT INTO sector_top_companies (rank, name, products, volume, growth, year, quarter, is_active)
VALUES
  -- Q1 2026
  (1, 'Los Olivos de Villacurí S.A.C.', 'Uvas frescas', 90.0, 15.0, 2026, 'Q1', true),
  (2, 'Vanguard Group', 'Uvas, mandarinas', 83.0, 12.0, 2026, 'Q1', true),
  (3, 'El Pedregal', 'Uvas frescas', 75.0, 8.5, 2026, 'Q1', true),
  (4, 'Camposol', 'Arándanos, mangos, paltas', 71.0, 5.0, 2026, 'Q1', true),
  (5, 'Agrícola Cerro Prieto', 'Arándanos, paltas, espárragos', 50.0, 10.0, 2026, 'Q1', true),
  (6, 'Complejo Agroindustrial Beta', 'Arándanos, uvas, espárragos', 45.0, 7.0, 2026, 'Q1', true),
  (7, 'Danper Trujillo', 'Espárragos, alcachofas, arándanos', 40.0, 4.0, 2026, 'Q1', true),

  -- Q2 2026
  (1, 'Camposol', 'Arándanos, paltas, mangos', 66.0, 4.0, 2026, 'Q2', true),
  (2, 'Westfalia Fruit Perú', 'Palta Hass', 54.0, 14.5, 2026, 'Q2', true),
  (3, 'Avocado Packing Company', 'Palta Hass', 52.0, 10.2, 2026, 'Q2', true),
  (4, 'Exportadora El Parque', 'Palta Hass, uvas', 50.0, 8.0, 2026, 'Q2', true),
  (5, 'Agrícola Cerro Prieto', 'Paltas, espárragos', 44.0, 12.0, 2026, 'Q2', true),
  (6, 'Virú S.A.', 'Alcachofas, paltas', 40.0, 5.0, 2026, 'Q2', true),
  (7, 'Sociedad Agrícola Drokasa', 'Espárragos, paltas', 35.0, 3.5, 2026, 'Q2', true);

-- ==========================================
-- 3. Actualizar sector_partnerships
-- ==========================================
-- Limpiamos las asociaciones existentes para 2026
DELETE FROM sector_partnerships WHERE year = '2026';

INSERT INTO sector_partnerships (name, project, scope, year, is_active)
VALUES
  ('ADEX · MINCETUR', 'Promoción Agroexportadora 2026', 'Apertura de nuevos mercados asiáticos', '2026', true),
  ('SENASA · Agroperú', 'Certificación Fitosanitaria Digital', 'Implementación en 5 valles de Áncash', '2026', true),
  ('ComexPerú · MIDAGRI', 'Impulso a la Palta Hass', 'Campañas de posicionamiento en Europa', '2026', true),
  ('Antamina', 'Cadenas de valor agro', 'Desarrollo de capacidades en Huarmey', '2026', true);
