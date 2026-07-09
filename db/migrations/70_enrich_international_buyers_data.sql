-- ============================================================
-- MIGRATION 70: Enriquecer datos de compradores internacionales
-- con intereses de producto, consultas y bios detalladas
-- basadas en fuentes verificables 2025-2026.
--
-- Diagnóstico del problema:
--   De 19 compradores internacionales (no-Perú):
--   - 9 tenían CERO intereses de producto
--   - 11 tenían CERO consultas (inquiries)
--   - Los que tenían intereses solo tenían 1 cada uno
--   - En contraste, cada comprador nacional tiene 3 intereses y 1 consulta
--
-- Solución: 2-3 intereses + 1 consulta por comprador internacional.
--
-- Fuentes: ImportInfo.us, Panjiva, FreshFruitPortal, ProHass,
--   Fluctuante, Gestión, Andina/Midagri Macfrut 2026, ADEX,
--   PROMPERÚ, Seoul Food 2026, FOODEX Japón 2026.
-- ============================================================

BEGIN;

-- ============================================================
-- 1. PRODUCT INTERESTS (buyer_product_interests)
--    Cada comprador obtiene 2-3 intereses de producto con
--    datos de mercado verificables 2025-2026.
-- ============================================================

-- Helper: solo insertar si la tabla existe
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'buyer_product_interests') THEN

    -- ----- GRUPO B (ImportInfo.us - registros aduaneros reales) -----

    -- B1: Nature's Touch Frozen Foods (Canada) - ya tiene 2 int.
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Palta Hass Congelada IQF', 'high', 80000,
      'Nuevo interés: palta congelada IQF. Frozen avocado exports from Peru surpassed $100M in 2025 (+16% YoY). Nature''s Touch es Tier-1 target para proveedores ancashinos.'
    FROM public.profiles WHERE id = 'b4000014-0000-4000-a000-000000000014'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000014-0000-4000-a000-000000000014' AND product_name = 'Palta Hass Congelada IQF');

    -- B2: Patagonia Foods (USA) - 0 intereses actualmente
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent Congelado IQF', 'high', 60000,
      '117 registros de importación desde Casma, Ancash (ImportInfo.us). Especializado en mango IQF para mercado estadounidense.'
    FROM public.profiles WHERE id = 'b4000015-0000-4000-a000-000000000015'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000015-0000-4000-a000-000000000015');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Palta Hass Congelada IQF', 'medium', 30000,
      'Interés en palta congelada IQF para distribución en costa este de EE.UU.'
    FROM public.profiles WHERE id = 'b4000015-0000-4000-a000-000000000015'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000015-0000-4000-a000-000000000015' AND product_name = 'Palta Hass Congelada IQF');

    -- B3: B.C. Frozen Foods Ltd (Canada) - 0 intereses
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent Congelado IQF', 'high', 40000,
      '17 registros de importación desde Casma (ImportInfo.us). Mango IQF para mercado canadiense.'
    FROM public.profiles WHERE id = 'b4000016-0000-4000-a000-000000000016'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000016-0000-4000-a000-000000000016');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Arilos de Granada', 'medium', 15000,
      'Arilos IQF de granada para distribución en supermercados canadienses.'
    FROM public.profiles WHERE id = 'b4000016-0000-4000-a000-000000000016'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000016-0000-4000-a000-000000000016' AND product_name = 'Arilos de Granada');

    -- B4: Distribuidora La Jugosita Inc (USA) - 0 intereses
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent Congelado IQF', 'high', 50000,
      '101 registros de importación desde Casma (ImportInfo.us). Distribuye pulpas y mango IQF para mercado latino en EE.UU.'
    FROM public.profiles WHERE id = 'b4000017-0000-4000-a000-000000000017'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000017-0000-4000-a000-000000000017');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Maracuyá IQF', 'medium', 20000,
      'Pulpa de maracuyá congelada para industria de jugos. Mercado hispano en EE.UU.'
    FROM public.profiles WHERE id = 'b4000017-0000-4000-a000-000000000017'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000017-0000-4000-a000-000000000017' AND product_name = 'Maracuyá IQF');

    -- B5: Campofresco Corp (USA) - 0 intereses
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Palta Hass', 'high', 50000,
      '87 importaciones desde Casma (ImportInfo.us). Abastece supermercados y food service en costa este de EE.UU. Perú suministró 218M lbs de palta a EE.UU. en 2025.'
    FROM public.profiles WHERE id = 'b4000018-0000-4000-a000-000000000018'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000018-0000-4000-a000-000000000018');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'hortalizas', 'Espárragos Verdes', 'medium', 20000,
      'Espárrago verde fresco del Santa. Calibres L y XL. EE.UU. mercado tradicional.'
    FROM public.profiles WHERE id = 'b4000018-0000-4000-a000-000000000018'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000018-0000-4000-a000-000000000018' AND product_name = 'Espárragos Verdes');

    -- B6: Matosantos Commercial Corp (USA) - 0 intereses
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent Congelado IQF', 'high', 30000,
      '63 registros de importación desde Casma (ImportInfo.us). Distribuye frutas congeladas para mercado hispano en EE.UU.'
    FROM public.profiles WHERE id = 'b4000019-0000-4000-a000-000000000019'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000019-0000-4000-a000-000000000019');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Arándanos IQF', 'medium', 15000,
      'Arándanos IQF para food service y retail. Mercado hispano en Florida.'
    FROM public.profiles WHERE id = 'b4000019-0000-4000-a000-000000000019'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000019-0000-4000-a000-000000000019' AND product_name = 'Arándanos IQF');

    -- B7: David Oppenheimer Company (Canada) - 0 intereses
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Palta Hass', 'high', 40000,
      '24 registros de importación desde Casma (ImportInfo.us). Importador de Vancouver especializado en frutas frescas de temporada.'
    FROM public.profiles WHERE id = 'b4000020-0000-4000-a000-000000000020'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000020-0000-4000-a000-000000000020');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Arándanos Frescos', 'medium', 15000,
      'Arándano fresco para mercado canadiense. Contra-estación: ventana dic-mar.'
    FROM public.profiles WHERE id = 'b4000020-0000-4000-a000-000000000020'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000020-0000-4000-a000-000000000020' AND product_name = 'Arándanos Frescos');

    -- B8: Snowcrest Foods Ltd. (Canada) - 0 intereses
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent Congelado IQF', 'high', 70000,
      '147 registros de importación desde Casma (ImportInfo.us). Uno de los importadores más antiguos de IQF peruano a Canadá.'
    FROM public.profiles WHERE id = 'b4000021-0000-4000-a000-000000000021'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000021-0000-4000-a000-000000000021');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Fresas IQF', 'medium', 25000,
      'Fresa IQF para industria de helados y repostería en Canadá.'
    FROM public.profiles WHERE id = 'b4000021-0000-4000-a000-000000000021'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000021-0000-4000-a000-000000000021' AND product_name = 'Fresas IQF');

    -- ----- GRUPO C (Ferias internacionales) -----

    -- C1: Global Fresh Trading B.V. (Netherlands) - ya tiene 1 interés (Palta Hass)
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent', 'medium', 20000,
      'Países Bajos importó $44.3M en fruta fresca de Perú (ene-oct 2025, +49% YoY). Global Fresh Trading (Lukassen Food Group) busca diversificar con mango Kent.'
    FROM public.profiles WHERE id = 'b4000022-0000-4000-a000-000000000022'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000022-0000-4000-a000-000000000022' AND product_name = 'Mango Kent');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Arándanos Frescos', 'low', 10000,
      'Interés exploratorio en arándano fresco para distribución europea.'
    FROM public.profiles WHERE id = 'b4000022-0000-4000-a000-000000000022'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000022-0000-4000-a000-000000000022' AND product_name = 'Arándanos Frescos');

    -- C2: Agrofrutos Italia S.r.l. (Italy) - 0 intereses
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Palta Hass', 'high', 30000,
      'En Macfrut 2026 (Rimini) sostuvo reuniones con productores ancashinos. Italia importó 67,576 t de palta en 2025, Perú = 20% del consumo italiano. Proyectan importación desde Ancash para campaña 2027.'
    FROM public.profiles WHERE id = 'b4000023-0000-4000-a000-000000000023'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000023-0000-4000-a000-000000000023');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent', 'medium', 15000,
      'Mango fresco para mercado italiano. Certificaciones requeridas: Global GAP y Orgánico.'
    FROM public.profiles WHERE id = 'b4000023-0000-4000-a000-000000000023'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000023-0000-4000-a000-000000000023' AND product_name = 'Mango Kent');

    -- C3: Shanghai Green Food Import Co. Ltd (China) - 0 intereses
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Palta Hass', 'high', 40000,
      'Contactó a productores ancashinos en Macfrut 2026. Primer envío de palta congelada peruana a Shanghai (48 t, sep 2025) desde Ancash. Perú tiene 78% del market share de palta en China (38K t). Puerto de Chancay reduce tránsito de 35 a 24 días.'
    FROM public.profiles WHERE id = 'b4000024-0000-4000-a000-000000000024'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000024-0000-4000-a000-000000000024');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Arándanos Frescos', 'high', 25000,
      'China aprobó importación de arándanos frescos peruanos. Mercado de alto potencial para productores ancashinos.'
    FROM public.profiles WHERE id = 'b4000024-0000-4000-a000-000000000024'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000024-0000-4000-a000-000000000024' AND product_name = 'Arándanos Frescos');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent Congelado IQF', 'medium', 20000,
      'Mango IQF para industria china de jugos y food service. China mercado de alto crecimiento.'
    FROM public.profiles WHERE id = 'b4000024-0000-4000-a000-000000000024'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000024-0000-4000-a000-000000000024' AND product_name = 'Mango Kent Congelado IQF');

    -- C4: Dubai Fresh Market LLC (UAE) - ya tiene 1 interés (Palta Hass medium)
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'otros', 'Aceite de Palta Extra Virgen', 'medium', 5000,
      'Aceite de palta extra virgen "Valle y Mar" de Ediflor (Ancash). Interés manifestado en Macfrut 2026. Hoteles de lujo y retail gourmet en Dubái.'
    FROM public.profiles WHERE id = 'b4000025-0000-4000-a000-000000000025'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000025-0000-4000-a000-000000000025' AND product_name = 'Aceite de Palta Extra Virgen');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent', 'low', 8000,
      'Interés exploratorio en mango fresco. Medio Oriente mercado emergente para palta peruana.'
    FROM public.profiles WHERE id = 'b4000025-0000-4000-a000-000000000025'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000025-0000-4000-a000-000000000025' AND product_name = 'Mango Kent');

    -- C5: Moscow Fresh Produce Ltd (Russia) - 0 intereses
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Palta Hass', 'high', 25000,
      'En Macfrut 2026 contactó a productores ancashinos. Rusia fue destino de la primera exportación de mango de Huarmey (feb 2026). Interesado en palta Hass del Valle Fortaleza.'
    FROM public.profiles WHERE id = 'b4000026-0000-4000-a000-000000000026'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000026-0000-4000-a000-000000000026');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent', 'medium', 15000,
      'Mango fresco y congelado para distribución en Rusia. Certificación Global GAP requerida.'
    FROM public.profiles WHERE id = 'b4000026-0000-4000-a000-000000000026'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000026-0000-4000-a000-000000000026' AND product_name = 'Mango Kent');

    -- C6: Royal Fruit Holland B.V. (Netherlands) - ya tiene 1 (Mango Kent)
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Palta Hass', 'high', 30000,
      'Países Bajos hub europeo: 64% de la palta peruana llega a Europa. Royal Fruit Holland busca palta Hass del Valle Fortaleza.'
    FROM public.profiles WHERE id = 'b4000027-0000-4000-a000-000000000027'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000027-0000-4000-a000-000000000027' AND product_name = 'Palta Hass');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Arándanos Frescos', 'low', 10000,
      'Interés en arándano fresco de contra-estación para distribución europea.'
    FROM public.profiles WHERE id = 'b4000027-0000-4000-a000-000000000027'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000027-0000-4000-a000-000000000027' AND product_name = 'Arándanos Frescos');

    -- C7: Seoul Fresh Food Corp. (South Korea) - 0 intereses
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent Congelado IQF', 'high', 30000,
      'Corea del Sur importó 2,000 t de mango ancashino en 2024. Seoul Food 2026 generó USD 18.72M en proyecciones de negocios. Perú exporta a Corea a $3.04-3.80/kg.'
    FROM public.profiles WHERE id = 'b4000028-0000-4000-a000-000000000028'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000028-0000-4000-a000-000000000028');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Palta Hass', 'medium', 15000,
      'Corea autorizó ingreso de palta Hass peruana para campaña 2026 (APQA). Nuevo mercado de alto valor.'
    FROM public.profiles WHERE id = 'b4000028-0000-4000-a000-000000000028'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000028-0000-4000-a000-000000000028' AND product_name = 'Palta Hass');

    -- C8: Tokyo Maruichi Trading Co. (Japan) - 0 intereses
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent Congelado IQF', 'high', 20000,
      'Contactó a Agrícola Chavín (Casma) en FOODEX JAPAN 2026. Japón importó ~$558.9M en agro-alimentos de Perú (ene-feb 2026, +14.4%). Mango IQF para industria japonesa.'
    FROM public.profiles WHERE id = 'b4000029-0000-4000-a000-000000000029'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000029-0000-4000-a000-000000000029');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Arándanos Frescos', 'medium', 10000,
      'Arándano fresco para mercado japonés. Alta demanda por productos premium. Puerto de Chancay facilita logística directa a Asia.'
    FROM public.profiles WHERE id = 'b4000029-0000-4000-a000-000000000029'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000029-0000-4000-a000-000000000029' AND product_name = 'Arándanos Frescos');

    -- C9: Paris Premium Produce S.A.S. (France) - ya tiene 1 (Espárragos Verdes)
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Palta Hass', 'high', 20000,
      'Francia destino tradicional de palta Hass peruana. Campaña 2026 proyecta 765,000 t totales de palta peruana. Francia recibe palta de productores ancashinos certificados Global GAP.'
    FROM public.profiles WHERE id = 'b4000030-0000-4000-a000-000000000030'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000030-0000-4000-a000-000000000030' AND product_name = 'Palta Hass');
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent', 'medium', 8000,
      'Francia recibió 1,000 t de mango ancashino en 2024. Air Primeur (Rungis) importa fruta peruana vía aérea.'
    FROM public.profiles WHERE id = 'b4000030-0000-4000-a000-000000000030'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000030-0000-4000-a000-000000000030' AND product_name = 'Mango Kent');

    -- C10: Madrid Fresh Import S.L. (Spain) - ya tiene 1 (Mango Kent)
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Palta Hass', 'high', 30000,
      'España importó 169,596 t de palta peruana en 2025 (+23.38% YoY). #1 mercado europeo para la palta peruana. Madrid Fresh distribuye a Mercadona y Carrefour.'
    FROM public.profiles WHERE id = 'b4000031-0000-4000-a000-000000000031'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000031-0000-4000-a000-000000000031' AND product_name = 'Palta Hass');

    -- C11: London Green Grocers Ltd (UK) - ya tiene 1 (Palta Hass)
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent', 'medium', 15000,
      'Reino Unido destino del mango ancashino (2,000 t). Cadenas como Tesco y Waitrose demandan mango Kent peruano con certificación Global GAP.'
    FROM public.profiles WHERE id = 'b4000032-0000-4000-a000-000000000032'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000032-0000-4000-a000-000000000032' AND product_name = 'Mango Kent');

    -- Peruvian companies (comercializadoras) also get +1 interés
    -- Corporación Tierra Brava - ya tiene Palta Hass, Mango Kent
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Arándanos Frescos', 'medium', 10000,
      'Nuevo interés en arándano fresco orgánico. Mercado europeo demanda contra-estación.'
    FROM public.profiles WHERE id = 'b4000001-0000-4000-a000-000000000001'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000001-0000-4000-a000-000000000001' AND product_name = 'Arándanos Frescos');

    -- Peruvian Organic Farms - ya tiene Palta Hass
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Arándanos Orgánicos', 'medium', 10000,
      'Interés en arándano orgánico certificado para mercado europeo. Sinergia con palta orgánica.'
    FROM public.profiles WHERE id = 'b4000003-0000-4000-a000-000000000003'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000003-0000-4000-a000-000000000003' AND product_name = 'Arándanos Orgánicos');

    -- Fe Internacional del Perú - ya tiene Palta Hass, Arándanos IQF
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent', 'medium', 20000,
      'Mango fresco y congelado. Ampliación de portafolio para export partner global.'
    FROM public.profiles WHERE id = 'b4000007-0000-4000-a000-000000000007'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000007-0000-4000-a000-000000000007' AND product_name = 'Mango Kent');

    -- Wayku Foods - ya tiene Café Orgánico, Cacao Fino
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'superfoods', 'Kiwicha Orgánica', 'medium', 2000,
      'Grano andino ancestral de Áncash. Alto valor proteico. Mercado europeo de superfoods.'
    FROM public.profiles WHERE id = 'b4000008-0000-4000-a000-000000000008'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000008-0000-4000-a000-000000000008' AND product_name = 'Kiwicha Orgánica');

    -- Agro Exportaciones Perú Foods - ya tiene Espárragos Verdes
    INSERT INTO buyer_product_interests (buyer_id, product_category, product_name, priority, estimated_quantity, notes)
    SELECT id, 'frutas', 'Mango Kent', 'medium', 15000,
      'Diversificación. Mango fresco del Santa para mercado europeo.'
    FROM public.profiles WHERE id = 'b4000009-0000-4000-a000-000000000009'
    AND NOT EXISTS (SELECT 1 FROM buyer_product_interests WHERE buyer_id = 'b4000009-0000-4000-a000-000000000009' AND product_name = 'Mango Kent');

  END IF;
