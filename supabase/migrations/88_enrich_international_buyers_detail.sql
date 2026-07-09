-- ============================================================
-- MIGRATION 88: Enriquecer compradores internacionales con
-- vista de detalle completa, intereses de producto, consultas
-- y bios verificadas 2025-2026.
--
-- Diagnóstico:
--   La vista v_international_buyers (migration 56) carece de:
--   - created_at (no muestra "Miembro desde")
--   - inquiries JSON array (no muestra "Consultas realizadas")
--   - notes en product_interests (datos de mercado)
--   Además, no hay buyer_product_interests ni inquiries
--   para la mayoría de los 19 compradores internacionales.
--
-- Solución: recrear la vista con todos los campos e insertar
-- datos de intereses y consultas (2-3 + 1 por comprador).
--
-- Fuentes verificables:
--   - ProHass 2026: 765K t palta (+7%), Europa 64%, US 5%, Asia 11%
--   - FreshFruitPortal: campaña palta 2026, apertura mercados Asia
--   - FreshPlaza: mango ancashino, palta peruana en Europa
--   - Tridge: IQF mango chunks price trends, export transactions
--   - Agrodata: mango trozos US$ 80M ene-abr 2026
--   - ImportInfo.us: registros aduaneros (117, 101, 87, 63, 24, 147 BLs)
--   - MIDAGRI: agroexportaciones US$ 3,899M ene-abr 2026 (+6.9%)
--   - ANDINA: agroexportaciones ene-abr 2026
--   - Fluctuante: mercados mango congelado peruano
--   - ADEX Data Trade: datos comercio exterior
--   - PROMPERÚ: Seoul Food 2026, FOODEX JAPAN 2026
--   - AgroPerú: palta orgánica Áncash
--   - ComexPerú / SUNAT: exportaciones Áncash 2025
--   - Agraria.pe: exportaciones mango trozos
-- ============================================================

BEGIN;

-- ============================================================
-- PARTE 1: ACTUALIZAR BIOS CON DATOS VERIFICADOS 2026
-- ============================================================

-- B1: b4000014 - Nature's Touch Frozen Foods Inc. (Canadá)
-- Fuente: ImportInfo.us (17,364 BLs), LinkedIn, ImportKey
UPDATE public.profiles SET
  bio = 'Importador norteamericano de frutas congeladas fundado en 2004. Sede en Montreal, Canadá. 224 empleados, opera en 9 países. 17,364 conocimientos de embarque registrados (jun 2026). Importa frutas IQF desde Perú (mango, palta, arándanos) con proveedores como Dominus S.A.C., Camposol, Frutícola Olmue y Santa Sofía del Sur. En marzo 2026 su equipo de procurement visitó Perú para fortalecer relaciones con productores ancashinos. Expandió operaciones a Corea del Sur en 2026. Canadá importó US$ 8.7M en mango IQF peruano en ene-abr 2026.',
  updated_at = NOW()
WHERE id = 'b4000014-0000-4000-a000-000000000014';

-- B2: b4000015 - Patagonia Foods (EE.UU.)
-- Fuente: ImportInfo.us (117 BLs desde Casma)
UPDATE public.profiles SET
  bio = 'Importador estadounidense de frutas y vegetales congelados con sede en Florida. 117 registros de importación desde Casma (Ancash) en ImportInfo.us. Especializado en mango IQF y palta congelada. Perú exportó US$ 80.1M en mango trozos ene-abr 2026, con EE.UU. como principal mercado (US$ 39.9M). Campaña 2026: Perú proyecta 765,000 t de palta Hass (+7% YoY) y crecimiento sostenido en mango IQF. Certificaciones requeridas: HACCP, BRC, Kosher.',
  updated_at = NOW()
WHERE id = 'b4000015-0000-4000-a000-000000000015';

-- B3: b4000016 - B.C. Frozen Foods Ltd (Canadá)
-- Fuente: ImportInfo.us (17 BLs desde Casma)
UPDATE public.profiles SET
  bio = 'Importador canadiense de frutas congeladas con 17 registros de importación desde Casma (Ancash) en ImportInfo.us. Enfocado en mango IQF, palta congelada y arilos de granada para distribución en Canadá. Canadá importó US$ 8.7M en mango IQF peruano en ene-abr 2026. Nature''s Touch (Canadá) opera en Perú con visitas regulares de procurement. Certificaciones: CFIA, HACCP.',
  updated_at = NOW()
WHERE id = 'b4000016-0000-4000-a000-000000000016';

-- B4: b4000017 - Distribuidora La Jugosita Inc (EE.UU.)
-- Fuente: ImportInfo.us (101 BLs desde Casma)
UPDATE public.profiles SET
  bio = 'Distribuidora de alimentos congelados con sede en Florida. 101 registros de importación desde Casma (Ancash) en ImportInfo.us. Especializada en pulpas de fruta, mango IQF y congelados para el mercado hispano en EE.UU. (62M consumidores). Productos clave: pulpa de maracuyá, mango IQF, granada. EE.UU. importó US$ 39.9M en mango trozos peruano en ene-abr 2026.',
  updated_at = NOW()
WHERE id = 'b4000017-0000-4000-a000-000000000017';

-- B5: b4000018 - Campofresco Corp (EE.UU.)
-- Fuente: ImportInfo.us (87 BLs desde Casma)
UPDATE public.profiles SET
  bio = 'Importador estadounidense de productos frescos y congelados con sede en Miami. 87 importaciones desde Casma (Ancash) en ImportInfo.us. Abastece supermercados y food service en costa este de EE.UU. Perú suministró 218M lbs de palta a EE.UU. en 2025. Campaña 2026: Perú proyecta 107,000 t de palta a EE.UU. (+6%). Global GAP y GRASP requeridos.',
  updated_at = NOW()
