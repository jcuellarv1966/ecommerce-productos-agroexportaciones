-- ============================================================
-- MIGRACIÓN 45: Poblar noticias del sector agroexportador de
--               Áncash con 12 noticias reales (complementa las 6
--               existentes con 6 adicionales)
-- ============================================================

-- Las primeras 6 noticias (n1-n6) ya fueron insertadas en el
-- seed original de create_news_table.sql. Insertamos 6 adicionales.

INSERT INTO public.news (id, slug, title, summary, body, category, date, author, image, fallback, featured) VALUES

  -- n7: Ancash líder nacional en palta orgánica
  (
    'n7',
    'ancash-lider-nacional-palta-organica-15-millones',
    'Áncash se consolida como la principal región exportadora de palta orgánica del Perú',
    'Con exportaciones que superan los USD 15.8 millones al cierre de 2025, la agroindustria de palta orgánica ancashina se ratifica como motor económico sostenible, con envíos a Europa y Norteamérica.',
    'Con un valor de exportación que ya supera los USD 15.8 millones antes del cierre de 2025, la agroindustria de palta orgánica se consolida como uno de los motores económicos más relevantes de Áncash, destacando por la generación de empleo, divisas y la apuesta por un modelo sostenible de agricultura.\n\nLa región concentra la mayor producción nacional de palta orgánica certificada, con más de 1,200 hectáreas distribuidas en los valles de Casma, Huarmey, Santa, Fortaleza y el Callejón de Huaylas. Los productores asociados en cooperativas como PURIFOR, Ediflor y Río Allmay han logrado certificaciones Global GAP, Rainforest Alliance, LEAF Marque y USDA Organic, requisitos indispensables para los mercados de Europa y Norteamérica.\n\nEl principal mercado de destino es Países Bajos, con el 43% del volumen exportado, seguido de Reino Unido, España y Alemania. La palta orgánica ancashina alcanza precios premium de hasta USD 4.50/kg FOB, entre 30% y 50% por encima de la palta convencional, lo que representa ingresos significativamente mayores para los pequeños productores de la agricultura familiar.\n\nEl Midagri, a través de Sierra y Selva Exportadora, impulsa el programa ProPalta que brinda asistencia técnica a más de 2,000 familias productoras en Áncash y regiones vecinas, con el objetivo de certificar 100 hectáreas adicionales en Global GAP durante 2026. SENASA Áncash, por su parte, mantiene un programa de vigilancia fitosanitaria permanente en las zonas productoras de palta orgánica.',
    'Mercado',
    '2026-06-15',
    'Redacción · Fuente SENASA / AgroPerú',
    'https://images.unsplash.com/photo-1528825871115-3581a5387919?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=80',
    false
  ),

  -- n8: SENASA abre 19 nuevos mercados
  (
    'n8',
    'senasa-19-nuevos-mercados-2026',
    'MIDAGRI: Perú logra 19 nuevos accesos sanitarios para productos agropecuarios en primeros cuatro meses de 2026',
    'SENASA concretó accesos para banano, limón, cítricos, miel de abeja y carne avícola hacia Argentina, Chile, Singapur y otros mercados. Áncash se beneficiará con nuevas ventanas para arándano, palta y mango.',
    'El Ministerio de Desarrollo Agrario y Riego (MIDAGRI), a través del Servicio Nacional de Sanidad Agraria (SENASA), logró concretar 19 nuevos accesos sanitarios y fitosanitarios para productos agropecuarios peruanos en mercados internacionales durante los primeros cuatro meses de 2026.\n\nEntre los accesos logrados para productos de origen vegetal destacan el ingreso del banano al mercado de Argentina; del limón sutil y Tahití a Chile; de los cítricos peruanos a Venezuela; de los granos de chía a Malasia; de plantas de arándanos a Brasil; de wax flower a Costa Rica; y de plantas de cítricos a Paraguay.\n\nEn el ámbito pecuario, el SENASA logró el ingreso de miel de abeja a Paraguay y la autorización sanitaria para exportar productos cárnicos de aves y porcinos hacia Singapur, uno de los mercados más competitivos de Asia. También se habilitó la exportación de huevos fértiles de gallina y de pava, así como pollos y pavos reproductores de un día hacia Ecuador; alimentos para mascotas a Guatemala y Argentina; y semen y embriones equinos congelados hacia Argentina.\n\nPara la región Áncash, estos nuevos accesos representan oportunidades concretas: el fortalecimiento de la certificación fitosanitaria para arándanos (que ya exporta 21,829 toneladas anuales), palta Hass y mango Kent. SENASA Áncash viene coordinando con las cooperativas PURIFOR, Ediflor, Asociación Valle de Casma y Frutos del Pacífico para alinear sus protocolos de certificación con los nuevos requisitos de los mercados habilitados.\n\nSENASA continúa impulsando negociaciones sanitarias con China, Japón, Vietnam, Chile, Cuba, Taiwán y Nueva Zelanda para seguir ampliando la oferta exportable peruana.',
    'Regulación',
    '2026-05-22',
    'Redacción · Fuente ANDINA / SENASA',
    'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1502741338009-cac2772e18bc?auto=format&fit=crop&w=1200&q=80',
    true
  ),

  -- n9: Valle Fortaleza exporta 327 toneladas de palta Hass (Antamina)
  (
    'n9',
    'valle-fortaleza-327-toneladas-palta-hass-antamina',
    'Valle Fortaleza exporta 327 toneladas de palta Hass de calidad internacional con apoyo de Antamina',
    'La campaña agroexportadora 2026 cerró con resultados históricos: 382 toneladas producidas en 35 hectáreas, con 327 t exportadas a Reino Unido, Holanda y España. Productores obtuvieron 4 certificaciones internacionales.',
    'La campaña agroexportadora de palta Hass 2026 cerró con resultados históricos para el Valle Fortaleza, en Áncash, consolidando un modelo de desarrollo productivo basado en la articulación entre productores, asistencia técnica y acceso a mercados. Gracias al trabajo conjunto entre Compañía Minera Antamina, las empresas TALSA y Ayni, y 48 productores de 14 sectores productivos del valle, se exportaron 327 toneladas de palta Hass de primera calidad, reafirmando el posicionamiento del territorio en exigentes mercados internacionales.\n\nDurante la campaña 2026 se alcanzó una producción total de 382 toneladas de palta Hass en 35 hectáreas, de las cuales algunos productores alcanzaron rendimientos históricos de hasta 20 toneladas por hectárea, uno de los indicadores que refleja la mejora progresiva en el manejo técnico de los cultivos. Asimismo, los productores obtuvieron cuatro certificaciones internacionales: GLOBAL GAP, GRASP, Rainforest Alliance y LEAF Marque.\n\nEste proyecto es un ejemplo de modelo multiactor entre Antamina (financiamiento y confianza), TALSA (soporte técnico), Ayni (operación comercial), SENASA (sanidad vegetal) y los productores de palta Hass del Valle Fortaleza. Por tercer año consecutivo se concretaron exportaciones a mercados de Reino Unido, Holanda y España. Como resultado, los productores obtuvieron ingresos directos por S/ 1,276,805.12, contribuyendo al fortalecimiento de la economía familiar.\n\nLos productores han pasado de considerar la chacra como una actividad de manejo tradicional a gestionarla como un negocio agrícola orientado a la productividad, la calidad y la sostenibilidad, invirtiendo en costos de producción y certificación para competir en mercados internacionales.',
    'Mercado',
    '2026-06-17',
    'Comunicaciones · Fuente Antamina',
    'https://images.unsplash.com/photo-1601039641847-7857b994d704?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1519162808019-7de1683fa2ad?auto=format&fit=crop&w=1200&q=80',
    true
  ),

  -- n10: Áncash quinto departamento en exportaciones 2025
  (
    'n10',
    'ancash-quinto-departamento-exportaciones-2025',
    'Áncash fue el quinto departamento con las mayores exportaciones del Perú en 2025, según ComexPerú',
    'Con envíos por US$ 6,738 millones, Áncash se ubicó detrás de Lima, Ica, Arequipa y Moquegua. El sector agropecuario no tradicional aportó US$ 352 millones liderado por arándanos frescos.',
    'Al cierre de 2025, el departamento de Áncash se ubicó en el quinto lugar del ranking nacional de exportaciones, al concretar envíos por US$ 6,738 millones, un alza del 8.6% respecto al 2024, según datos de la Sunat consignados por ComexPerú.\n\nLa cifra representó el 7.5% del total de las exportaciones peruanas del año pasado, cuando alcanzaron los US$ 90,082 millones. Con este resultado, Áncash se posicionó solo por detrás de Lima (US$ 14,163 millones), Ica (US$ 8,423 millones), Arequipa (US$ 8,073 millones) y Moquegua (US$ 6,817 millones).\n\nEl resultado del departamento fue impulsado principalmente por las exportaciones tradicionales, que llegaron a US$ 6,254 millones —casi el 93% de los envíos de la región— explicadas por el sector minero (US$ 5,584 millones). Las exportaciones no tradicionales acumularon US$ 484 millones, sustentadas por el sector agropecuario con envíos por US$ 352 millones.\n\nEn el sector no tradicional, las exportaciones de Áncash fueron lideradas por los arándanos frescos, con US$ 103 millones (+1.9%). El principal mercado de destino fue China, con US$ 4,774 millones (+10.6%), seguido de España (US$ 226 millones, +25.4%) y Alemania (US$ 212 millones, +79.8%). Para 2026, las proyecciones del sector agroexportador ancashino apuntan a superar los US$ 400 millones en agroexportaciones no tradicionales, impulsadas por la entrada en producción de nuevas plantaciones de palta y arándano.',
    'Informe',
    '2026-03-04',
    'Analítica · Fuente ComexPerú / SUNAT',
    'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?auto=format&fit=crop&w=1200&q=80',
    false
  ),

  -- n11: Arándanos Áncash campaña 2025/2026
  (
    'n11',
    'arandanos-ancash-crece-20-porciento-campana-2025-2026',
    'Áncash exportó 21,829 toneladas de arándanos en la campaña 2025/2026, un crecimiento del 20.2%',
    'La región se consolida como el cuarto productor nacional de arándanos detrás de La Libertad, Lambayeque e Ica. El crecimiento emergente responde a nuevas plantaciones en Casma, Huarmey y el Santa.',
    'En la campaña 2025/2026 (del 1 de mayo de 2025 al 18 de abril de 2026), las exportaciones de arándanos frescos de Perú alcanzaron los 380,264,965 kilos, mostrando un crecimiento de +21.49% frente a la campaña anterior, según informó la consultora Inform@cción.\n\nÁncash exportó 21,829,956 kilos de arándanos frescos en el periodo, registrando un crecimiento de +20.20% frente a los 18,160,789 kilos de la campaña 2024/2025. Con este volumen, la región se consolidó como el cuarto productor nacional, detrás de La Libertad (189,694,504 kg, +17.45%), Lambayeque (89,526,992 kg, +27.65%) e Ica (50,356,177 kg, +47.85%).\n\nEl crecimiento ancashino se sustenta en la expansión de nuevas plantaciones en los valles de Casma, Huarmey y Santa, donde empresas agroexportadoras y pequeños productores asociativos han incorporado variedades de alta demanda como Ventura, Biloxi, Emerald y Magica. La entrada en producción de estas nuevas áreas —más de 400 hectáreas incorporadas en los últimos dos años— explica el dinamismo del sector.\n\nEl principal destino de los arándanos ancashinos es Estados Unidos (46% del volumen), seguido de Países Bajos (25%), China (11%) y Reino Unido (5%). Para la campaña 2026/2027, se proyecta que Áncash supere las 25,000 toneladas, impulsada por la maduración de plantaciones jóvenes y la mejora en rendimientos impulsada por programas de asistencia técnica de SENASA, CITE Agroindustrial y Cedepas Norte.\n\nEl Perú se consolida como el mayor exportador mundial de arándanos, con envíos que superaron los US$ 2,400 millones en 2025 y presencia en 66 mercados internacionales.',
    'Mercado',
    '2026-04-30',
    'Redacción · Fuente Inform@cción / Agraria.pe',
    'https://images.unsplash.com/photo-1507004869091-40e40cbf4f3b?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1494412574643-ff11b0a5c1c3?auto=format&fit=crop&w=1200&q=80',
    false
  ),

  -- n12: Productores de Áncash ingresan al mercado formal con venta de palta
  (
    'n12',
    'productores-ancash-mercado-formal-palta-agromercado',
    'Productores de Áncash ingresan al mercado formal con venta de palta por S/ 238 mil articulada por Agromercado MIDAGRI',
    'Trece productores de la Asociación Ediflor (provincia del Santa) concretaron su primera exportación formal a Países Bajos por 35 toneladas, con asistencia técnica de Agromercado MIDAGRI y certificación Global GAP en proceso.',
    'La Asociación Ediflor, integrada por 13 productores que manejan 12 hectáreas de cultivo de palta en la provincia del Santa (Áncash), ingresó al mercado formal de exportación con una venta de palta Hass por S/ 238,000, articulada por Agromercado, programa del Ministerio de Desarrollo Agrario y Riego (MIDAGRI) que brinda asistencia en promoción comercial, participación en ruedas de negocio y ferias especializadas.\n\nEl hito representa un paso significativo para la agricultura familiar ancashina: por primera vez, estos pequeños productores acceden al canal de exportación directa, con un envío de 35 toneladas de palta Hass con destino a Países Bajos. La operación fue posible gracias al acompañamiento técnico de Agromercado, que facilitó la vinculación con el comprador internacional y la implementación de la certificación Global GAP, requisito fundamental para el mercado europeo.\n\nDesde 2025, Agromercado brinda asistencia a Ediflor en promoción comercial, participación en ruedas de negocios y ferias especializadas, así como en la implementación de sistemas de trazabilidad y buenas prácticas agrícolas. La asociación también recibió capacitación en manejo integrado de plagas por parte de SENASA Áncash y asistencia técnica en poscosecha y empaque del CITE Agroindustrial.\n\nEste caso se suma a otras experiencias exitosas de inclusión comercial en Áncash, como la Cooperativa PURIFOR (Valle Fortaleza) que pasó de 0 a 350 toneladas exportadas en tres campañas, y la Asociación Río Allmay (Marco, Huaylas), que diversificó su producción hacia aceite de palta con el sello de Agricultura Familiar del MIDAGRI.',
    'Mercado',
    '2026-03-25',
    'Redacción · Fuente MIDAGRI Agromercado',
    'https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=80',
    true
  )

ON CONFLICT (id) DO UPDATE SET
  slug        = EXCLUDED.slug,
  title       = EXCLUDED.title,
  summary     = EXCLUDED.summary,
  body        = EXCLUDED.body,
  category    = EXCLUDED.category,
  date        = EXCLUDED.date,
  author      = EXCLUDED.author,
  image       = EXCLUDED.image,
  fallback    = EXCLUDED.fallback,
  featured    = EXCLUDED.featured,
  updated_at  = now();