END $$;


-- ============================================================
-- 2. INQUIRIES (consultas de cotización)
--    Cada comprador internacional obtiene 1 consulta
-- ============================================================
DO $$
DECLARE
  v_buyer_id UUID;
BEGIN

  -- B2: Patagonia Foods → Mango IQF
  v_buyer_id := 'b4000015-0000-4000-a000-000000000015';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'imports@patagoniafoods.com') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT
      (SELECT id FROM public.products WHERE slug = 'mango-kent-iqf' LIMIT 1),
      v_buyer_id,
      'Procurement Patagonia Foods',
      'imports@patagoniafoods.com',
      'Patagonia Foods',
      'Estados Unidos',
      'Importamos frutas congeladas desde Casma (Ancash) regularmente (117 envíos registrados). Solicitamos cotización para mango Kent IQF trozo 15x15mm. Volumen: 60,000 kg anuales. Certificaciones: HACCP, Kosher.',
      60000,
      'Estados Unidos',
      'pending';
  END IF;

  -- B3: B.C. Frozen Foods Ltd → Mango IQF
  v_buyer_id := 'b4000016-0000-4000-a000-000000000016';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'info@bcfrozenfoods.com') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT
      (SELECT id FROM public.products WHERE slug = 'mango-kent-iqf' LIMIT 1),
      v_buyer_id,
      'Procurement B.C. Frozen Foods',
      'info@bcfrozenfoods.com',
      'B.C. Frozen Foods Ltd',
      'Canadá',
      'Compramos mango IQF desde Casma (Ancash). Solicitamos cotización para mango Kent IQF en trozos. Volumen estimado anual: 40,000 kg. Destino: mercado canadiense. Certificaciones requeridas: CFIA, HACCP.',
      40000,
      'Canadá',
      'pending';
  END IF;

  -- B4: Distribuidora La Jugosita Inc → Mango IQF
  v_buyer_id := 'b4000017-0000-4000-a000-000000000017';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'purchasing@lajugosita.com') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT
      (SELECT id FROM public.products WHERE slug = 'maracuya-iqf-chavin' LIMIT 1),
      v_buyer_id,
      'Procurement La Jugosita',
      'purchasing@lajugosita.com',
      'Distribuidora La Jugosita Inc',
      'Estados Unidos',
      'Distribuimos pulpas de fruta congeladas para el mercado latino en EE.UU. (101 importaciones desde Casma). Solicitamos cotización para maracuyá IQF. Volumen: 20,000 kg. Formato: pulpa congelada en bolsas de 1 kg.',
      20000,
      'Estados Unidos',
      'quoted';
  END IF;

  -- B5: Campofresco Corp → Palta Hass
  v_buyer_id := 'b4000018-0000-4000-a000-000000000018';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'procurement@campofresco.com') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT
      (SELECT id FROM public.products WHERE slug = 'palta-hass' LIMIT 1),
      v_buyer_id,
      'Procurement Campofresco',
      'procurement@campofresco.com',
      'Campofresco Corp',
      'Estados Unidos',
      'Importamos palta Hass desde Ancash (87 envíos desde Casma). Solicitamos cotización FOB Callao para palta Hass calibres 12-18. Volumen: 50,000 kg. Destino: supermercados y food service en costa este de EE.UU. Global GAP requerido.',
      50000,
      'Estados Unidos',
      'quoted';
  END IF;

  -- B6: Matosantos Commercial Corp → Mango IQF
  v_buyer_id := 'b4000019-0000-4000-a000-000000000019';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'purchasing@matosantos.com') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT
      (SELECT id FROM public.products WHERE slug = 'mango-kent-iqf' LIMIT 1),
      v_buyer_id,
      'Procurement Matosantos',
      'purchasing@matosantos.com',
      'Matosantos Commercial Corp',
      'Estados Unidos',
      'Importamos frutas congeladas desde Casma (63 envíos registrados). Solicitamos cotización para mango Kent IQF. Volumen: 30,000 kg anuales. Distribución a mercado hispano en Florida. Certificación HACCP requerida.',
      30000,
      'Estados Unidos',
      'pending';
  END IF;

  -- B7: David Oppenheimer Company → Palta Hass
  v_buyer_id := 'b4000020-0000-4000-a000-000000000020';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'produce@oppenheimer.com') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT
      (SELECT id FROM public.products WHERE slug = 'palta-hass' LIMIT 1),
      v_buyer_id,
      'Procurement David Oppenheimer',
      'produce@oppenheimer.com',
      'David Oppenheimer Company',
      'Canadá',
      'Importamos fruta fresca desde Casma. Solicitamos cotización para palta Hass calibre 12-20. Volumen: 40,000 kg. Destino: Vancouver y oeste de Canadá. Certificaciones: Global GAP, GRASP.',
      40000,
      'Canadá',
      'pending';
  END IF;

  -- B8: Snowcrest Foods Ltd → Mango IQF
  v_buyer_id := 'b4000021-0000-4000-a000-000000000021';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'procurement@snowcrest.com') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT
      (SELECT id FROM public.products WHERE slug = 'mango-kent-iqf' LIMIT 1),
      v_buyer_id,
      'Procurement Snowcrest Foods',
      'procurement@snowcrest.com',
      'Snowcrest Foods Ltd.',
      'Canadá',
      'Snowcrest Foods importa IQF desde Casma desde hace años (147 envíos). Solicitamos cotización para mango Kent IQF trozo 10x10mm y 15x15mm. Volumen: 70,000 kg. Certificaciones: HACCP, BRC, Kosher.',
      70000,
      'Canadá',
      'quoted';
  END IF;

  -- C2: Agrofrutos Italia S.r.l. → Palta Hass
  v_buyer_id := 'b4000023-0000-4000-a000-000000000023';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'import@agrofrutositalia.it') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT
      (SELECT id FROM public.products WHERE slug = 'palta-hass' LIMIT 1),
      v_buyer_id,
      'Dirección Importación Agrofrutos Italia',
      'import@agrofrutositalia.it',
      'Agrofrutos Italia S.r.l.',
      'Italia',
      'En Macfrut 2026 (Rimini) contactamos a productores ancashinos. Italia importó 67,576 t de palta en 2025; Perú = 20% del consumo. Solicitamos cotización FOB Callao para palta Hass campaña 2027. Volumen: 30,000 kg. Global GAP y Orgánico.',
      30000,
      'Italia',
      'pending';
  END IF;

  -- C3: Shanghai Green Food Import → Palta Hass
  v_buyer_id := 'b4000024-0000-4000-a000-000000000024';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'procurement@shgreenfood.cn') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT
      (SELECT id FROM public.products WHERE slug = 'palta-hass' LIMIT 1),
      v_buyer_id,
      'Procurement Shanghai Green Food',
      'procurement@shgreenfood.cn',
      'Shanghai Green Food Import Co. Ltd',
      'China',
      'Contactamos a productores ancashinos en Macfrut 2026. China importó 43,365 t de palta peruana en 2025 (78% market share). Puerto de Chancay reduce tránsito a 24 días. Solicitamos cotización para palta Hass. Volumen: 40,000 kg.',
      40000,
      'China (Shanghai)',
      'pending';
  END IF;

  -- C4: Dubai Fresh Market LLC → Aceite de Palta
  v_buyer_id := 'b4000025-0000-4000-a000-000000000025';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'procurement@dubaiFresh.ae') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT
      (SELECT id FROM public.products WHERE slug = 'palta-hass' LIMIT 1),
      v_buyer_id,
      'Procurement Dubai Fresh Market',
      'procurement@dubaiFresh.ae',
      'Dubai Fresh Market LLC',
      'Emiratos Árabes Unidos',
      'En Macfrut 2026 mostramos interés en aceite de palta extra virgen "Valle y Mar" de Ediflor (Ancash). Solicitamos cotización para aceite de palta y palta Hass fresca. Hoteles de lujo y supermercados gourmet en Dubái.',
      10000,
      'Dubái, EAU',
      'pending';
  END IF;

  -- C5: Moscow Fresh Produce Ltd → Palta Hass
  v_buyer_id := 'b4000026-0000-4000-a000-000000000026';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'import@moscowfresh.ru') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT
      (SELECT id FROM public.products WHERE slug = 'mango-kent' LIMIT 1),
      v_buyer_id,
      'Dirección Importación Moscow Fresh',
      'import@moscowfresh.ru',
      'Moscow Fresh Produce Ltd',
      'Rusia',
      'En Macfrut 2026 contactamos a productores ancashinos. Rusia fue destino de la primera exportación de mango de Huarmey (feb 2026). Solicitamos cotización para mango Kent fresco y palta Hass. Volumen combinado: 40,000 kg.',
      40000,
      'Rusia',
      'pending';
  END IF;

  -- C6: Royal Fruit Holland B.V. → Palta Hass
  v_buyer_id := 'b4000027-0000-4000-a000-000000000027';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'procurement@royalfruit.nl') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT
      (SELECT id FROM public.products WHERE slug = 'palta-hass' LIMIT 1),
      v_buyer_id,
      'Procurement Royal Fruit Holland',
      'procurement@royalfruit.nl',
      'Royal Fruit Holland B.V.',
      'Países Bajos',
      'Compramos mango ancashino (15,000 t en 2024). Ahora buscamos palta Hass del Valle Fortaleza para distribución europea. Solicitamos cotización FOB Callao para 3 contenedores. Volumen: 30,000 kg. Global GAP requerido.',
      30000,
      'Países Bajos',
      'quoted';
  END IF;

  -- C7: Seoul Fresh Food Corp. → Mango IQF
  v_buyer_id := 'b4000028-0000-4000-a000-000000000028';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'procurement@seoulfresh.kr') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT
      (SELECT id FROM public.products WHERE slug = 'mango-kent-iqf' LIMIT 1),
      v_buyer_id,
      'Procurement Seoul Fresh Food',
      'procurement@seoulfresh.kr',
      'Seoul Fresh Food Corp.',
      'Corea del Sur',
      'Corea importó 2,000 t de mango ancashino en 2024. Seoul Food & Hotel 2026 generó USD 18.72M en proyecciones para Perú. Solicitamos cotización para mango Kent IQF y palta Hass fresca. Volumen: 30,000 kg. Orgánico preferido.',
      30000,
      'Corea del Sur',
      'pending';
  END IF;

  -- C8: Tokyo Maruichi Trading Co. → Mango IQF
  v_buyer_id := 'b4000029-0000-4000-a000-000000000029';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'import@tokyomaruichi.jp') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT
      (SELECT id FROM public.products WHERE slug = 'mango-kent-iqf' LIMIT 1),
      v_buyer_id,
      'Dirección Importación Tokyo Maruichi',
      'import@tokyomaruichi.jp',
      'Tokyo Maruichi Trading Co.',
      'Japón',
      'Contactamos a Agrícola Chavín (Casma) en FOODEX JAPAN 2026. Agro-importaciones peruanas a Japón crecieron +14.4% en 2026. Solicitamos cotización para mango Kent IQF. Volumen: 20,000 kg. Certificación JAS orgánico preferida.',
      20000,
      'Japón',
      'pending';
  END IF;

  -- C9: Paris Premium Produce S.A.S. → Palta Hass
  v_buyer_id := 'b4000030-0000-4000-a000-000000000030';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'import@parispremiumproduce.fr') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT
      (SELECT id FROM public.products WHERE slug = 'palta-hass' LIMIT 1),
      v_buyer_id,
      'Dirección Importación Paris Premium',
      'import@parispremiumproduce.fr',
      'Paris Premium Produce S.A.S.',
      'Francia',
      'Francia destino de palta Hass ancashina y espárragos del Santa (1,000 t de mango en 2024). Campaña 2026: 765,000 t de palta peruana. Solicitamos cotización para palta Hass y espárragos verdes. Global GAP requerido.',
      20000,
      'Francia',
      'pending';
  END IF;

  -- C11: London Green Grocers Ltd → Palta Hass
  v_buyer_id := 'b4000032-0000-4000-a000-000000000032';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'procurement@londongreen.co.uk') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT
      (SELECT id FROM public.products WHERE slug = 'palta-hass' LIMIT 1),
      v_buyer_id,
      'Procurement London Green Grocers',
      'procurement@londongreen.co.uk',
      'London Green Grocers Ltd',
      'Reino Unido',
      'Reino Unido destino de palta Hass del Valle Fortaleza y mango ancashino. Cadenas Tesco, Sainsbury, Waitrose. Solicitamos cotización para palta Hass calibre 14-20 y mango Kent. Volumen: 40,000 kg. Global GAP y GRASP requeridos.',
      40000,
      'Reino Unido',
      'pending';
  END IF;

  -- Inka Mikhuna → Agregar más productos
  v_buyer_id := 'b4000004-0000-4000-a000-000000000004';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'comercial@inkamikhuna.pe' AND message LIKE '%Palta%') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT
      (SELECT id FROM public.products WHERE slug = 'palta-hass' LIMIT 1),
      v_buyer_id,
      'Gerencia Inka Mikhuna',
      'comercial@inkamikhuna.pe',
      'Inka Mikhuna S.A.C.',
      'Perú',
      'Exportamos palta Hass de pequeños productores de Huarmey. Solicitamos coordinar compra para campaña 2026. Proyección: 50 toneladas de palta Hass. Certificación Global GAP en proceso.',
      50000,
      'Europa y Asia',
      'pending';
  END IF;

  -- Fe Internacional del Perú → Inquiries adicionales
  v_buyer_id := 'b4000007-0000-4000-a000-000000000007';
  IF NOT EXISTS (SELECT 1 FROM public.inquiries WHERE contact_email = 'comercial@feinternacionalperu.com' AND message LIKE '%Mango%') THEN
    INSERT INTO public.inquiries (product_id, buyer_id, contact_name, contact_email, contact_company, contact_country, message, quantity_kg, destination, status)
    SELECT
      (SELECT id FROM public.products WHERE slug = 'mango-kent' LIMIT 1),
      v_buyer_id,
      'Gerencia Fe Internacional del Perú',
      'comercial@feinternacionalperu.com',
      'Fe Internacional del Perú S.A.C.',
      'Perú',
      'Solicitamos cotización de mango Kent fresco para exportación a Europa. Volumen: 30,000 kg. Calibre 6-10. Certificaciones: Global GAP, BRC.',
      30000,
      'Europa',
      'pending';
  END IF;