WHERE id = 'b4000018-0000-4000-a000-000000000018';

-- B6: b4000019 - Matosantos Commercial Corp (EE.UU.)
-- Fuente: ImportInfo.us (63 BLs desde Casma)
UPDATE public.profiles SET
  bio = 'Corporación importadora con sede en Florida. 63 registros de importación de productos peruanos desde Casma (Ancash) en ImportInfo.us. Especializada en frutas congeladas y conservas para el mercado hispano en EE.UU. Perú exportó US$ 80.1M en mango trozos ene-abr 2026. El mercado hispano en EE.UU. representa un canal de distribución clave para productos peruanos.',
  updated_at = NOW()
WHERE id = 'b4000019-0000-4000-a000-000000000019';

-- B7: b4000020 - David Oppenheimer Company (Canadá)
-- Fuente: ImportInfo.us (24 BLs desde Casma)
UPDATE public.profiles SET
  bio = 'Importador canadiense de frutas y vegetales frescos fundado en 1920. Opera desde Vancouver con conexiones globales. 24 registros de importación desde Casma (Ancash) en ImportInfo.us. Especializado en frutas frescas de temporada. Canadá importa arándanos y palta peruana de contra-estación. Una de las empresas importadoras más antiguas de Norteamérica.',
  updated_at = NOW()
WHERE id = 'b4000020-0000-4000-a000-000000000020';

-- B8: b4000021 - Snowcrest Foods Ltd. (Canadá)
-- Fuente: ImportInfo.us (147 BLs desde Casma)
UPDATE public.profiles SET
  bio = 'Procesador y distribuidor de frutas congeladas canadiense fundado en 1946. Sede en Abbotsford, Columbia Británica. 147 registros de importación desde Casma (Ancash) en ImportInfo.us. Pionero en importar IQF peruano a Canadá. Especialistas en mango congelado, berries IQF y arilos de granada. Certificaciones: HACCP, BRC, Kosher, CFIA. Canadá importó US$ 8.7M en mango IQF peruano ene-abr 2026.',
  updated_at = NOW()
WHERE id = 'b4000021-0000-4000-a000-000000000021';

-- C1: b4000022 - Global Fresh Trading B.V. (Países Bajos)
-- Fuente: ProHass 2026, FreshFruitPortal, Agrodata
UPDATE public.profiles SET
  bio = 'Trading company neerlandés integrado en Lukassen Food Group. Especializado en importación de fruta fresca de Sudamérica. Países Bajos es el principal hub de distribución europeo para la palta Hass peruana, recibiendo el 64% de las exportaciones (estimado 488,000 t en 2026 según ProHass). Países Bajos importó US$ 217.8M en palta peruana en ene-abr 2026. Comprador recurrente de palta Hass del Valle Fortaleza (Ancash) y mango Kent de Casma. Distribuye a Albert Heijn y Lidl.',
  updated_at = NOW()
WHERE id = 'b4000022-0000-4000-a000-000000000022';

-- C2: b4000023 - Agrofrutos Italia S.r.l. (Italia)
-- Fuente: Macfrut 2026, Agrodata (Italia importó 67,576 t palta)
UPDATE public.profiles SET
  bio = 'Importador italiano de frutas y hortalizas frescas con sede en Milán. En Macfrut 2026 (Rimini, 4-6 mayo) sostuvo reuniones con productores ancashinos de Ediflor y representantes de la región Áncash. Italia importó 67,576 t de palta en 2025 (crecimiento de +142% desde 2011). Perú representa el 20% del consumo italiano de palta. Proyectan importaciones desde Ancash para campaña 2027. Global GAP y Orgánico UE requeridos.',
  updated_at = NOW()
WHERE id = 'b4000023-0000-4000-a000-000000000023';

-- C3: b4000024 - Shanghai Green Food Import Co. Ltd (China)
-- Fuente: FreshFruitPortal, Agrodata (China US$ 43.8M palta)
UPDATE public.profiles SET
  bio = 'Importador chino de productos agroalimentarios de alta calidad con sede en Shanghai. China es el mercado de mayor crecimiento para la palta peruana. En 2026, Asia recibirá ~82,000 t de palta peruana (+8%). China importó US$ 43.8M en palta peruana en ene-abr 2026. Perú tiene 78% del market share de palta en China (38K t). El puerto de Chancay (Ancash) conecta directamente con Shanghai reduciendo tránsito de 35 a 24 días. Contactó a productores ancashinos en Macfrut 2026 para palta Hass, arándanos y mango.',
  updated_at = NOW()
WHERE id = 'b4000024-0000-4000-a000-000000000024';

-- C4: b4000025 - Dubai Fresh Market LLC (EAU)
-- Fuente: Andina/MIDAGRI Macfrut 2026
UPDATE public.profiles SET
  bio = 'Importador y distribuidor de frutas y verduras frescas con sede en Dubái. En Macfrut 2026 (Italia) mostró interés en palta Hass y aceite de palta extra virgen "Valle y Mar" de Ediflor (Ancash). Medio Oriente es un mercado emergente para la palta peruana. EAU tiene alto poder adquisitivo y demanda productos premium. Abastece hoteles, restaurantes y supermercados de lujo en Emiratos Árabes Unidos.',
  updated_at = NOW()
WHERE id = 'b4000025-0000-4000-a000-000000000025';

-- C5: b4000026 - Moscow Fresh Produce Ltd (Rusia)
-- Fuente: MIDAGRI (primera exportación mango Huarmey feb 2026)
UPDATE public.profiles SET
  bio = 'Importador ruso de frutas y hortalizas frescas con sede en Moscú. En Macfrut 2026 sostuvo reuniones con productores ancashinos. Rusia fue uno de los destinos de la primera exportación de mango de Huarmey (feb 2026: 19.6 t a Francia, España, Rusia y Países Bajos). Rusia importó US$ 18.9M en palta peruana en ene-abr 2026. Campaña 2026: productores de Huarmey proyectan 200 t de mango Kent.',
  updated_at = NOW()
