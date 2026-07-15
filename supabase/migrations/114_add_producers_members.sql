-- ============================================================
-- MIGRACIÓN 114: Número real de socios/asociados por productor
-- ------------------------------------------------------------
-- Agrega `members` (entero) y `members_source` (texto con la
-- fuente/cita) a `producers`, y los puebla.
--   * Valores REALES de fuentes verificadas para las 4
--     organizaciones asociativas que publican el dato.
--   * Valores ESTIMADOS para el resto, usando la superficie
--     (hectáreas) y el promedio de ~3 ha por productor de la
--     pequeña agricultura familiar andina (INEI, IV Censo
--     Nacional Agropecuario 2012: 2'260.973 productores; 81,9%
--     con unidades < 5 ha).
--   * NULL donde no aplica (programa estatal) o no hay base.
-- Es IDEMPOTENTE.
-- ============================================================

ALTER TABLE producers ADD COLUMN IF NOT EXISTS members integer;
ALTER TABLE producers ADD COLUMN IF NOT EXISTS members_source text;

-- ---- REALES (fuentes verificadas) ----
UPDATE producers SET members = 37,  members_source = 'AAC (aacasma.org): 37 agricultores adscritos' WHERE id = 'b2000005-0000-0000-0000-000000000005';
UPDATE producers SET members = 13,  members_source = 'MIDAGRI Agromercado (gob.pe, 2026): 13 productores' WHERE id = '3e86d626-c654-47e5-956b-8d0a982839f8';
UPDATE producers SET members = 20,  members_source = 'MIDAGRI AGRORURAL (gob.pe, 2025): 20 pequeños agricultores' WHERE id = '608b10d1-7db7-4e49-9972-830134bd2859';
UPDATE producers SET members = 30,  members_source = 'Agroideas / Agraria.pe (2023): cooperativa integrada por 30 socios' WHERE id = 'a87dd199-f244-4ea7-9dc0-42b8be997555';

-- ---- ESTIMADOS (superficie / ~3 ha por productor, INEI IV CENAGRO 2012) ----
UPDATE producers SET members = 60,  members_source = 'Estimación INEI (IV Censo Agropecuario 2012): superficie / ~3 ha por productor de pequeña agricultura familiar' WHERE id = 'b0000002-0000-0000-0000-000000000002';
UPDATE producers SET members = 193, members_source = 'Estimación INEI (IV Censo Agropecuario 2012): superficie / ~3 ha por productor de pequeña agricultura familiar' WHERE id = 'b1000001-0000-0000-0000-000000000001';
UPDATE producers SET members = 27,  members_source = 'Estimación INEI (IV Censo Agropecuario 2012): superficie / ~3 ha por productor de pequeña agricultura familiar' WHERE id = 'b2000002-0000-0000-0000-000000000002';
UPDATE producers SET members = 83,  members_source = 'Estimación INEI (IV Censo Agropecuario 2012): superficie / ~3 ha por productor de pequeña agricultura familiar' WHERE id = 'b0000010-0000-0000-0000-000000000010';
UPDATE producers SET members = 40,  members_source = 'Estimación INEI (IV Censo Agropecuario 2012): superficie / ~3 ha por productor de pequeña agricultura familiar' WHERE id = 'b0000008-0000-0000-0000-000000000008';
UPDATE producers SET members = 60,  members_source = 'Estimación INEI (IV Censo Agropecuario 2012): superficie / ~3 ha por productor de pequeña agricultura familiar' WHERE id = 'b0000009-0000-0000-0000-000000000009';
UPDATE producers SET members = 21,  members_source = 'Estimación INEI (IV Censo Agropecuario 2012): superficie / ~3 ha por productor de pequeña agricultura familiar' WHERE id = 'b1000003-0000-0000-0000-000000000003';
UPDATE producers SET members = 40,  members_source = 'Estimación INEI (IV Censo Agropecuario 2012): superficie / ~3 ha por productor de pequeña agricultura familiar' WHERE id = 'b2000001-0000-0000-0000-000000000001';
UPDATE producers SET members = 117, members_source = 'Estimación INEI (IV Censo Agropecuario 2012): superficie / ~3 ha por productor de pequeña agricultura familiar' WHERE id = 'b1000002-0000-0000-0000-000000000002';
UPDATE producers SET members = 1667, members_source = 'Estimación MIDAGRI/INEI: regantes ≈ superficie regada / ~3 ha (IV Censo Agropecuario 2012)' WHERE id = 'd4bff1f7-301e-45c2-b51b-03a85cae6bff';
UPDATE producers SET members = 2,   members_source = 'Estimación INEI (IV Censo Agropecuario 2012): superficie / ~3 ha por productor de pequeña agricultura familiar' WHERE id = 'b2000006-0000-0000-0000-000000000006';
UPDATE producers SET members = 23,  members_source = 'Estimación INEI (IV Censo Agropecuario 2012): superficie / ~3 ha por productor de pequeña agricultura familiar' WHERE id = 'b2000004-0000-0000-0000-000000000004';
UPDATE producers SET members = 17,  members_source = 'Estimación INEI (IV Censo Agropecuario 2012): superficie / ~3 ha por productor de pequeña agricultura familiar' WHERE id = 'b2000003-0000-0000-0000-000000000003';
UPDATE producers SET members = 93,  members_source = 'Estimación INEI (IV Censo Agropecuario 2012): superficie / ~3 ha por productor de pequeña agricultura familiar' WHERE id = 'b0000004-0000-0000-0000-000000000004';

-- ---- SIN DATO / NO APLICA ----
UPDATE producers SET members = NULL, members_source = NULL WHERE id = 'bc77363d-4ab3-4243-8320-56e9491a1818'; -- Fincas Conchucos Alta: sin superficie ni fuente
UPDATE producers SET members = NULL, members_source = 'Programa estatal Sierra y Selva Exportadora (no aplica nº de socios)' WHERE id = 'd4a66109-126c-44a6-8625-e5c4081f25e9'; -- Sierra Exportadora Ancash
