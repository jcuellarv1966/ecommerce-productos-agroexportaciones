-- 83_seed_sector_partnerships_real_data.sql
-- Poblar sector_partnerships con datos reales de alianzas comerciales en Áncash
-- Fuentes actualizadas: Antamina.com, ADEX Data Trade, Agroportal Perú, Agraria.pe,
-- PROMPERÚ, MIDAGRI, MINCETUR, Senasa, ComexPerú · Febrero–Julio 2026

-- =============================================
-- 1. Limpiar datos existentes para evitar duplicados
-- =============================================
DELETE FROM sector_partnerships WHERE year = '2026';

-- =============================================
-- 2. Insertar alianzas comerciales reales
-- =============================================
INSERT INTO sector_partnerships (name, project, scope, year, is_active, slug, description, objectives, impact_metrics, image_url, status) VALUES

-- 1. Antamina · Desarrollo Agroexportador Huarmey
(
  'Antamina',
  'Cadenas de valor de palta y mango en Huarmey',
  'Provincia de Huarmey · Valles Fortaleza y Huarmey · Áncash',
  '2026', true,
  'antamina-huarmey',
  'Alianza público-privada liderada por Antamina, la Municipalidad Provincial de Huarmey, SENASA y la Agencia Agraria Huarmey para el desarrollo agroexportador de la provincia. Con 16+ años de trayectoria, el programa brinda asistencia técnica, plantones de alto valor genético, riego tecnificado por goteo y acompañamiento en certificación Global GAP. En 2025 se logró la primera exportación de palta Hass a Europa y Asia desde Huarmey, y en febrero 2026 la primera exportación de mango Kent a Francia, España, Rusia y Países Bajos, beneficiando a 98 familias. El valle cuenta con 1200 has de palta y 186 has de mango, y proyecta exportar 200 toneladas de mango Kent en 2026.',
  '[
    "Fortalecer capacidades técnicas de productores en BPA y manejo fitosanitario",
    "Implementar riego tecnificado y fertirrigación en valles de Huarmey",
    "Certificar productores en Global GAP y GRASP para acceso a mercados internacionales",
    "Desarrollar productos con valor agregado (aceite de palta extra virgen Valle y Mar)",
    "Consolidar el ciclo productor–exportador con empresas ancla como Westfalia Fruit, Tierra Brava e Inka Mikhuna"
  ]'::jsonb,
  '[
    {"label": "Años de trayectoria", "value": "16+"},
    {"label": "Familias beneficiadas", "value": "300+"},
    {"label": "Hectáreas de palta", "value": "1200"},
    {"label": "Hectáreas de mango", "value": "186"},
    {"label": "Exportación mango Kent 2026", "value": "200 t"},
    {"label": "Mercados destino", "value": "Europa y Asia"}
  ]'::jsonb,
  'https://images.unsplash.com/photo-1592982537447-6f2334208fb6?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
  'Activo'
),

-- 2. ADEX · Agromercado MIDAGRI
(
  'ADEX · Agromercado MIDAGRI',
  'Convenio de cooperación para incorporación de pequeños productores a la cadena agroexportadora',
  'Nacional con énfasis en Áncash, sierra y selva',
  '2026', true,
  'adex-agromercado-midagri',
  'Convenio marco firmado el 15 de febrero de 2026 entre la Asociación de Exportadores (ADEX) y Agromercado (MIDAGRI) para incorporar a pequeños agricultores y la agricultura familiar a la cadena agroexportadora, replicando el éxito de la costa peruana en la sierra y la selva. El acuerdo fue suscrito por César Tello Ramírez (presidente de ADEX) y Luis Llanos Cabanillas (jefe de Agromercado). Busca pasar del diagnóstico a la acción mediante capacitación comercial, articulación con empresarios exportadores que ya cuentan con mercados identificados, acceso a crédito, manejo de seguros, conocimiento logístico y relación con navieras. El objetivo es desarrollar al pequeño productor como un proveedor confiable del exportador, alineando su oferta a las exigencias del mercado internacional.',
  '[
    "Capacitar a organizaciones de productores en comercio exterior y logística",
    "Articular la oferta de la agricultura familiar con demandas de exportadores",
    "Facilitar acceso a crédito, seguros y relaciones con navieras",
    "Incorporar a regiones de sierra y selva a la cadena agroexportadora",
    "Generar relaciones comerciales sostenibles con planificación productiva"
  ]'::jsonb,
  '[
    {"label": "Fecha de firma", "value": "15 feb 2026"},
    {"label": "Regiones objetivo", "value": "Áncash, sierra y selva"},
    {"label": "Agroexportaciones 2025", "value": "USD 14,578 M"},
    {"label": "Cobertura costa 2025", "value": "77% del total"}
  ]'::jsonb,
  'https://images.unsplash.com/photo-1559136555-9303baea8ebd?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
  'Activo'
),