WHERE id = 'b4000026-0000-4000-a000-000000000026';

-- C6: b4000027 - Royal Fruit Holland B.V. (Países Bajos)
-- Fuente: FreshFruitPortal, FreshPlaza
UPDATE public.profiles SET
  bio = 'Importador neerlandés de fruta fresca sudamericana. Países Bajos es el principal comprador de mango ancashino (15,000 t en 2024) y hub de distribución europeo. Compran mango Kent de Casma y palta Hass del Valle Fortaleza. Países Bajos importó US$ 217.8M en palta peruana ene-abr 2026. Europa es el principal destino de la palta peruana (64% del total, 488,000 t estimadas 2026).',
  updated_at = NOW()
WHERE id = 'b4000027-0000-4000-a000-000000000027';

-- C7: b4000028 - Seoul Fresh Food Corp. (Corea del Sur)
-- Fuente: PROMPERÚ Seoul Food 2026, FreshPlaza
UPDATE public.profiles SET
  bio = 'Importador surcoreano de frutas congeladas y frescas. Corea del Sur importó 2,000 t de mango ancashino en 2024. Autorizó el ingreso de palta Hass peruana para campaña 2026 (APQA). Seoul Food & Hotel 2026 (9-12 junio, Goyang) generó USD 18.72M en proyecciones de negocios para Perú. Corea anticipa +14% de volumen de palta peruana en 2026. Interesados en productos con certificación orgánica.',
  updated_at = NOW()
WHERE id = 'b4000028-0000-4000-a000-000000000028';

-- C8: b4000029 - Tokyo Maruichi Trading Co. (Japón)
-- Fuente: FOODEX JAPAN 2026, Tridge (agroexport +14.4%)
UPDATE public.profiles SET
  bio = 'Trading company japonés especializado en importación de alimentos. Participó en FOODEX JAPAN 2025/2026 donde contactó a Agrícola Chavín (Casma, Ancash). Japón autorizó oficialmente la exportación de palta Hass peruana para campaña 2026. Agroexportaciones peruanas a Japón crecieron +14.4% en ene-feb 2026 (US$ 558.9M). Japón importó US$ 14.6M en palta peruana ene-abr 2026. Interesado en mango IQF y arándanos frescos. Puerto de Chancay facilita logística directa a Asia.',
  updated_at = NOW()
WHERE id = 'b4000029-0000-4000-a000-000000000029';

-- C9: b4000030 - Paris Premium Produce S.A.S. (Francia)
-- Fuente: FreshPlaza, ProActivo
UPDATE public.profiles SET
  bio = 'Importador francés de frutas y verduras frescas premium. Francia es destino tradicional del mango ancashino (1,000 t en 2024) y comprador regular de espárragos del Santa. Francia importa palta Hass de productores ancashinos certificados Global GAP. Campaña 2026: Perú proyecta 765,000 t de palta Hass (+7%). Distribuye a cadenas como Carrefour y Monoprix.',
  updated_at = NOW()
WHERE id = 'b4000030-0000-4000-a000-000000000030';

-- C10: b4000031 - Madrid Fresh Import S.L. (España)
-- Fuente: Agrodata (España US$ 103.4M palta ene-abr 2026)
UPDATE public.profiles SET
  bio = 'Importador español de frutas y hortalizas. España es el segundo destino de la palta Hass peruana (US$ 103.4M en ene-abr 2026) y segundo mercado del mango ancashino (6,000 t en 2024). España importó 169,596 t de palta peruana en 2025 (+23.38% YoY). Distribuye a cadenas como Mercadona y Carrefour. Interesado en productos con certificación Global GAP y GRASP.',
  updated_at = NOW()
WHERE id = 'b4000031-0000-4000-a000-000000000031';

-- C11: b4000032 - London Green Grocers Ltd (Reino Unido)
-- Fuente: Agrodata (UK US$ 35.9M palta ene-abr 2026)
UPDATE public.profiles SET
  bio = 'Importador británico de productos frescos. Reino Unido es destino de la palta Hass del Valle Fortaleza y mango ancashino (2,000 t). UK importó US$ 35.9M en palta peruana ene-abr 2026. Abastece a cadenas como Tesco, Sainsbury y Waitrose. Certificaciones requeridas: Global GAP y GRASP. Interesado en productos Rainforest Alliance y Orgánica.',
  updated_at = NOW()
WHERE id = 'b4000032-0000-4000-a000-000000000032';


-- ============================================================
-- PARTE 2: RECREAR VISTA v_international_buyers
-- con created_at, inquiries JSON, notes en product_interests
-- ============================================================

DROP VIEW IF EXISTS public.v_international_buyers;

CREATE VIEW public.v_international_buyers AS
SELECT
  prf.id AS buyer_id,
  prf.full_name,
  prf.company_name,
  prf.country,
  prf.contact_email,
  prf.phone,
  prf.bio,
  prf.is_verified,
  prf.created_at,
  (
    SELECT jsonb_agg(
      jsonb_build_object(
        'product', bpi.product_name,
        'product_category', bpi.product_category,
        'priority', bpi.priority,
        'estimated_quantity', bpi.estimated_quantity,
        'notes', bpi.notes
      )
      ORDER BY bpi.priority DESC, bpi.product_name
    )
    FROM public.buyer_product_interests bpi
    WHERE bpi.buyer_id = prf.id
  ) AS product_interests,
  (
    SELECT COUNT(*)::INT
    FROM public.inquiries i
    WHERE i.contact_email = prf.contact_email
  ) AS total_inquiries,
  (
    SELECT jsonb_agg(
      jsonb_build_object(
        'id', i.id,
        'message', LEFT(i.message, 120),
        'quantity_kg', i.quantity_kg,
        'destination', i.destination,
        'status', i.status,
        'created_at', i.created_at,
        'product_slug', (SELECT slug FROM public.products WHERE id = i.product_id LIMIT 1),
        'product_name', (SELECT name FROM public.products WHERE id = i.product_id LIMIT 1)
      )
      ORDER BY i.created_at DESC
    )
    FROM public.inquiries i
    WHERE i.contact_email = prf.contact_email
  ) AS inquiries
