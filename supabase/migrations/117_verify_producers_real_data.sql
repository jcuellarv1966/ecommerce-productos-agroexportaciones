-- ============================================================
-- VERIFICACIÓN de la migración 116 (corrección integral de datos de productores)
-- ------------------------------------------------------------
-- Este archivo es de SOLO LECTURA (SELECT). Ejecutar en el SQL Editor
-- DESPUÉS de aplicar 116_fix_producers_real_data.sql.
-- Cada consulta indica el resultado esperado. Idealmente todos los
-- chequeos de integridad devuelven 0 filas / "OK".
-- ============================================================

-- ------------------------------------------------------------
-- 0) RESUMEN GLOBAL DE INTEGRIDAD (una sola fila; todo debe ser 0 salvo lo indicado)
-- ------------------------------------------------------------
SELECT
  (SELECT count(*) FROM producers WHERE is_active AND export_volume_tons IS NULL)                    AS productores_sin_volumen,        -- esperado 0
  (SELECT count(*) FROM market_transactions mt
     WHERE NOT EXISTS (SELECT 1 FROM product_producers pp
       WHERE pp.producer_id = mt.producer_id AND pp.product_id = mt.product_id))                     AS tx_fuera_de_catalogo,           -- esperado 0
  (SELECT count(*) FROM market_transactions mt
     JOIN products p ON p.id = mt.product_id WHERE p.is_active = false)                              AS tx_a_producto_inactivo,         -- esperado 0
  (SELECT count(*) FROM product_producers pp
     JOIN products p ON p.id = pp.product_id WHERE p.is_active = false)                              AS vinculos_a_producto_inactivo,   -- esperado 0
  (SELECT count(*) FROM market_transactions mt
     LEFT JOIN products p ON p.id = mt.product_id WHERE p.id IS NULL)                                AS tx_producto_inexistente,        -- esperado 0
  (SELECT count(*) FROM producers)                                                                   AS total_productores;              -- esperado 20

-- ------------------------------------------------------------
-- 1) Nuevas columnas presentes y pobladas (los 20 productores con volumen)
-- ------------------------------------------------------------
SELECT farm_name, export_volume_tons, left(export_volume_source, 60) AS fuente
FROM producers
WHERE is_active
ORDER BY export_volume_tons DESC NULLS FIRST;
-- Esperado: 20 filas, ninguna con export_volume_tons NULL.

-- ------------------------------------------------------------
-- 2) Volúmenes verificados clave (control puntual)
-- ------------------------------------------------------------
SELECT farm_name, export_volume_tons
FROM producers
WHERE id IN (
  'b1000001-0000-0000-0000-000000000001',  -- Chavín de Huántar  -> 10097
  'b0000004-0000-0000-0000-000000000004',  -- Westfalia          -> 43000
  'a87dd199-f244-4ea7-9dc0-42b8be997555',  -- PURIFOR            -> 327
  '3e86d626-c654-47e5-956b-8d0a982839f8'   -- EDIFLOR            -> 35
)
ORDER BY export_volume_tons DESC;

-- ------------------------------------------------------------
-- 3) Reemplazos de entidades aplicados (5 productores reales, RUC verificados)
-- ------------------------------------------------------------
SELECT p.id, p.farm_name, p.zone, p.social_media->>'ruc' AS ruc,
       p.founded_year, pr.company_name, left(pr.bio, 50) AS bio
FROM producers p
JOIN profiles pr ON pr.id = p.profile_id
WHERE p.id IN (
  'd4bff1f7-301e-45c2-b51b-03a85cae6bff',  -- Chavín Dried S.A.C.            (RUC 20606481153)
  'd4a66109-126c-44a6-8625-e5c4081f25e9',  -- GEOAGRO S.A.C.                 (RUC 20542035863)
  'b0000010-0000-0000-0000-000000000010',  -- APROPACH                       (RUC 20609345528)
  'b0000008-0000-0000-0000-000000000008',  -- Exportadora Frutícola del Sur  (RUC 20104902864)
  'bc77363d-4ab3-4243-8320-56e9491a1818'   -- Estanislao del Chimú           (RUC 20481555702)
)
ORDER BY p.farm_name;
-- Esperado: farm_name/ruc/zone actualizados y company_name/bio coherentes en profiles.