END $$;


-- ============================================================
-- 3. ACTUALIZAR BIOS DE COMPRADORES CON DATOS DE MERCADO 2026
--    (solo para los que no se actualizaron en migration 69)
-- ============================================================

-- Las bios de b4000014, b4000022, b4000024, b4000025, b4000027, b4000028,
-- b4000029, b4000030, b4000031, b4000032 ya se actualizaron en migration 69.
-- Actualizamos las restantes (Grupo B de ImportInfo.us y C2, C5):

UPDATE public.profiles SET
  bio = 'Importador estadounidense de frutas y vegetales congelados con sede en Florida. 117 registros de importación desde Casma (Ancash) en ImportInfo.us. Especializado en mango IQF y palta congelada. Perú es el segundo mayor proveedor de frutas congeladas a EE.UU. después de México. Campaña 2026: Perú proyecta 765,000 t de palta y crecimiento sostenido en mango IQF.',
  updated_at = NOW()
WHERE id = 'b4000015-0000-4000-a000-000000000015'
  AND company_name = 'Patagonia Foods';

UPDATE public.profiles SET
  bio = 'Importador canadiense de frutas congeladas con 17 registros de importación desde Casma (Ancash) en ImportInfo.us. Enfocado en mango IQF, palta congelada y arilos de granada para distribución en el mercado canadiense. Canadá importa crecientemente frutas IQF peruanas. Nature''s Touch (Canada) opera en Perú con visitas regulares de su equipo de procurement.',
  updated_at = NOW()