-- 3. Agromercado MIDAGRI · EDIFLOR · Formalización
(
  'Agromercado MIDAGRI',
  'Articulación comercial y formalización de productores de palta Hass',
  'Provincia del Santa · Valle del Santa · Áncash',
  '2026', true,
  'agromercado-ediflor',
  'Programa de acompañamiento técnico-comercial de Agromercado (MIDAGRI) a la Asociación de Agricultores Innovadores de Áncash (EDIFLOR), integrada por 13 productores que manejan 12 hectáreas de cultivo en la provincia del Santa. En marzo de 2026, EDIFLOR concretó su primera transacción formal: la venta de 35 toneladas de palta Hass a Peruvian Organic Farms E.I.R.L. por S/ 238,080, respaldada con comprobantes de pago autorizados por SUNAT. El acompañamiento incluyó promoción comercial, participación en ruedas de negocio, ferias especializadas, implementación de certificación Global GAP, rebranding y diseño de etiquetas para productos derivados de palta. Asimismo, se proyectó la participación de EDIFLOR en Macfrut 2026 (Italia), donde la organización logró 21 reuniones comerciales y proyectó negocios por USD 1.90 millones para palta Hass, aceite de palta virgen y aceite crudo, con compradores de Costa Rica, Italia, Países Bajos, Dubái y Tailandia.',
  '[
    "Formalizar a organizaciones de agricultura familiar con comprobantes SUNAT",
    "Implementar certificación Global GAP para acceso a mercados internacionales",
    "Fortalecer identidad comercial mediante rebranding y diseño de etiquetas",
    "Participar en ferias internacionales como Macfrut para prospección comercial",
    "Generar liquidez inmediata a productores mediante liquidaciones de compra"
  ]'::jsonb,
  '[
    {"label": "Productores organizados", "value": "13"},
    {"label": "Hectáreas cultivadas", "value": "12"},
    {"label": "Primera transacción formal", "value": "S/ 238,080"},
    {"label": "Volumen comercializado", "value": "35 t"},
    {"label": "Proyección Macfrut 2026", "value": "USD 1.90 M"},
    {"label": "Reuniones comerciales", "value": "21"}
  ]'::jsonb,
  'https://images.unsplash.com/photo-1464226184884-fa280b87c399?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
  'Activo'
),

-- 4. Antamina · TALSA · Valle Fortaleza
(
  'Antamina · TALSA',
  'Récord de exportación de palta Hass en el Valle Fortaleza',
  'Valle Fortaleza · 13 zonas productoras · Áncash',
  '2026', true,
  'antamina-talsa-valle-fortaleza',
  'Alianza estratégica entre Antamina y TALSA (Talsa Agroexport) para fortalecer el modelo agroexportador en el Valle Fortaleza. En la campaña 2026, 28 productores pasaron de exportar 24 toneladas a 170 toneladas de palta Hass, con un 92.8% de fruta exportable. El programa abarca 13 zonas productoras desde Hornillos hasta Julquillas, con 29.55 hectáreas cultivadas y un rendimiento que pasó de 6 t/ha promedio a más de 15 t/ha en campos con acompañamiento técnico. Los productores obtuvieron certificaciones Global GAP y GRASP, convirtiéndose en proveedores confiables. Se logró una venta total de S/ 687,850.36, colocando la fruta en Francia, Inglaterra, Alemania, España, Holanda y el mercado asiático. El modelo incluye contratos comerciales formales firmados con cada productor, garantizando compra a precio justo.',
  '[
    "Escalar producción exportable de 24 t a 170 t en una campaña",
    "Alcanzar 92.8% de fruta de calidad exportable",
    "Certificar productores en Global GAP y GRASP",
    "Implementar contratos comerciales formales con precio justo",
    "Desarrollar agricultura sostenible con enfoque de equidad de género"
  ]'::jsonb,
  '[
    {"label": "Crecimiento exportación", "value": "24 t → 170 t"},
    {"label": "Rendimiento por ha", "value": "6 → 15+ t/ha"},
    {"label": "Venta total", "value": "S/ 687,850"},
    {"label": "Productores certificados", "value": "28"},
    {"label": "Zonas productoras", "value": "13"},
    {"label": "Mercados destino", "value": "Europa y Asia"}
  ]'::jsonb,
  'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
  'Activo'
),