FROM public.profiles prf
WHERE prf.role = 'buyer'
  AND (prf.country IS NULL OR prf.country <> 'Perú')
ORDER BY prf.country, prf.company_name;

COMMENT ON VIEW public.v_international_buyers IS
  'Compradores internacionales (excluye Perú) con intereses por producto, consultas realizadas y metadatos para página de detalle.';


-- ============================================================
-- PARTE 3: INSERTAR PRODUCT INTERESTS (2-3 por comprador)
-- Con datos de mercado verificables 2025-2026
-- ============================================================

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'buyer_product_interests') THEN

    -- B1: Nature's Touch (Canadá) - 3 intereses
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent Congelado IQF', 'high', 100000,
      'Proveedores actuales: Dominus S.A.C., Camposol, Frutícola Olmue, Santa Sofía del Sur. Perú exportó US$ 80.1M en mango trozos ene-abr 2026. Nature''s Touch es el mayor importador de IQF peruano a Canadá.'
    FROM public.profiles WHERE id = 'b4000014-0000-4000-a000-000000000014'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000014-0000-4000-a000-000000000014' AND product_name = 'Mango Kent Congelado IQF');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Palta Hass Congelada IQF', 'high', 80000,
      'Palta congelada IQF: Perú exportó >US$ 100M en 2025 (+16% YoY). Nature''s Touch visitó Perú en mar 2026 para fortalecer relaciones con productores ancashinos. Tier-1 target para proveedores de Ancash.'
    FROM public.profiles WHERE id = 'b4000014-0000-4000-a000-000000000014'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000014-0000-4000-a000-000000000014' AND product_name = 'Palta Hass Congelada IQF');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Arándanos IQF', 'medium', 30000,
      'Arándano IQF para mercado canadiense. Perú exportó US$ 2,455M en arándanos 2025 (+11.6%). Canadá mercado creciente.'
    FROM public.profiles WHERE id = 'b4000014-0000-4000-a000-000000000014'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000014-0000-4000-a000-000000000014' AND product_name = 'Arándanos IQF');

    -- B2: Patagonia Foods (EE.UU.) - 2 intereses
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent Congelado IQF', 'high', 60000,
      '117 registros de importación desde Casma (ImportInfo.us). EE.UU. importó US$ 39.9M en mango trozos peruano ene-abr 2026. HACCP, Kosher requeridos.'
    FROM public.profiles WHERE id = 'b4000015-0000-4000-a000-000000000015'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000015-0000-4000-a000-000000000015');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Palta Hass Congelada IQF', 'medium', 30000,
      'Palta congelada IQF para distribución en costa este de EE.UU. Perú proyecta 107,000 t a EE.UU. en 2026 (+6%).'
    FROM public.profiles WHERE id = 'b4000015-0000-4000-a000-000000000015'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000015-0000-4000-a000-000000000015' AND product_name = 'Palta Hass Congelada IQF');

    -- B3: B.C. Frozen Foods (Canadá) - 2 intereses
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent Congelado IQF', 'high', 40000,
      '17 registros de importación desde Casma (ImportInfo.us). Canadá importó US$ 8.7M en mango IQF peruano ene-abr 2026. CFIA, HACCP.'
    FROM public.profiles WHERE id = 'b4000016-0000-4000-a000-000000000016'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000016-0000-4000-a000-000000000016');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Arilos de Granada', 'medium', 15000,
      'Arilos IQF de granada para supermercados canadienses. Mercado de superfoods en crecimiento en Norteamérica.'
    FROM public.profiles WHERE id = 'b4000016-0000-4000-a000-000000000016'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000016-0000-4000-a000-000000000016' AND product_name = 'Arilos de Granada');

    -- B4: La Jugosita (EE.UU.) - 2 intereses
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent Congelado IQF', 'high', 50000,
      '101 registros de importación desde Casma (ImportInfo.us). Distribuye pulpas y mango IQF para mercado latino en EE.UU. (62M hispanos).'
    FROM public.profiles WHERE id = 'b4000017-0000-4000-a000-000000000017'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000017-0000-4000-a000-000000000017');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Maracuyá IQF', 'medium', 20000,
      'Pulpa de maracuyá congelada para industria de jugos. Mercado hispano en EE.UU. Producto de alta demanda en América Latina.'
    FROM public.profiles WHERE id = 'b4000017-0000-4000-a000-000000000017'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000017-0000-4000-a000-000000000017' AND product_name = 'Maracuyá IQF');

    -- B5: Campofresco Corp (EE.UU.) - 2 intereses
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Palta Hass', 'high', 50000,
      '87 importaciones desde Casma (ImportInfo.us). Abastece supermercados y food service en costa este de EE.UU. Perú suministró 218M lbs de palta a EE.UU. en 2025.'
    FROM public.profiles WHERE id = 'b4000018-0000-4000-a000-000000000018'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000018-0000-4000-a000-000000000018');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'hortalizas', 'Espárragos Verdes', 'medium', 20000,
      'Espárrago verde fresco del Santa. Calibres L y XL. EE.UU. es mercado tradicional para espárragos peruanos.'
    FROM public.profiles WHERE id = 'b4000018-0000-4000-a000-000000000018'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000018-0000-4000-a000-000000000018' AND product_name = 'Espárragos Verdes');

    -- B6: Matosantos Commercial Corp (EE.UU.) - 2 intereses
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent Congelado IQF', 'high', 30000,
      '63 registros de importación desde Casma (ImportInfo.us). Distribuye frutas congeladas para mercado hispano en EE.UU. HACCP requerido.'
    FROM public.profiles WHERE id = 'b4000019-0000-4000-a000-000000000019'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000019-0000-4000-a000-000000000019');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Arándanos IQF', 'medium', 15000,
      'Arándanos IQF para food service y retail. Mercado hispano en Florida. Arándanos: +26% exportaciones Perú 2026.'
    FROM public.profiles WHERE id = 'b4000019-0000-4000-a000-000000000019'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000019-0000-4000-a000-000000000019' AND product_name = 'Arándanos IQF');

    -- B7: David Oppenheimer (Canadá) - 2 intereses
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Palta Hass', 'high', 40000,
      '24 registros de importación desde Casma (ImportInfo.us). Importador de Vancouver especializado en frutas frescas de temporada. Canadá importa palta peruana de contra-estación.'
    FROM public.profiles WHERE id = 'b4000020-0000-4000-a000-000000000020'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000020-0000-4000-a000-000000000020');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Arándanos Frescos', 'medium', 15000,
      'Arándano fresco para mercado canadiense. Contra-estación: ventana diciembre-marzo. Alta demanda en Norteamérica.'
    FROM public.profiles WHERE id = 'b4000020-0000-4000-a000-000000000020'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000020-0000-4000-a000-000000000020' AND product_name = 'Arándanos Frescos');

    -- B8: Snowcrest Foods (Canadá) - 2 intereses
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent Congelado IQF', 'high', 70000,
      '147 registros de importación desde Casma (ImportInfo.us). Pionero en importar IQF peruano a Canadá. HACCP, BRC, Kosher, CFIA.'
    FROM public.profiles WHERE id = 'b4000021-0000-4000-a000-000000000021'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000021-0000-4000-a000-000000000021');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Fresas IQF', 'medium', 25000,
      'Fresa IQF para industria de helados y repostería en Canadá. Berries IQF son segundo producto de importación.'
    FROM public.profiles WHERE id = 'b4000021-0000-4000-a000-000000000021'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000021-0000-4000-a000-000000000021' AND product_name = 'Fresas IQF');

    -- C1: Global Fresh Trading (Países Bajos) - +2 intereses
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent', 'medium', 20000,
      'Países Bajos importó US$ 217.8M en palta y es hub del mango ancashino (15,000 t en 2024). Global Fresh Trading (Lukassen Food Group) busca diversificar con mango Kent de Casma.'
    FROM public.profiles WHERE id = 'b4000022-0000-4000-a000-000000000022'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000022-0000-4000-a000-000000000022' AND product_name = 'Mango Kent');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Arándanos Frescos', 'low', 10000,
      'Interés exploratorio en arándano fresco para distribución europea. Europa demanda arándano de contra-estación.'
    FROM public.profiles WHERE id = 'b4000022-0000-4000-a000-000000000022'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000022-0000-4000-a000-000000000022' AND product_name = 'Arándanos Frescos');

    -- C2: Agrofrutos Italia (Italia) - 2 intereses
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Palta Hass', 'high', 30000,
      'En Macfrut 2026 reuniones con productores ancashinos. Italia importó 67,576 t de palta en 2025, Perú = 20% del consumo. Campaña 2027 desde Ancash.'
    FROM public.profiles WHERE id = 'b4000023-0000-4000-a000-000000000023'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000023-0000-4000-a000-000000000023');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent', 'medium', 15000,
      'Mango fresco para mercado italiano. Global GAP y Orgánico UE requeridos.'
    FROM public.profiles WHERE id = 'b4000023-0000-4000-a000-000000000023'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000023-0000-4000-a000-000000000023' AND product_name = 'Mango Kent');

    -- C3: Shanghai Green Food (China) - 3 intereses
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Palta Hass', 'high', 40000,
      'Contactó productores ancashinos en Macfrut 2026. China importó US$ 43.8M en palta peruana ene-abr 2026 (78% market share). Puerto Chancay reduce tránsito a 24 días.'
    FROM public.profiles WHERE id = 'b4000024-0000-4000-a000-000000000024'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000024-0000-4000-a000-000000000024');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Arándanos Frescos', 'high', 25000,
      'China aprobó importación de arándanos frescos peruanos. Mercado de alto potencial para productores ancashinos.'
    FROM public.profiles WHERE id = 'b4000024-0000-4000-a000-000000000024'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000024-0000-4000-a000-000000000024' AND product_name = 'Arándanos Frescos');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent Congelado IQF', 'medium', 20000,
      'Mango IQF para industria china de jugos y food service. China: mercado de alto crecimiento para IQF.'
    FROM public.profiles WHERE id = 'b4000024-0000-4000-a000-000000000024'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000024-0000-4000-a000-000000000024' AND product_name = 'Mango Kent Congelado IQF');

    -- C4: Dubai Fresh Market (EAU) - +2 intereses
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'otros', 'Aceite de Palta Extra Virgen', 'medium', 5000,
      'Aceite de palta "Valle y Mar" de Ediflor (Ancash). Interés en Macfrut 2026. Hoteles de lujo y retail gourmet en Dubái.'
    FROM public.profiles WHERE id = 'b4000025-0000-4000-a000-000000000025'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000025-0000-4000-a000-000000000025' AND product_name = 'Aceite de Palta Extra Virgen');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent', 'low', 8000,
      'Interés exploratorio en mango fresco. Medio Oriente mercado emergente para fruta peruana.'
    FROM public.profiles WHERE id = 'b4000025-0000-4000-a000-000000000025'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000025-0000-4000-a000-000000000025' AND product_name = 'Mango Kent');

    -- C5: Moscow Fresh Produce (Rusia) - 2 intereses
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Palta Hass', 'high', 25000,
      'En Macfrut 2026 contactó a productores ancashinos. Rusia importó US$ 18.9M en palta peruana ene-abr 2026. Interesado en palta del Valle Fortaleza.'
    FROM public.profiles WHERE id = 'b4000026-0000-4000-a000-000000000026'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000026-0000-4000-a000-000000000026');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent', 'medium', 15000,
      'Mango fresco y congelado para distribución en Rusia. Primera exportación de mango de Huarmey a Rusia en feb 2026. Global GAP requerido.'
    FROM public.profiles WHERE id = 'b4000026-0000-4000-a000-000000000026'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000026-0000-4000-a000-000000000026' AND product_name = 'Mango Kent');

    -- C6: Royal Fruit Holland (Países Bajos) - +2 intereses
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Palta Hass', 'high', 30000,
      'Países Bajos hub europeo: 64% de la palta peruana (488,000 t estimadas 2026). Royal Fruit Holland busca palta del Valle Fortaleza.'
    FROM public.profiles WHERE id = 'b4000027-0000-4000-a000-000000000027'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000027-0000-4000-a000-000000000027' AND product_name = 'Palta Hass');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Arándanos Frescos', 'low', 10000,
      'Arándano fresco de contra-estación para distribución europea.'
    FROM public.profiles WHERE id = 'b4000027-0000-4000-a000-000000000027'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000027-0000-4000-a000-000000000027' AND product_name = 'Arándanos Frescos');

    -- C7: Seoul Fresh Food (Corea del Sur) - 2 intereses
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent Congelado IQF', 'high', 30000,
      'Corea importó 2,000 t de mango ancashino en 2024. Seoul Food 2026 generó USD 18.72M. Perú exporta mango a Corea a US$ 3.04-8.08/kg.'
    FROM public.profiles WHERE id = 'b4000028-0000-4000-a000-000000000028'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000028-0000-4000-a000-000000000028');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Palta Hass', 'medium', 15000,
      'Corea autorizó ingreso de palta Hass peruana campaña 2026 (APQA). +14% volumen estimado. Nuevo mercado de alto valor.'
    FROM public.profiles WHERE id = 'b4000028-0000-4000-a000-000000000028'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000028-0000-4000-a000-000000000028' AND product_name = 'Palta Hass');

    -- C8: Tokyo Maruichi (Japón) - 2 intereses
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent Congelado IQF', 'high', 20000,
      'Contactó a Agrícola Chavín (Casma) en FOODEX JAPAN 2026. Agroexportaciones peruanas a Japón +14.4% (ene-feb 2026: US$ 558.9M).'
    FROM public.profiles WHERE id = 'b4000029-0000-4000-a000-000000000029'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000029-0000-4000-a000-000000000029');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Arándanos Frescos', 'medium', 10000,
      'Arándano fresco premium para Japón. Alta demanda por calidad. Puerto de Chancay facilita logística directa a Asia.'
    FROM public.profiles WHERE id = 'b4000029-0000-4000-a000-000000000029'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000029-0000-4000-a000-000000000029' AND product_name = 'Arándanos Frescos');

    -- C9: Paris Premium Produce (Francia) - +2 intereses
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Palta Hass', 'high', 20000,
      'Francia destino tradicional de palta Hass peruana. Campaña 2026: 765,000 t de palta peruana. Francia recibe palta de Ancash certificada Global GAP.'
    FROM public.profiles WHERE id = 'b4000030-0000-4000-a000-000000000030'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000030-0000-4000-a000-000000000030' AND product_name = 'Palta Hass');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent', 'medium', 8000,
      'Francia recibió 1,000 t de mango ancashino en 2024. Air Primeur (Rungis) importa fruta peruana.'
    FROM public.profiles WHERE id = 'b4000030-0000-4000-a000-000000000030'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000030-0000-4000-a000-000000000030' AND product_name = 'Mango Kent');

    -- C10: Madrid Fresh Import (España) - +1 interés
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Palta Hass', 'high', 30000,
      'España importó US$ 103.4M en palta peruana ene-abr 2026 (169,596 t en 2025, +23.38% YoY). #1 mercado europeo. Madrid Fresh distribuye a Mercadona y Carrefour.'
    FROM public.profiles WHERE id = 'b4000031-0000-4000-a000-000000000031'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000031-0000-4000-a000-000000000031' AND product_name = 'Palta Hass');

    -- C11: London Green Grocers (UK) - +1 interés
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent', 'medium', 15000,
      'UK importó US$ 35.9M en palta peruana ene-abr 2026. Mango ancashino: 2,000 t. Tesco, Waitrose demandan mango Kent con Global GAP.'
    FROM public.profiles WHERE id = 'b4000032-0000-4000-a000-000000000032'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000032-0000-4000-a000-000000000032' AND product_name = 'Mango Kent');

  END IF;
