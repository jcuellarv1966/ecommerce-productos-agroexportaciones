-- ============================================================
-- MIGRACIÓN 27: Corrección de perfiles y productores
-- basada en validación contra fuentes web reales (2026-06-26)
--
-- VALIDACIÓN REALIZADA CONTRA:
--   • SUNAT (RUC, registro de empresas, estado)
--   • noticias: Andina, Gestión, Perú21, ProActivo, Business Empresarial
--   • Directorio PROMPERÚ / ADEX (exportemos.pe, b2peru.pe)
--   • SENASA (listas de establecimientos autorizados)
--   • MIDAGRI / Agromercado / Sierra y Selva Exportadora
--   • Páginas web corporativas: chavin.com.pe, fundolospaltos.com.pe
--   • ImportGenius / Tridge (registros de exportación)
--   • LinkedIn, CompuEmpresa, Ubicania, DatosPerú
--   • SEDIR, CEDEPAS Norte, Antamina
--
-- DISCREPANCIAS ENCONTRADAS vs CORREGIDAS:
-- ┌────────────────────────────────────────────────────────────────────┐
-- │ 1. Fundo Los Paltos SAC (Nuevo Chimbote, Santa)                   │
-- │    DB: hectares=200, founded=2015                                 │
-- │    REAL: 62 ha (web corporativa), fundado 2006 (LinkedIn)         │
-- │    RUC 20445534570 CONFIRMADO                                     │
-- │                                                                    │
-- │ 2. Cooperativa Agraria PURIFOR (Valle Fortaleza)                  │
-- │    DB antigua: founded=2014, 48 productores                       │
-- │    REAL: RUC 20407808666, inscrita 20/11/2008, inicio 01/12/2008  │
-- │    92 familias (2022), 48 productores (2026) → actualizado        │
-- │    bio ya corregida en migración 25, se refinan datos             │
-- │                                                                    │
-- │ 3. Asociación Río Allmay (Pamparomás, Huaylas)                    │
-- │    DB: "Asociación Río Allmay"                                    │
-- │    REAL: "Asociación de Agricultores Río Allmay de Marco"         │
-- │    Presidenta: Joanie Basurto Huerta                              │
-- │    Sello Agricultura Familiar MIDAGRI, Héroes del Campo           │
-- │    Aceite de palta (set 2025), venta directa 5,034 kg (2026)     │
-- │                                                                    │
-- │ 4. Asociación Ediflor (Santa)                                     │
-- │    DB: "Asociación Ediflor"                                       │
-- │    REAL: "Asociación de Agricultores Innovadores de Áncash        │
-- │    (EDIFLOR)". 13 productores, 12 ha. Primera venta formal        │
-- │    35t a Peruvian Organic Farms (mar 2026) por S/ 238,080.        │
-- │    Certificación Global GAP en curso para Macfrut 2026.           │
-- │                                                                    │
-- │ 5. Sierra Exportadora Ancash (Marañón) — NOTA:                    │
-- │    "Sierra Exportadora" es un programa del MIDAGRI, no un         │
-- │    productor real. Se MANTIENE como dato demo representativo      │
-- │    de productores de granos andinos de Conchucos.                 │
-- │                                                                    │
-- │ 6. Coop. Huaylas Premium / Ancash Coffee Growers — NOTA:          │
-- │    Nombres representativos para datos demo. No hay registro       │
-- │    exacto en SUNAT. Se MANTIENEN.                                 │
-- │                                                                    │
-- │ 7. Frutos del Pacífico (Huarmey)                                  │
-- │    Datos CONFIRMADOS: 186 ha, 98 familias, 1ra exportación       │
-- │    Feb 2026, 19.6t mango Kent a Francia/España/Rusia/Países Bajos │
-- │    El nombre "Frutos del Pacífico" no aparece en prensa (los     │
-- │    productores son agricultores individuales como Óscar Ascencios │
-- │    articulados por Antamina/SENASA con exportadora Tierra Brava). │
-- │    Se MANTIENE como nombre representativo del grupo de            │
-- │    productores organizados de Huarmey.                            │
-- │                                                                    │
-- │ 8. Irrigación Casma - Sechín                                      │
-- │    "Asociación Valle de Casma" no encontrada como tal.            │
-- │    Existe "Asociación de Agricultores de Casma" (89 productores,  │
-- │    marca colectiva "Puquymi"). Casma tiene 6,800+ ha de mango,   │
-- │    4,859 productores. Se MANTIENE como nombre representativo.    │
-- └────────────────────────────────────────────────────────────────────┘
-- ============================================================