-- 5. ADEX · PROMPERÚ · Super Foods Asia
(
  'ADEX · PROMPERÚ',
  'Promoción de superalimentos peruanos en Asia · Seoul Food 2026',
  'Corea del Sur · Mercados de Asia y Oceanía',
  '2026', true,
  'adex-promperu-seoul-food-2026',
  'Alianza entre la Asociación de Exportadores (ADEX) y la Comisión de Promoción del Perú para la Exportación y el Turismo (PROMPERÚ) para la promoción de la oferta agroexportable peruana en Asia, con participación en Seoul Food & Hotel 2026 (9–12 junio, Goyang, Corea del Sur). La delegación peruana de 11 empresas, bajo la marca Super Foods Peru, presentó frutas congeladas IQF, pulpas, conservas, aceites, proteínas vegetales y granos andinos. Se proyectaron negocios por aproximadamente USD 18.72 millones para los próximos 12 meses, superando en 36% los USD 13.76 millones de 2025. Empresas ancashinas como Agrícola y Ganadera Chavín de Huántar (AG Chavín) participaron con frutas IQF y deshidratadas. Las exportaciones peruanas a Corea del Sur crecieron 56.14% en 2025, alcanzando USD 529 millones, destacando palta (USD 19.13 millones, +40.06%) y uvas frescas (USD 16.53 millones).',
  '[
    "Posicionar superalimentos peruanos en el mercado coreano",
    "Promover frutas congeladas IQF, ingredientes funcionales y granos andinos",
    "Fortalecer la presencia de empresas de regiones como Áncash en Asia",
    "Ampliar exportaciones de alimentos procesados con valor agregado",
    "Consolidar relaciones comerciales con compradores e importadores asiáticos"
  ]'::jsonb,
  '[
    {"label": "Proyección de negocios", "value": "USD 18.72 M"},
    {"label": "Crecimiento vs 2025", "value": "+36%"},
    {"label": "Empresas participantes", "value": "11"},
    {"label": "Exportaciones a Corea 2025", "value": "USD 529 M"},
    {"label": "Crecimiento agro a Corea", "value": "+56.14%"},
    {"label": "Feria", "value": "Seoul Food 2026"}
  ]'::jsonb,
  'https://images.unsplash.com/photo-1535320903710-d993d3d77d29?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
  'Activo'
),

-- 6. SENASA · MIDAGRI · Acceso a Mercados
(
  'SENASA · MIDAGRI',
  'Plan de Acceso a Mercados Internacionales y certificación fitosanitaria',
  'Nacional · énfasis en Áncash y regiones agroexportadoras',
  '2026', true,
  'senasa-midagri-accesos',
  'Trabajo articulado entre SENASA, MIDAGRI, MINCETUR, PROMPERÚ, ADEX y AGAP para la apertura de nuevos mercados para productos agrícolas peruanos. En 2026 se priorizan las gestiones para el ingreso de palta fresca a Filipinas, uva de mesa a Israel, arándanos a Indonesia, Bolivia y Nueva Zelanda, granada a Taiwán, China y Tailandia, y aguaymanto a Estados Unidos. Del 2020 al 2024, SENASA concretó el acceso de 56 productos vegetales, incluyendo uva a Japón, palta a Malasia y Corea del Sur, cítricos a Brasil, Uruguay, Nueva Zelanda e India, y frutas congeladas a China. Para Áncash, estos accesos son estratégicos pues permiten a productores de palta, mango, arándanos y uva de los valles de Huarmey, Santa y Fortaleza diversificar destinos de exportación.',
  '[
    "Gestionar apertura de nuevos mercados para productos priorizados",
    "Agilizar protocolos fitosanitarios con países destino",
    "Fortalecer la certificación digital y trazabilidad blockchain",
    "Capacitar a productores en requisitos fitosanitarios internacionales",
    "Reducir tiempos de emisión de certificados de exportación"
  ]'::jsonb,
  '[
    {"label": "Nuevos accesos 2020–2024", "value": "56 productos"},
    {"label": "Países en gestión 2026", "value": "12"},
    {"label": "Palta — Filipinas", "value": "En gestión"},
    {"label": "Arándanos — Indonesia/NZ", "value": "En gestión"},
    {"label": "Uva — Israel", "value": "En gestión"}
  ]'::jsonb,
  'https://images.unsplash.com/photo-1551288049-bebda4e38f71?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
  'En progreso'
),