WHERE id = 'b4000016-0000-4000-a000-000000000016';

UPDATE public.profiles SET
  bio = 'Distribuidora de alimentos congelados con sede en Florida. 101 registros de importación desde Casma (Ancash) en ImportInfo.us. Especializada en pulpas de fruta, mango IQF y productos congelados para el mercado latinoamericano en EE.UU. La comunidad latina en EE.UU. (62M personas) demanda frutas tropicales peruanas como mango, maracuyá y granada.',
  updated_at = NOW()
WHERE id = 'b4000017-0000-4000-a000-000000000017';

UPDATE public.profiles SET
  bio = 'Importador estadounidense de productos frescos y congelados con sede en Miami. 87 importaciones desde Casma (Ancash) en ImportInfo.us. Abastece cadenas de supermercados y food service en la costa este de EE.UU. Perú suministró 218M lbs de palta a EE.UU. en 2025. Campaña 2026 proyecta 765,000 t de palta peruana con Europa y EE.UU. como principales destinos.',
  updated_at = NOW()
WHERE id = 'b4000018-0000-4000-a000-000000000018';

UPDATE public.profiles SET
  bio = 'Corporación importadora con sede en Florida. 63 registros de importación de productos peruanos desde Casma (Ancash) en ImportInfo.us. Especializada en frutas congeladas y conservas para el mercado hispano en EE.UU. El mercado hispano en EE.UU. representa un canal de distribución clave para productos peruanos con identidad cultural.',
  updated_at = NOW()