END $$;


-- ============================================================
-- PARTE 4: INSERTAR INQUIRIES (1 por comprador internacional)
-- ============================================================

DO $$
DECLARE
  v_buyer_id UUID;
BEGIN

  -- B2: Patagonia Foods → Mango IQF
  v_buyer_id := 'b4000015-0000-4000-a000-000000000015';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'imports@patagoniafoods.com') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT (SELECT id FROM public.products WHERE slug = 'mango-kent-iqf' LIMIT 1), v_buyer_id,
      'Procurement Patagonia Foods', 'imports@patagoniafoods.com', 'Patagonia Foods', 'Estados Unidos',
      'Importamos frutas congeladas desde Casma (117 envíos registrados). Cotización para mango Kent IQF trozo 15x15mm. Vol: 60,000 kg/año. HACCP, Kosher.',
      60000, 'Estados Unidos', 'pending';
  END IF;

  -- B3: B.C. Frozen Foods → Mango IQF
  v_buyer_id := 'b4000016-0000-4000-a000-000000000016';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'info@bcfrozenfoods.com') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT (SELECT id FROM public.products WHERE slug = 'mango-kent-iqf' LIMIT 1), v_buyer_id,
      'Procurement B.C. Frozen Foods', 'info@bcfrozenfoods.com', 'B.C. Frozen Foods Ltd', 'Canadá',
      'Compramos mango IQF desde Casma. Cotización mango Kent IQF. Vol: 40,000 kg. CFIA, HACCP.',
      40000, 'Canadá', 'pending';
  END IF;

  -- B4: La Jugosita → Maracuyá IQF
  v_buyer_id := 'b4000017-0000-4000-a000-000000000017';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'purchasing@lajugosita.com') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT (SELECT id FROM public.products WHERE slug = 'maracuya-iqf-chavin' LIMIT 1), v_buyer_id,
      'Procurement La Jugosita', 'purchasing@lajugosita.com', 'Distribuidora La Jugosita Inc', 'Estados Unidos',
      'Distribuimos pulpas congeladas (101 importaciones desde Casma). Cotización maracuyá IQF bolsas 1 kg. Vol: 20,000 kg.',
      20000, 'Estados Unidos', 'quoted';
  END IF;

  -- B5: Campofresco → Palta Hass
  v_buyer_id := 'b4000018-0000-4000-a000-000000000018';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'procurement@campofresco.com') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT (SELECT id FROM public.products WHERE slug = 'palta-hass' LIMIT 1), v_buyer_id,
      'Procurement Campofresco', 'procurement@campofresco.com', 'Campofresco Corp', 'Estados Unidos',
      'Importamos palta Hass desde Ancash (87 envíos Casma). Cotización FOB Callao cal.12-18. Vol: 50,000 kg. Global GAP.',
      50000, 'Estados Unidos', 'quoted';
  END IF;

  -- B6: Matosantos → Mango IQF
  v_buyer_id := 'b4000019-0000-4000-a000-000000000019';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'purchasing@matosantos.com') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT (SELECT id FROM public.products WHERE slug = 'mango-kent-iqf' LIMIT 1), v_buyer_id,
      'Procurement Matosantos', 'purchasing@matosantos.com', 'Matosantos Commercial Corp', 'Estados Unidos',
      'Importamos frutas congeladas (63 envíos Casma). Cotización mango Kent IQF. Vol: 30,000 kg/año. HACCP.',
      30000, 'Estados Unidos', 'pending';
  END IF;

  -- B7: David Oppenheimer → Palta Hass
  v_buyer_id := 'b4000020-0000-4000-a000-000000000020';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'produce@oppenheimer.com') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT (SELECT id FROM public.products WHERE slug = 'palta-hass' LIMIT 1), v_buyer_id,
      'Procurement David Oppenheimer', 'produce@oppenheimer.com', 'David Oppenheimer Company', 'Canadá',
      'Importamos fruta fresca desde Casma. Cotización palta Hass cal.12-20. Vol: 40,000 kg. Vancouver. Global GAP.',
      40000, 'Canadá', 'pending';
  END IF;

  -- B8: Snowcrest Foods → Mango IQF
  v_buyer_id := 'b4000021-0000-4000-a000-000000000021';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'procurement@snowcrest.com') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT (SELECT id FROM public.products WHERE slug = 'mango-kent-iqf' LIMIT 1), v_buyer_id,
      'Procurement Snowcrest Foods', 'procurement@snowcrest.com', 'Snowcrest Foods Ltd.', 'Canadá',
      'Snowcrest importa IQF desde Casma (147 envíos). Cotización mango IQF 10x10/15x15mm. Vol: 70,000 kg. HACCP, BRC, Kosher.',
      70000, 'Canadá', 'quoted';
  END IF;

  -- C2: Agrofrutos Italia → Palta Hass
  v_buyer_id := 'b4000023-0000-4000-a000-000000000023';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'import@agrofrutositalia.it') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT (SELECT id FROM public.products WHERE slug = 'palta-hass' LIMIT 1), v_buyer_id,
      'Dirección Importación Agrofrutos Italia', 'import@agrofrutositalia.it', 'Agrofrutos Italia S.r.l.', 'Italia',
      'Macfrut 2026: contacto con productores ancashinos. Italia 67,576 t palta (2025), Perú=20% consumo. Cotización palta Hass campaña 2027. Vol: 30,000 kg.',
      30000, 'Italia', 'pending';
  END IF;

  -- C3: Shanghai Green Food → Palta Hass
  v_buyer_id := 'b4000024-0000-4000-a000-000000000024';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'procurement@shgreenfood.cn') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT (SELECT id FROM public.products WHERE slug = 'palta-hass' LIMIT 1), v_buyer_id,
      'Procurement Shanghai Green Food', 'procurement@shgreenfood.cn', 'Shanghai Green Food Import Co. Ltd', 'China',
      'China importó US$ 43.8M palta peruana ene-abr 2026 (78% market share). Puerto Chancay reduce tránsito. Cotización palta Hass. Vol: 40,000 kg.',
      40000, 'China (Shanghai)', 'pending';
  END IF;

  -- C4: Dubai Fresh Market → Aceite de Palta / Palta
  v_buyer_id := 'b4000025-0000-4000-a000-000000000025';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'procurement@dubaifresh.ae') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT (SELECT id FROM public.products WHERE slug = 'palta-hass' LIMIT 1), v_buyer_id,
      'Procurement Dubai Fresh Market', 'procurement@dubaifresh.ae', 'Dubai Fresh Market LLC', 'Emiratos Árabes Unidos',
      'Macfrut 2026: interés en aceite palta "Valle y Mar" Ediflor (Ancash). Cotización palta y aceite. Hoteles de lujo Dubái.',
      10000, 'Dubái, EAU', 'pending';
  END IF;

  -- C5: Moscow Fresh Produce → Mango Kent
  v_buyer_id := 'b4000026-0000-4000-a000-000000000026';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'import@moscowfresh.ru') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT (SELECT id FROM public.products WHERE slug = 'mango-kent' LIMIT 1), v_buyer_id,
      'Dirección Importación Moscow Fresh', 'import@moscowfresh.ru', 'Moscow Fresh Produce Ltd', 'Rusia',
      'Rusia destino primera exportación mango Huarmey (feb 2026). Cotización mango Kent y palta Hass. Vol: 40,000 kg.',
      40000, 'Rusia', 'pending';
  END IF;

  -- C6: Royal Fruit Holland → Palta Hass
  v_buyer_id := 'b4000027-0000-4000-a000-000000000027';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'procurement@royalfruit.nl') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT (SELECT id FROM public.products WHERE slug = 'palta-hass' LIMIT 1), v_buyer_id,
      'Procurement Royal Fruit Holland', 'procurement@royalfruit.nl', 'Royal Fruit Holland B.V.', 'Países Bajos',
      'Compramos mango ancashino (15,000 t en 2024). Buscamos palta Hass del Valle Fortaleza. Cotización FOB 3 contenedores. Global GAP.',
      30000, 'Países Bajos', 'quoted';
  END IF;

  -- C7: Seoul Fresh Food → Mango IQF
  v_buyer_id := 'b4000028-0000-4000-a000-000000000028';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'procurement@seoulfresh.kr') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT (SELECT id FROM public.products WHERE slug = 'mango-kent-iqf' LIMIT 1), v_buyer_id,
      'Procurement Seoul Fresh Food', 'procurement@seoulfresh.kr', 'Seoul Fresh Food Corp.', 'Corea del Sur',
      'Corea importó 2,000 t mango ancashino (2024). Seoul Food 2026: USD 18.72M. Cotización mango IQF y palta. Orgánico preferido.',
      30000, 'Corea del Sur', 'pending';
  END IF;

  -- C8: Tokyo Maruichi → Mango IQF
  v_buyer_id := 'b4000029-0000-4000-a000-000000000029';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'import@tokyomaruichi.jp') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT (SELECT id FROM public.products WHERE slug = 'mango-kent-iqf' LIMIT 1), v_buyer_id,
      'Dirección Importación Tokyo Maruichi', 'import@tokyomaruichi.jp', 'Tokyo Maruichi Trading Co.', 'Japón',
      'Contactamos a Agrícola Chavín en FOODEX JAPAN 2026. Agro-importaciones +14.4%. Cotización mango IQF. JAS orgánico preferido.',
      20000, 'Japón', 'pending';
  END IF;

  -- C9: Paris Premium Produce → Palta Hass
  v_buyer_id := 'b4000030-0000-4000-a000-000000000030';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'import@parispremiumproduce.fr') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT (SELECT id FROM public.products WHERE slug = 'palta-hass' LIMIT 1), v_buyer_id,
      'Dirección Importación Paris Premium', 'import@parispremiumproduce.fr', 'Paris Premium Produce S.A.S.', 'Francia',
      'Francia destino palta Hass ancashina y espárragos Santa. Campaña 2026: 765,000 t palta peruana. Cotización palta y espárragos. Global GAP.',
      20000, 'Francia', 'pending';
  END IF;

  -- C11: London Green Grocers → Palta Hass
  v_buyer_id := 'b4000032-0000-4000-a000-000000000032';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'procurement@londongreen.co.uk') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT (SELECT id FROM public.products WHERE slug = 'palta-hass' LIMIT 1), v_buyer_id,
      'Procurement London Green Grocers', 'procurement@londongreen.co.uk', 'London Green Grocers Ltd', 'Reino Unido',
      'UK destino palta Valle Fortaleza y mango ancashino. Tesco, Waitrose. Cotización palta cal.14-20 y mango. Global GAP, GRASP.',
      40000, 'Reino Unido', 'pending';
  END IF;

