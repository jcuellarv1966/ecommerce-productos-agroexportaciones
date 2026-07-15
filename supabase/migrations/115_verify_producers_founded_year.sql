-- ============================================================
-- MIGRACIÓN 115: Año de fundación real (SUNAT) por productor
-- ------------------------------------------------------------
-- Corrige `founded_year` usando la "Fecha de Inicio de
-- Actividades" registrada en SUNAT (Ficha RUC) de cada empresa
-- y agrega `founded_source` (texto con la cita de la fuente).
--
-- Fuente principal: SUNAT - Consulta RUC (e-consultaruc.sunat.gob.pe),
-- replicada en directorios públicos (datosperu.org, universidadperu.com,
-- compuempresa.com, ubicania.com, paginaspyme.com). Julio 2026.
--
-- También corrige `export_since` en los casos donde quedaba
-- ANTES del nuevo año de constitución (imposible exportar antes
-- de existir): se ajusta al año de constitución.
--
-- Casos sin RUC público (Cafetal de Conchucos, Fincas Conchucos
-- Alta) conservan su valor y quedan sin fuente.
-- Es IDEMPOTENTE.
-- ============================================================

ALTER TABLE producers ADD COLUMN IF NOT EXISTS founded_source text;

-- ---- Año de fundación verificado en SUNAT (inicio de actividades) ----
UPDATE producers SET founded_year = 1990, founded_source = 'SUNAT (Ficha RUC 20109930751): inicio de actividades 15/10/1990' WHERE id = 'b0000002-0000-0000-0000-000000000002'; -- Agrícola Huarmey S.A.C.
UPDATE producers SET founded_year = 1998, founded_source = 'SUNAT (Ficha RUC 20402805294): inicio de actividades 18/08/1998' WHERE id = 'b1000001-0000-0000-0000-000000000001'; -- Agrícola y Ganadera Chavín de Huántar S.A.
UPDATE producers SET founded_year = 2017, founded_source = 'SUNAT (Ficha RUC 20602289029): inicio de actividades 2017' WHERE id = 'b2000002-0000-0000-0000-000000000002'; -- Agronesis del Perú S.A.C.
UPDATE producers SET founded_year = 2023, founded_source = 'SUNAT (Ficha RUC 20611785152): inicio de actividades 2023' WHERE id = 'b0000010-0000-0000-0000-000000000010'; -- Aguacate Andino S.A.C.
UPDATE producers SET founded_year = 2008, founded_source = 'SUNAT (Ficha RUC 20445761631): inicio de actividades 2008' WHERE id = 'b2000005-0000-0000-0000-000000000005'; -- Asociación de Agricultores de Casma (AAC)
UPDATE producers SET founded_year = 2023, founded_source = 'SUNAT (Ficha RUC 20611531088): inicio de actividades 2023' WHERE id = '3e86d626-c654-47e5-956b-8d0a982839f8'; -- EDIFLOR
UPDATE producers SET founded_year = 2022, founded_source = 'SUNAT (Ficha RUC 20609267926): inicio de actividades 24/03/2022' WHERE id = '608b10d1-7db7-4e49-9972-830134bd2859'; -- Río Allmay de Marco
UPDATE producers SET founded_year = 2023, founded_source = 'SUNAT (Ficha RUC 20611966165): inscripción 2023' WHERE id = 'b0000009-0000-0000-0000-000000000009'; -- Casma Valley Fruits Producers S.A.C.
UPDATE producers SET founded_year = 2008, founded_source = 'SUNAT (Ficha RUC 20407808666): inicio de actividades 2008' WHERE id = 'a87dd199-f244-4ea7-9dc0-42b8be997555'; -- Cooperativa Agraria PURIFOR
UPDATE producers SET founded_year = 2006, founded_source = 'SUNAT (Ficha RUC 20445534570): inicio de actividades 2006' WHERE id = 'b1000003-0000-0000-0000-000000000003'; -- Fundo Los Paltos S.A.C.
UPDATE producers SET founded_year = 1995, founded_source = 'SUNAT (Ficha RUC 20286844953): inicio de actividades 1995' WHERE id = 'b2000001-0000-0000-0000-000000000001'; -- Green Vegetables & Flowers S.A.C.
UPDATE producers SET founded_year = 1994, founded_source = 'SUNAT (Ficha RUC 20224133929): inicio de actividades 1994' WHERE id = 'b1000002-0000-0000-0000-000000000002'; -- Intipa Foods S.A.C.
UPDATE producers SET founded_year = 2019, founded_source = 'SUNAT (Ficha RUC 20147263903, Junta de Usuarios Casma-Sechín): inicio de actividades 27/03/2019' WHERE id = 'd4bff1f7-301e-45c2-b51b-03a85cae6bff'; -- Irrigación Casma - Sechín
UPDATE producers SET founded_year = 2005, founded_source = 'SUNAT (Ficha RUC 20510323735): inicio de actividades 2005' WHERE id = 'b2000006-0000-0000-0000-000000000006'; -- Misate Inversiones SAC
UPDATE producers SET founded_year = 2019, founded_source = 'SUNAT (Ficha RUC 20604791848): inicio de actividades 2019' WHERE id = 'b2000004-0000-0000-0000-000000000004'; -- MV Berries S.A.C.
UPDATE producers SET founded_year = 2017, founded_source = 'SUNAT (Ficha RUC 20602504621): inicio de actividades 2017' WHERE id = 'b2000003-0000-0000-0000-000000000003'; -- O-Blue Berry E.I.R.L.
UPDATE producers SET founded_year = 2007, founded_source = 'SUNAT (Ficha RUC 20514859559, Sierra y Selva Exportadora): inicio de actividades 2007' WHERE id = 'd4a66109-126c-44a6-8625-e5c4081f25e9'; -- Sierra Exportadora Ancash
UPDATE producers SET founded_year = 2015, founded_source = 'SUNAT (Ficha RUC 20600876491): inicio de actividades 2015' WHERE id = 'b0000004-0000-0000-0000-000000000004'; -- Westfalia Fruit Perú S.A.C.

-- ---- Sin RUC público: se conserva el valor, sin fuente verificable ----
UPDATE producers SET founded_source = NULL WHERE id = 'b0000008-0000-0000-0000-000000000008'; -- Cafetal de Conchucos S.A.C. (sin RUC en el registro)
UPDATE producers SET founded_source = NULL WHERE id = 'bc77363d-4ab3-4243-8320-56e9491a1818'; -- Fincas Conchucos Alta

-- ---- Consistencia: export_since no puede ser anterior a la constitución ----
UPDATE producers SET export_since = 2023 WHERE id = 'b0000010-0000-0000-0000-000000000010' AND export_since < 2023; -- Aguacate Andino (constituida 2023)
UPDATE producers SET export_since = 2023 WHERE id = 'b0000009-0000-0000-0000-000000000009' AND export_since < 2023; -- Casma Valley (constituida 2023)
UPDATE producers SET export_since = 2015 WHERE id = 'b0000004-0000-0000-0000-000000000004' AND export_since < 2015; -- Westfalia (constituida 2015)