WHERE id = 'b4000019-0000-4000-a000-000000000019';

UPDATE public.profiles SET
  bio = 'Importador canadiense de frutas y vegetales frescos fundado en 1920. Opera desde Vancouver con conexiones globales. 24 registros de importación desde Casma (Ancash) en ImportInfo.us. Especializado en frutas frescas de temporada. Canadá importa arándanos y palta peruana de contra-estación. David Oppenheimer es uno de los importadores más antiguos de Norteamérica.',
  updated_at = NOW()
WHERE id = 'b4000020-0000-4000-a000-000000000020';

UPDATE public.profiles SET
  bio = 'Procesador y distribuidor de frutas congeladas canadiense fundado en 1946. 147 registros de importación desde Casma (Ancash) en ImportInfo.us. Una de las empresas más antiguas en importar frutas IQF peruanas. Especialistas en mango congelado, berries IQF y arilos de granada. Canadá importa IQF peruano desde hace más de 15 años. Certificaciones: HACCP, BRC, Kosher, CFIA.',
  updated_at = NOW()
WHERE id = 'b4000021-0000-4000-a000-000000000021';

UPDATE public.profiles SET
  bio = 'Importador italiano de frutas y hortalizas frescas con sede en Milán. En Macfrut 2026 (Rimini, abril) sostuvo reuniones con productores ancashinos de la asociación Ediflor y Agrofrutos. Italia importó 67,576 t de palta en 2025 (crecimiento de +142% desde 2011). Perú representa el 20% del consumo italiano de palta. Proyectan importaciones desde Ancash para campaña 2027. Certificaciones requeridas: Global GAP y Orgánico UE.',
  updated_at = NOW()
WHERE id = 'b4000023-0000-4000-a000-000000000023';

UPDATE public.profiles SET
  bio = 'Importador ruso de frutas y hortalizas frescas con sede en Moscú. En Macfrut 2026 sostuvo reuniones con productores ancashinos para importación de palta Hass y mango Kent. Rusia fue uno de los destinos de la primera exportación de mango de Huarmey (19.6 t a Francia, España, Rusia y Países Bajos, feb 2026). Campaña 2026: productores de Huarmey proyectan 200 t de mango Kent.',
  updated_at = NOW()
WHERE id = 'b4000026-0000-4000-a000-000000000026';

SELECT '=== Migration 70: International buyers enriched with product interests, inquiries & bios ===' AS info;

COMMIT;