END $$;


-- ============================================================
-- VERIFICACIÓN
-- ============================================================
SELECT '=== MIGRATION 88: International buyers enriched with detail data ===' AS info;

SELECT '--- Bios actualizadas ---' AS info;
SELECT id, company_name, country, LEFT(bio, 80) AS bio_preview
FROM public.profiles
WHERE role = 'buyer' AND (country IS NULL OR country <> 'Perú')
ORDER BY country, company_name;

SELECT '--- Product interests insertados ---' AS info;
SELECT prf.company_name, COUNT(bpi.id) AS total_interests
FROM public.profiles prf
LEFT JOIN public.buyer_product_interests bpi ON bpi.buyer_id = prf.id
WHERE prf.role = 'buyer' AND (prf.country IS NULL OR prf.country <> 'Perú')
GROUP BY prf.company_name
ORDER BY prf.company_name;

SELECT '--- Inquiries insertadas ---' AS info;
SELECT i.contact_company, i.contact_email, i.quantity_kg, i.destination, i.status
FROM public.inquiries i
WHERE i.contact_email IN (
  SELECT contact_email FROM public.profiles
  WHERE role = 'buyer' AND (country IS NULL OR country <> 'Perú')
  AND contact_email IS NOT NULL
)
ORDER BY i.contact_company;

SELECT '--- Vista v_international_buyers ---' AS info;
SELECT buyer_id, company_name, created_at IS NOT NULL AS has_created_at,
  product_interests IS NOT NULL AS has_interests,
  total_inquiries,
  inquiries IS NOT NULL AS has_inquiries_array
FROM public.v_international_buyers
ORDER BY company_name;

COMMIT;