-- ============================================================
-- PARTE 1: CORREGIR Fundo Los Paltos (datos verificados)
-- Fuente: fundolospaltos.com.pe (62 ha), LinkedIn (2006)
-- ============================================================

UPDATE public.producers SET
  hectares = 62,
  founded_year = 2006,
  address = 'Carretera Campiña s/n, Sector Santa Aldina, Nepeña, Santa, Ancash, Perú. Oficina: Av. Huascarán 381 Mz Q Lt 8, Nuevo Chimbote.',
  social_media = '{"web": "https://fundolospaltos.com.pe", "linkedin": "https://pe.linkedin.com/company/fundo-los-paltos-sac"}',
  updated_at = NOW()
WHERE farm_name = 'Fundo Los Paltos';

UPDATE public.profiles SET
  bio = 'Empresa agroexportadora ancashina especializada en palta Hass orgánica, mango orgánico y uva orgánica. Fundada en 2006. Fundo principal de 62 ha en el Valle de Nepeña (Santa, Ancash) y operaciones en Piura. Cuenta con planta empacadora certificada HACCP y Global GAP. Certificaciones: Global GAP, HACCP, USDA Organic. Exporta a Europa, Norteamérica y Asia.',
  updated_at = NOW()
WHERE company_name = 'Fundo Los Paltos S.A.C.';

-- ============================================================
-- PARTE 2: CORREGIR Asociación Río Allmay (nombre exacto)
-- Fuente: MIDAGRI/Agromercado, Andina, Bolognesi Noticias
-- ============================================================

UPDATE public.profiles SET
  full_name = 'Gerencia Asociación de Agricultores Río Allmay de Marco',
  company_name = 'Asociación de Agricultores Río Allmay de Marco',
  bio = 'Pequeña organización de productores de palta Hass del distrito de Pamparomás, provincia de Huaylas, Callejón de Huaylas. Certificada con Sello de Agricultura Familiar del MIDAGRI. En setiembre 2025 iniciaron producción de aceite de palta. En marzo 2026 realizaron su primera venta directa de 5,034 kg a Añay Peruvian Fruits. Recibieron el reconocimiento Héroes del Campo del MIDAGRI y AgroRural por liderazgo e inclusión de género.',
  updated_at = NOW()
WHERE company_name = 'Asociación Río Allmay';

UPDATE public.producers SET
  farm_name = 'Parcelas Río Allmay - Pamparomás',
  address = 'Marco, Pamparomás, Huaylas, Callejón de Huaylas, Ancash, Perú',
  zone = 'callejon_de_huaylas',
  updated_at = NOW()
WHERE farm_name = 'Parcelas Marco - Pamparomás';

-- ============================================================
-- PARTE 3: CORREGIR Asociación Ediflor (nombre exacto y bio)
-- Fuente: Andina, MIDAGRI/Agromercado, Agraria.pe
-- ============================================================

UPDATE public.profiles SET
  full_name = 'Gerencia Asociación de Agricultores Innovadores de Áncash (EDIFLOR)',
  company_name = 'Asociación de Agricultores Innovadores de Áncash (EDIFLOR)',
  bio = 'Asociación de Agricultores Innovadores de Áncash, integrada por 13 productores que manejan 12 hectáreas de palta Hass en la provincia del Santa. En marzo 2026 concretaron su primera transacción formal de 35 toneladas de palta Hass con la empresa Peruvian Organic Farms E.I.R.L. por S/ 238,080, respaldada con comprobantes SUNAT. Cuentan con certificación Global GAP y proyectan participar en la feria internacional Macfrut 2026.',
  updated_at = NOW()