-- ------------------------------------------------------------
-- 4) Correcciones de cultivo (catálogo real por productor corregido)
-- ------------------------------------------------------------
SELECT p.farm_name, string_agg(pr.name, ', ' ORDER BY pr.name) AS catalogo
FROM producers p
JOIN product_producers pp ON pp.producer_id = p.id
JOIN products pr ON pr.id = pp.product_id AND pr.is_active
WHERE p.id IN (
  '608b10d1-7db7-4e49-9972-830134bd2859',  -- Río Allmay   -> Palta / Aceite de palta
  'b0000004-0000-0000-0000-000000000004',  -- Westfalia     -> Palta / Mango / Arándano
  '3e86d626-c654-47e5-956b-8d0a982839f8',  -- EDIFLOR       -> Palta Hass (sin maracuyá)
  'b2000006-0000-0000-0000-000000000006',  -- Misate        -> 1 solo Mango Kent
  'd4bff1f7-301e-45c2-b51b-03a85cae6bff'   -- Chavín Dried  -> deshidratados
)
GROUP BY p.farm_name
ORDER BY p.farm_name;

-- ------------------------------------------------------------
-- 5) Productos desactivados que ya no corresponden (café, cacao, quinua)
--    y confirmación de que NO tienen vínculos ni transacciones
-- ------------------------------------------------------------
SELECT p.name, p.is_active,
       (SELECT count(*) FROM product_producers pp WHERE pp.product_id = p.id)     AS vinculos,       -- esperado 0
       (SELECT count(*) FROM market_transactions mt WHERE mt.product_id = p.id)   AS transacciones   -- esperado 0
FROM products p
WHERE p.id IN (
  'd0000015-0000-0000-0000-000000000015',  -- Cacao Fino de Aroma Conchocos
  'b2a13b0b-3f11-489d-9956-aad0381f5491'   -- Quinua Blanca
);
-- Esperado: is_active=false, vinculos=0, transacciones=0 en ambos.

-- ------------------------------------------------------------
-- 6) Reetiquetado de transacciones: distribución por producto de cada productor
--    (ya no debe haber productos "ruido" ajenos al cultivo real)
-- ------------------------------------------------------------
SELECT p.farm_name, pr.name AS producto, count(*) AS n_tx
FROM market_transactions mt
JOIN producers p ON p.id = mt.producer_id
JOIN products pr ON pr.id = mt.product_id
GROUP BY p.farm_name, pr.name
ORDER BY p.farm_name, n_tx DESC;
-- Revisar: cada producto listado debe pertenecer al cultivo real del productor.

-- ------------------------------------------------------------
-- 7) Marca de auditoría del reetiquetado (transacciones estimadas)
-- ------------------------------------------------------------
SELECT count(*) AS tx_reetiquetadas
FROM market_transactions
WHERE source LIKE '%[reetiquetado a cultivo real]%';

-- ------------------------------------------------------------
-- 8) KPI resultante: Volumen exportado (t/año) tal como lo mostrará el cliente
-- ------------------------------------------------------------
SELECT p.farm_name,
       p.export_volume_tons AS volumen_kpi_t_anio,
       count(DISTINCT pp.product_id) AS lineas_producto,
       (SELECT count(*) FROM market_transactions mt WHERE mt.producer_id = p.id) AS n_transacciones
FROM producers p
LEFT JOIN product_producers pp ON pp.producer_id = p.id
LEFT JOIN products pr ON pr.id = pp.product_id AND pr.is_active
WHERE p.is_active
GROUP BY p.id, p.farm_name, p.export_volume_tons
ORDER BY p.export_volume_tons DESC;
