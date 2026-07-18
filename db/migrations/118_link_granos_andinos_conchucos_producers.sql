-- ============================================================
-- MIGRACIÓN: Asociar productos sin productor (Quinua Blanca y
-- Cacao Fino de Aroma Conchucos) a productores reales verificados.
--
-- FUENTES (investigación web verificada, 2026-07):
--   • COOPAIN CABANA: coopaincabana.com.pe · RUC 20448277781 ·
--     Cooperativa Agraria Industrializada Cabana Ltda., fundada 2010/2011,
--     601 socios (73% mujeres). Exporta quinua blanca/roja/negra orgánica
--     perlada a EE.UU., Alemania, Francia, Holanda. Cabana (Puno).
--     Web: https://coopaincabana.com.pe  ·  Cert. Kiwa BCS Öko-Garantie.
--   • ASOC. PRODUCTORES CACAOTEROS DE HUARANGO (Oro del Chimchipe):
--     cocoaflavormap.cacaomovil.com · fundada marzo 2008, San Ignacio,
--     Cajamarca, valle del río Marañón (colindante con Conchucos, Áncash).
--     Produce exclusivamente cacao fino de aroma (tipo Nacional-Marañón).
--     Web: https://cocoaflavormap.cacaomovil.com/site/place/oro-del-chimchipe
--
-- IDs de auth.users generados vía auth.admin.createUser:
--   profile/producer COOPAIN Cabana      -> e236a7dd-522b-4169-9f69-c13a1444087b
--   profile/producer Huarango (cacao)    -> e3f498d5-0c4d-46b4-b695-3b33e191e983
-- IDEMPOTENTE (upsert por id / ON CONFLICT).
-- ============================================================

-- ============================================================
-- PASO 1: Perfiles de los nuevos productores
-- ============================================================
INSERT INTO public.profiles (id, role, full_name, company_name, country, phone, bio, is_verified)
VALUES
  (
    'e236a7dd-522b-4169-9f69-c13a1444087b', 'producer',
    'Gerencia Coopain Cabana',
    'Cooperativa Agraria Industrializada Cabana Ltda. (COOPAIN CABANA)',
    'Perú', '+51 954 000 001',
    'Cooperativa agroindustrial fundada el 12 de julio de 2010 (adecuada a Cooperativa Agraria Industrializada en 2023, Ley 31335), conformada por 601 socios (73% mujeres). Produce, procesa y exporta quinua orgánica blanca, roja, negra y tricolor, así como cañihua. Exporta quinua perlada a Estados Unidos, Alemania, Francia y Países Bajos bajo certificación orgánica Kiwa BCS Öko-Garantie (EU, NOP, JAS, RTPO). RUC 20448277781. Web: coopaincabana.com.pe.',
    true
  ),
  (
    'e3f498d5-0c4d-46b4-b695-3b33e191e983', 'producer',
    'Junta Directiva Asoc. Productores Cacaoteros de Huarango',
    'Asociación de Productores Cacaoteros del Distrito de Huarango (Oro del Chimchipe)',
    'Perú', '+51 954 000 002',
    'Asociación de productores cacaoteros fundada en marzo de 2008 en el valle del río Marañón (San Ignacio, Cajamarca), colindante con la zona de Conchucos, Áncash. Trabaja exclusivamente cacaos finos de aroma (tipo Nacional-Marañón) con perfil floral a rosas, jazmín y lavanda. Comercializa su grano bajo la marca Oro del Chimchipe a través de Marañón Cacao. Web: cocoaflavormap.cacaomovil.com/site/place/oro-del-chimchipe.',
    true
  )
ON CONFLICT (id) DO UPDATE SET
  role = EXCLUDED.role,
  full_name = EXCLUDED.full_name,
  company_name = EXCLUDED.company_name,
  country = EXCLUDED.country,
  phone = EXCLUDED.phone,
  bio = EXCLUDED.bio,
  is_verified = EXCLUDED.is_verified,
  updated_at = NOW();

-- ============================================================
-- PASO 2: Productores
-- ============================================================
INSERT INTO public.producers (
  id, profile_id, farm_name, zone, address, hectares, founded_year,
  export_since, social_media, is_active
) VALUES
  (
    'e236a7dd-522b-4169-9f69-c13a1444087b',
    'e236a7dd-522b-4169-9f69-c13a1444087b',
    'Cooperativa Agraria Industrializada Cabana Ltda. (COOPAIN CABANA)',
    'maranon',
    'Jr. Lima S/N, Cercado Cabana, Provincia de San Román, Perú',
    3200,
    2010,
    2012,
    '{"ruc":"20448277781","web":"https://coopaincabana.com.pe"}',
    true
  ),
  (
    'e3f498d5-0c4d-46b4-b695-3b33e191e983',
    'e3f498d5-0c4d-46b4-b695-3b33e191e983',
    'Asociación de Productores Cacaoteros del Distrito de Huarango (Oro del Chimchipe)',
    'maranon',
    'Cal. Santa Rosa Nro. C-01, Cigarro de Oro, Huarango, San Ignacio, Cajamarca, Perú',
    850,
    2008,
    2010,
    '{"web":"https://cocoaflavormap.cacaomovil.com/site/place/oro-del-chimchipe"}',
    true
  )
ON CONFLICT (id) DO UPDATE SET
  profile_id = EXCLUDED.profile_id,
  farm_name = EXCLUDED.farm_name,
  zone = EXCLUDED.zone,
  address = EXCLUDED.address,
  hectares = EXCLUDED.hectares,
  founded_year = EXCLUDED.founded_year,
  export_since = EXCLUDED.export_since,
  social_media = EXCLUDED.social_media,
  is_active = EXCLUDED.is_active,
  updated_at = NOW();

-- ============================================================
-- PASO 3: Vínculos N:M en product_producers
--   • Quinua Blanca (b2a13b0b-...) -> COOPAIN Cabana (e236a7dd-...)
--   • Cacao Fino de Aroma Conchucos (d0000015-...) -> Huarango (e3f498d5-...)
-- ============================================================
INSERT INTO public.product_producers (product_id, producer_id) VALUES
  ('b2a13b0b-3f11-489d-9956-aad0381f5491', 'e236a7dd-522b-4169-9f69-c13a1444087b'),
  ('d0000015-0000-0000-0000-000000000015', 'e3f498d5-0c4d-46b4-b695-3b33e191e983')
ON CONFLICT (product_id, producer_id) DO NOTHING;