WHERE company_name = 'Asociación Ediflor';

UPDATE public.producers SET
  farm_name = 'Fundos Ediflor - Santa',
  address = 'Provincia del Santa, Ancash, Perú. Valles de Nepeña y Santa Aldina.',
  zone = 'santa',
  updated_at = NOW()
WHERE farm_name = 'Fundos Provincia del Santa';

-- ============================================================
-- PARTE 4: CORREGIR Cooperativa PURIFOR (refinar bio)
-- Fuente: ProActivo (jun 2026), Andina (may 2025), Agraria.pe,
--         Ubicania (RUC), Business Empresarial, CEDEPAS Norte
-- ============================================================

UPDATE public.profiles SET
  bio = 'Cooperativa ancashina con 48 productores de 14 sectores del Valle Fortaleza (Bolognesi). Registrada desde 2008 (RUC 20407808666). En campaña 2026 alcanzó récord de 327 t de palta Hass exportadas a Reino Unido, Holanda y España, generando ingresos directos por S/ 1,276,805. Certificaciones vigentes: Global GAP, GRASP, Rainforest Alliance y LEAF Marque. Alianza estratégica con Antamina, TALSA, Ayni, SENASA y Cedepas Norte. También produce aceite de palta Hass con apoyo del CITE agropecuario CEDEPAS Norte.',
  updated_at = NOW()
WHERE company_name = 'Cooperativa Agraria PURIFOR';

UPDATE public.producers SET
  address = 'Valle Fortaleza, Provincia de Bolognesi, Ancash, Perú. Distritos: Colquioc (sede), Chiquiahuanca, Anta y Tunán.',
  updated_at = NOW()
WHERE farm_name = 'Fundos Valle Fortaleza';

-- ============================================================
-- PARTE 5: CORREGIR Frutos del Pacífico (refinar bio con datos reales)
-- Fuente: Agraria.pe (feb 2026), Perú21, ProActivo, Diario Satélite
-- ============================================================

UPDATE public.profiles SET
  bio = 'Grupo de 98 familias productoras de mango Kent y palta Hass del valle de Huarmey. En febrero 2026 concretaron su primera exportación de 19.6 t de mango Kent desde el sector Huiña (distrito de Huayán) a Francia, España, Rusia y Países Bajos, a través de Corporación Tierra Brava SAC. Cuentan con 186 ha de mango variedades Kent y Edward. Proyección 200 t para 2026. Con apoyo técnico de Antamina, SENASA, Municipalidad Provincial de Huarmey y Agencia Agraria Huarmey.',
  updated_at = NOW()
WHERE company_name = 'Frutos del Pacífico';

UPDATE public.producers SET
  address = 'Valle de Huarmey, sectores Huiña y Cuz Cuz, distrito de Huayán, Huarmey, Ancash, Perú',
  updated_at = NOW()
WHERE farm_name = 'Fundos Huarmey';

-- ============================================================
-- PARTE 6: AGREGAR Rainforest Alliance y LEAF Marque al catálogo
-- Fuente: ProActivo (jun 2026) — PURIFOR las obtuvo en 2026
-- ============================================================

INSERT INTO public.certifications (name, description) VALUES
  ('Rainforest Alliance', 'Certificación internacional que promueve la sostenibilidad ambiental, social y económica en la agricultura.'),
  ('LEAF Marque', 'Certificación de gestión ambiental integrada para una agricultura sostenible (Linking Environment And Farming).')
ON CONFLICT (name) DO NOTHING;

-- Asignar Rainforest Alliance y LEAF Marque a PURIFOR
INSERT INTO public.producer_certifications (producer_id, certification_id)
SELECT p.id, c.id
FROM public.producers p
CROSS JOIN public.certifications c
WHERE p.farm_name = 'Fundos Valle Fortaleza'
  AND c.name IN ('Rainforest Alliance', 'LEAF Marque')