-- 7. ComexPerú · MIDAGRI · Palta Hass Europa
(
  'ComexPerú · MIDAGRI',
  'Posicionamiento de la Palta Hass peruana en el mercado europeo',
  'Europa · Alemania, Francia, Países Bajos, Reino Unido, España',
  '2026', true,
  'comexperu-midagri-palta-europa',
  'Iniciativa conjunta de la Sociedad de Comercio Exterior del Perú (ComexPerú) y el Ministerio de Desarrollo Agrario y Riego (MIDAGRI) para consolidar y expandir la participación de la Palta Hass peruana en el mercado europeo. A través de campañas de marketing directo a consumidores, supermercados y distribuidores, el proyecto resalta las propiedades nutricionales, la calidad y las certificaciones sostenibles de las paltas de valles andinos, incluyendo los de Áncash. Las agroexportaciones peruanas superarían los USD 16,000 millones en 2026 según proyecciones de MIDAGRI y ADEX, con la palta Hass como uno de los principales motores de crecimiento. En Q2 2026, la palta Hass lideró las exportaciones con 800 mil toneladas y un crecimiento del 12%.',
  '[
    "Aumentar participación de mercado en Alemania, Francia y Países Bajos",
    "Campaña publicitaria unificada Peruvian Hass para el consumidor europeo",
    "Promover certificaciones Fair Trade, Orgánico y Global GAP",
    "Asesorar a productores en requisitos de la normativa europea",
    "Vincular a productores ancashinos con importadores europeos"
  ]'::jsonb,
  '[
    {"label": "Proyección agroexportaciones 2026", "value": "USD 16,000 M+"},
    {"label": "Palta Hass Q2 2026", "value": "800 mil t"},
    {"label": "Crecimiento palta", "value": "+12%"},
    {"label": "Mercados objetivo", "value": "Alemania, Francia, Países Bajos, UK"},
    {"label": "Inversión conjunta", "value": "USD 2.5 M"}
  ]'::jsonb,
  'https://images.unsplash.com/photo-1519999482648-25049ddd37b1?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
  'Activo'
),

-- 8. PROMPERÚ · MINCETUR · Promo Asia Oceanía
(
  'PROMPERÚ · MINCETUR',
  'Promo Asia y Oceanía · articulación con gremios para internacionalización',
  'Asia, Oceanía y mercados estratégicos',
  '2026', true,
  'promperu-mincetur-promo-asia-oceania',
  'Estrategia articulada entre PROMPERÚ y MINCETUR para fortalecer la presencia de las empresas peruanas en los mercados de Asia y Oceanía. A través de reuniones estratégicas (31 mar – 5 abr 2026) entre los Consejeros Económicos Comerciales (CEC) de la región y los principales gremios empresariales —ADEX, SNI, AGAP, CCL— se analizaron oportunidades comerciales en Australia, India, Corea del Sur, Japón, China, Hong Kong, Taiwán, Emiratos Árabes Unidos y Tailandia. Para la agroexportación ancashina, esta articulación es vital pues abre rutas comerciales para productos como palta Hass, mango, arándanos y granos andinos producidos en los valles de la región. PROMPERÚ cuenta con 30 Oficinas Comerciales en el Exterior (OCEX) que cubren 53 mercados internacionales.',
  '[
    "Articular oferta exportable peruana con demanda en Asia y Oceanía",
    "Identificar oportunidades para productos ancashinos en mercados asiáticos",
    "Fortalecer la red de OCEX para promoción comercial",
    "Facilitar la participación de pymes en ferias internacionales",
    "Diversificar destinos de exportación más allá de los mercados tradicionales"
  ]'::jsonb,
  '[
    {"label": "Mercados cubiertos", "value": "53 países"},
    {"label": "Oficinas OCEX", "value": "30"},
    {"label": "Gremios articulados", "value": "ADEX, SNI, AGAP, CCL"},
    {"label": "Países priorizados Asia", "value": "9"},
    {"label": "Crecimiento agro a Corea", "value": "+56%"}
  ]'::jsonb,
  'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
  'Activo'
);