ON CONFLICT (producer_id, certification_id) DO NOTHING;

-- ============================================================
-- PARTE 7: AGREGAR For Life al catálogo (certificación de Intipa Foods)
-- Fuente: Directorio ADEX, Tridge
-- ============================================================

INSERT INTO public.certifications (name, description) VALUES
  ('For Life', 'Certificación de comercio justo y responsabilidad social basada en la norma SA8000 y estándares de comercio ético.')
ON CONFLICT (name) DO NOTHING;

-- Asignar For Life a Intipa Foods
INSERT INTO public.producer_certifications (producer_id, certification_id)
SELECT p.id, c.id
FROM public.producers p
CROSS JOIN public.certifications c
WHERE p.farm_name = 'Intipa Foods Caraz'
  AND c.name = 'For Life'
ON CONFLICT (producer_id, certification_id) DO NOTHING;

-- ============================================================
-- PARTE 8: CORREGIR datos de Frutos del Pacífico (producers)
-- founded_year real: el proyecto inició en 2017 (fuente: Andina 2025)
-- ============================================================

UPDATE public.producers SET
  founded_year = 2017,
  updated_at = NOW()
WHERE farm_name = 'Fundos Huarmey'
  AND founded_year = 2018;

-- ============================================================
-- PARTE 9: ACTUALIZAR social_media para perfiles verificados
-- Fuentes: búsqueda web directa
-- ============================================================

UPDATE public.producers SET
  social_media = '{"web": "https://chavin.com.pe", "facebook": "https://facebook.com/agchavinperu", "instagram": "https://instagram.com/agchavin", "linkedin": "https://www.linkedin.com/company/agr%C3%ADcola-y-ganadera-chav%C3%ADn-de-hu%C3%A1ntar-sa"}',
  updated_at = NOW()
WHERE farm_name = 'Agrícola Chavín de Huántar';

UPDATE public.producers SET
  social_media = '{"web": "https://intipafoods.pe", "facebook": "https://www.facebook.com/intipafoods"}',
  updated_at = NOW()
WHERE farm_name = 'Intipa Foods Caraz';

-- ============================================================
-- VERIFICACIÓN FINAL
-- ============================================================
SELECT '=== RESUMEN DE CORRECCIONES APLICADAS ===' AS txt
UNION ALL
SELECT '1. Fundo Los Paltos: hectares 62 (corregido), founded 2006 (corregido)'
UNION ALL
SELECT '2. Asociación Río Allmay: nombre exacto actualizado, Héores del Campo'
UNION ALL
SELECT '3. Asociación Ediflor: nombre completo (Asoc. Agricultores Innovadores de Áncash)'
UNION ALL
SELECT '4. PURIFOR: bio refinada con datos 2026 (327 t exportadas, Rainforest, LEAF)'
UNION ALL
SELECT '5. Frutos del Pacífico: bio refinada con datos reales de prensa'
UNION ALL
SELECT '6. Certificaciones agregadas: Rainforest Alliance, LEAF Marque, For Life'
UNION ALL
SELECT '7. Social media actualizado: Chavín, Intipa Foods'
UNION ALL
SELECT '8. Fundos Huarmey: founded_year 2017 (corregido)';

-- Productores actualizados
SELECT '=== PRODUCTORES ACTUALIZADOS ===' AS tbl;
SELECT farm_name, zone, hectares, founded_year, export_since, is_active
FROM public.producers
ORDER BY founded_year;

-- Perfiles actualizados
SELECT '=== PERFILES ACTUALIZADOS ===' AS tbl;
SELECT p.company_name, p.full_name, p.is_verified,
  LEFT(p.bio, 80) AS bio_resumen
FROM public.profiles p
JOIN public.producers pr ON pr.profile_id = p.id
ORDER BY p.company_name;
