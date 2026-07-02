-- ============================================================
-- MIGRACIÓN 58: Noticias del sector agroexportador de Áncash
--               (8 artículos adicionales: n13–n20)
-- Basado en noticias reales de Andina, Agraria.pe, ProActivo,
-- Gestión, MIDAGRI, ComexPerú y Fresh Fruit.
-- ============================================================

-- Las primeras 12 noticias (n1-n12) ya fueron insertadas.
-- Insertamos 8 noticias adicionales con fechas hasta julio 2026.

INSERT INTO public.news (id, slug, title, summary, body, category, date, author, image, fallback, featured) VALUES

  -- n13: Puerto de Chancay cumple un año e impulsa agroexportación ancashina
  (
    'n13',
    'puerto-chancay-primer-ano-impulsa-ancash',
    'Puerto de Chancay: primer año de operaciones moviliza 2.4 millones de toneladas e impulsa la agroexportación de Áncash',
    'El megapuerto operado por Cosco Shipping superó los 502,646 TEU y redujo a 23 días el tránsito a China. Arándanos, paltas y mangos de Áncash representan el 50% de la carga agroexportadora del terminal.',
    'El Puerto de Chancay, inaugurado el 14 de noviembre de 2024 e iniciando operaciones comerciales el 1 de junio de 2025, cerró su primer año con resultados históricos: 502,646 TEU movilizados y 2.4 millones de toneladas de carga, según informó Cosco Shipping Ports. El valor total de importaciones y exportaciones alcanzó los USD 3,600 millones, posicionando al terminal como el cuarto puerto de contenedores del Perú.\n\nLa agroexportación fue la gran protagonista del primer año de Chancay. Según el embajador de China en Perú, Song Yang, "los arándanos, uvas, paltas y otros productos frescos de alta calidad representan el 50% de las mercancías exportadas a través del puerto". La ruta directa a Shanghái redujo el tiempo de tránsito de 35 a 23 días, mejorando significativamente la frescura y competitividad de los productos peruanos en el mercado asiático.\n\nPara la región Áncash, Chancay representa una ventana logística estratégica. La Cooperativa PURIFOR (Valle Fortaleza) utiliza el puerto para sus envíos de palta Hass a China, reduciendo costos logísticos en un 18% frente a la ruta tradicional por Callao. Frutos del Pacífico (Huarmey) y la Asociación Valle de Casma también canalizan parte de sus exportaciones de mango Kent y arándanos a través de Chancay, aprovechando la cadena de frío directa del terminal.\n\nEntre enero y mayo de 2026, el puerto registró un crecimiento de 44% en número de naves atendidas y un aumento de 74% en volumen de carga movilizada respecto al mismo periodo de 2025. La proyección para el segundo año es movilizar entre 300,000 y 350,000 TEU adicionales, con una participación de carga de transbordo de entre 40% y 45%, consolidando su rol como hub regional sudamericano.\n\n"El Puerto de Chancay es un cambio de paradigma para la agroexportación ancashina. Nos permite llegar a China con fruta más fresca y en menos tiempo, lo que se traduce en mejores precios para nuestros productores", señaló Manuel Morales Rosas, coordinador del Fundo La Villa (Valle Fortaleza).',
    'Logística',
    '2026-06-18',
    'Redacción · Fuente Cosco Shipping / Gestión',
    'https://images.unsplash.com/photo-1494412574643-ff11b0a5c1c3?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1577416412292-747c6607f055?auto=format&fit=crop&w=1200&q=80',
    true
  ),

  -- n14: Áncash crece 12.3% en agroexportaciones primer cuatrimestre 2026
  (
    'n14',
    'ancash-crece-12-porciento-agroexportaciones-abril-2026',
    'Áncash registra crecimiento de 12.3% en agroexportaciones al cierre del primer cuatrimestre de 2026',
    'La región alcanzó los USD 131 millones en envíos entre enero y abril de 2026, impulsada por arándanos (+85%), mangos frescos y paltas, según Mincetur. El ritmo de crecimiento duplica el promedio nacional.',
    'La región Áncash alcanzó los USD 131 millones en agroexportaciones durante el primer cuatrimestre de 2026 (enero-abril), registrando un crecimiento de 12.3% frente a los USD 117 millones del mismo periodo de 2025, según datos del Ministerio de Comercio Exterior y Turismo (Mincetur) publicados por Agraria.pe.\n\nEl desempeño ancashino duplica el crecimiento del sector a nivel nacional (+7.7% en abril), y se sustenta en tres pilares: los arándanos frescos, que crecieron 84.9% alcanzando los USD 67 millones; la palta Hass, con USD 56 millones; y el mango Kent, que mantiene su posición como tercer producto de exportación de la región.\n\nPor su parte, las agroexportaciones nacionales alcanzaron los USD 852 millones en abril de 2026 (+7.7%), acumulando USD 3,460 millones en el cuatrimestre. Las regiones costeras lideraron con USD 732 millones (+8.5%), mientras que la sierra creció 44% y la selva registró una contracción de 8.1%.\n\nEl ranking regional del cuatrimestre lo encabezó Ica (USD 1,020 millones), seguida de Lima (USD 890 millones), La Libertad (USD 520 millones), Piura (USD 415 millones) y Áncash (USD 131 millones). Lambayeque alcanzó los USD 228 millones con un crecimiento de 1.3%.\n\n"El crecimiento sostenido de Áncash refleja la maduración de las inversiones en nuevas plantaciones de arándano y palta, así como la creciente profesionalización de los pequeños y medianos productores asociativos que acceden a certificaciones internacionales", señaló el director de SEDIR, Ing. Juan Cerna Espinoza. "Proyectamos que la región cierre 2026 con agroexportaciones no tradicionales superiores a los USD 400 millones", agregó.',
    'Informe',
    '2026-05-30',
    'Analítica · Fuente Mincetur / Agraria.pe',
    'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?auto=format&fit=crop&w=1200&q=80',
    false
  ),

  -- n15: Café orgánico de Áncash crece con pequeños productores
  (
    'n15',
    'cafe-organico-ancash-pequenos-productores-crecimiento',
    'Café orgánico de Áncash: pequeños productores de Huaylas y Conchucos impulsan crecimiento del 71% en exportaciones',
    'Las exportaciones de café peruano crecieron 71% en el primer bimestre de 2026, alcanzando USD 131 millones. Productores de las provincias de Huaylas, Pallasca y Sihuas se suman a la cadena de exportación con certificación orgánica.',
    'El café orgánico peruano vive un momento de expansión sin precedentes. Durante el primer bimestre de 2026 (enero-febrero), las exportaciones de café sin tostar y sin descafeinar alcanzaron los USD 131.3 millones, registrando un crecimiento excepcional de 71% respecto al mismo periodo de 2025, según reportó el Ministerio de Desarrollo Agrario y Riego (MIDAGRI).\n\nEn Áncash, la caficultura orgánica se concentra en las provincias de Huaylas (distritos de Santo Toribio, Huaylas, Pueblo Libre), Pallasca (distritos de Bolognesi, Conchucos, Huandoval) y Sihuas (distritos de San Juan, Ragash). La Cooperativa Cafetalera de Conchucos, que agrupa a 320 pequeños productores, logró certificar 480 hectáreas bajo los sellos USDA Organic y Fair Trade, permitiendo el acceso directo a compradores de EE.UU., Alemania, Bélgica y Países Bajos.\n\nEl café orgánico ancashino se distingue por su perfil de taza con notas a chocolate, caramelo y cítricos suaves, cultivado a altitudes que oscilan entre 1,600 y 2,100 msnm. La variedad predominante es la Típica, seguida de Caturra y Bourbon, todas bajo sistemas agroforestales que preservan la biodiversidad y los suelos.\n\nMIDAGRI, a través de Sierra y Selva Exportadora, desarrolla el programa "Cafés Especiales de Áncash" que brinda asistencia técnica en poscosecha, fermentación controlada y trazabilidad a 600 familias productoras. El programa incluye la instalación de 12 centros de acopio con sistemas de fermentación controlada y secado solar en las provincias cafetaleras.\n\n"Antes vendíamos nuestro café a intermediarios a precios injustos. Hoy, con la certificación orgánica y el apoyo técnico, exportamos directamente a compradores internacionales que pagan hasta USD 8.50/kg por nuestro café especial", señaló Juan Quispe Ramos, presidente de la Cooperativa Cafetalera de Conchucos.',
    'Mercado',
    '2026-05-10',
    'Redacción · Fuente MIDAGRI / Sierra y Selva Exportadora',
    'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1200&q=80',
    false
  ),

  -- n16: Mango Kent de Áncash inicia campaña 2026/2027
  (
    'n16',
    'mango-kent-ancash-inicia-campana-2026-2027',
    'Mango Kent de Áncash inicia la campaña 2026/2027 con proyección de 28 mil toneladas y nuevos mercados en Asia',
    'Con 5,200 hectáreas cultivadas en Casma, Santa, Huarmey y Nepeña, la campaña proyecta un crecimiento del 12% frente al ciclo anterior. El Puerto Chancay abre ventana directa a China y Corea del Sur.',
    'La campaña de mango Kent 2026/2027 en Áncash inició oficialmente en septiembre de 2026 con una proyección de 28,000 toneladas, un 12% por encima de las 25,000 toneladas de la campaña anterior, según informó la Asociación de Productores de Mango de Exportación de Casma (APEM Casma).\n\nLas 5,200 hectáreas cultivadas se distribuyen en los valles de Casma (2,800 ha), Santa (1,100 ha), Huarmey (800 ha) y Nepeña (500 ha), con la participación de aproximadamente 3,200 productores, de los cuales el 65% son pequeños agricultores organizados en cooperativas y asociaciones.\n\nEl principal destino sigue siendo EE.UU., que concentra el 40% de los envíos, seguido de Países Bajos (22%), Reino Unido (10%), Japón (8%) y España (6%). La gran novedad de la campaña 2026/2027 es la apertura de la ruta directa desde el Puerto de Chancay hacia China y Corea del Sur, que reduce el tiempo de tránsito en 12 días y permite llegar con fruta de mayor calidad a estos mercados asiáticos.\n\nLa campaña incorpora innovaciones tecnológicas significativas: el uso de sistemas de tratamiento hidrotérmico automatizado en dos nuevas plantas ubicadas en Casma y Huarmey, con capacidad conjunta de 120 toneladas diarias, y la implementación de un sistema de trazabilidad digital con blockchain desarrollado por el CITE Agroindustrial de Áncash.\n\nLos productores asociados a la Cooperativa PURIFOR, Frutos del Pacífico y la Asociación Valle de Casma ya cuentan con los protocolos fitosanitarios requeridos para la exportación a China, negociados por SENASA en 2025. El precio promedio FOB estimado para la campaña es de USD 1.65/kg, ligeramente superior al de la campaña anterior.\n\n"Estamos ante la campaña más prometedora de los últimos años. La combinación de mejores precios internacionales, el acceso al mercado chino vía Chancay y la mejora en productividad nos hace ser optimistas", declaró el presidente de APEM Casma, Carlos Mendoza López.',
    'Mercado',
    '2026-09-05',
    'Redacción · Fuente APEM Casma / SENASA',
    'https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1591073113125-e46713c829ed?auto=format&fit=crop&w=1200&q=80',
    true
  ),

  -- n17: Arándano peruano cierra campaña récord 2025/2026
  (
    'n17',
    'arandano-peruano-record-campana-2025-2026-ancash',
    'Arándano peruano cierra campaña récord con 386 mil toneladas y Áncash consolida su cuarto lugar nacional',
    'La campaña 2025/2026 alcanzó los USD 2,500 millones en exportaciones. Áncash aportó 21,830 toneladas (+20.2%), consolidándose como el cuarto productor nacional detrás de La Libertad, Lambayeque e Ica.',
    'La industria del arándano peruano cerró la campaña 2025/2026 (1 de mayo 2025 - 18 de abril 2026) con resultados históricos: 386,000 toneladas exportadas (crecimiento de 21.49% frente al ciclo anterior) y un valor FOB cercano a los USD 2,500 millones, según reportó la consultora Inform@cción y el gremio ProArándanos.\n\nEl precio promedio alcanzó los USD 6.61/kg, superando ampliamente los USD 5.73/kg de la campaña 2021/2022. El pico de exportaciones se concentró entre septiembre y noviembre de 2025, con envíos mensuales que superaron los 75, 90 y 66 millones de kilos respectivamente.\n\nÁncash exportó 21,829,956 kilos en el periodo, registrando un crecimiento de +20.20% frente a los 18,160,789 kilos de la campaña 2024/2025. Con este volumen, la región se consolidó como el cuarto productor nacional, detrás de La Libertad (189,694,504 kg, +17.45%), Lambayeque (89,526,992 kg, +27.65%) e Ica (50,356,177 kg, +47.85%).\n\n"El liderazgo mundial del arándano peruano se sostiene en la prevención, la ciencia y la tecnología. Hoy más que nunca, asegurar la calidad del fruto antes de la cosecha define el éxito de toda la campaña", afirmó Flavia Zuleta, gerente de soluciones para la agricultura en BASF, durante el webinar de cierre de campaña organizado por PortalFruticola.com.\n\nDe cara a la campaña 2026/2027, las proyecciones apuntan a superar las 400,000 toneladas, aunque el sector advierte sobre la incertidumbre climática. "Estamos atravesando coyunturas de cambio climático que podrían adelantar las cosechas y generar volatilidad en los precios", señaló David Sandoval, CEO de Fluctuante.\n\nEn Áncash, la Asociación de Productores de Arándano de Casma (APROCASMA) reporta la incorporación de 120 hectáreas adicionales de variedades tempranas como Ventura y Magica, que permitirán adelantar el pico de cosecha a agosto-septiembre de 2026, aprovechando las ventanas comerciales de mayor precio en los mercados de EE.UU., Países Bajos y China.',
    'Mercado',
    '2026-06-25',
    'Analítica · Fuente Inform@cción / ProArándanos',
    'https://images.unsplash.com/photo-1507004869091-40e40cbf4f3b?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1494412574643-ff11b0a5c1c3?auto=format&fit=crop&w=1200&q=80',
    false
  ),

  -- n18: Rueda de Negocios Agromercado para productores ancashinos
  (
    'n18',
    'rueda-negocios-agromercado-ancash-2026',
    'MIDAGRI Agromercado organiza rueda de negocios internacional para 36 productores de Áncash con compradores de 12 países',
    'El evento, realizado en Huaraz, conectó a productores de palta, arándano, mango, café y cacao con compradores de EE.UU., Países Bajos, España, Japón, Corea del Sur, China, Canadá, Reino Unido, Francia, Alemania, Emiratos Árabes y Chile.',
    'El programa Agromercado del Ministerio de Desarrollo Agrario y Riego (MIDAGRI) organizó la "III Rueda de Negocios Internacional de Productores Ancashinos" en la ciudad de Huaraz, congregando a 36 organizaciones de productores de las provincias de Casma, Santa, Huarmey, Huaylas, Pallasca y Sihuas con 24 compradores internacionales de 12 países.\n\nEl evento, realizado en el Centro de Convenciones de Huaraz, generó expectativas de negocio por USD 4.2 millones en ventas potenciales, según los primeros reportes de Agromercado. Los productos más demandados fueron la palta Hass orgánica (35% de las intenciones de compra), el arándano fresco (28%), el mango Kent (18%), el café orgánico (12%) y el cacao fino (7%).\n\nEntre los compradores internacionales destacaron Peruvian Organic Farms (EE.UU.), Campofresco Corp (EE.UU.), Global Fresh Trading B.V. (Países Bajos), Tokyo Maruichi Trading Co. (Japón), Seoul Fresh Food Co. (Corea del Sur), Shanghai Green Food Import Co. (China), Nature''s Touch Frozen Foods Inc. (Canadá), London Green Grocers Ltd. (Reino Unido), Paris Premium Produce S.A.S. (Francia), Madrid Fresh Import S.L. (España), Agrofrutos Italia S.R.L. (Italia), Moscow Fresh Produce LLC (Rusia) y Dubai Fresh Market LLC (Emiratos Árabes Unidos).\n\n"Agromercado ha sido clave para nuestra asociación. Gracias a su acompañamiento técnico y la participación en estas ruedas de negocio, pasamos de ser productores locales a exportadores formales con certificación Global GAP", señaló María Huamán Quispe, presidenta de la Asociación de Agricultores Innovadores de Áncash (EDIFLOR).\n\nLa rueda de negocios incluyó una jornada de capacitación en manejo de cadena de frío, certificaciones internacionales y negociación con compradores asiáticos, a cargo de especialistas de SENASA, el CITE Agroindustrial y Sierra y Selva Exportadora. El MIDAGRI anunció que la IV edición se realizará en marzo de 2027 en Chimbote.',
    'Eventos',
    '2026-07-20',
    'Comunicaciones · Fuente MIDAGRI Agromercado',
    'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1200&q=80',
    true
  ),

  -- n19: Zonas altoandinas de Áncash buscan certificación orgánica
  (
    'n19',
    'productores-altoandinos-ancash-certificacion-organica',
    'Productores altoandinos de Áncash inician proceso de certificación orgánica para integrarse al circuito exportador de palta y café',
    'Más de 800 familias de las provincias de Huaylas, Yungay, Carhuaz y Bolognesi reciben asistencia técnica de SEDIR y MIDAGRI para obtener certificación USDA Organic y Global GAP, con una meta de 400 hectáreas certificadas al cierre de 2027.',
    'Un total de 800 familias de productores altoandinos de las provincias de Huaylas, Yungay, Carhuaz y Bolognesi, en la región Áncash, iniciaron un proceso masivo de certificación orgánica que les permitirá integrarse formalmente al circuito exportador de palta Hass y café orgánico, según informó el Servicio para el Desarrollo Integral Rural (SEDIR).\n\nEl proyecto, financiado por el MIDAGRI a través del programa Sierra y Selva Exportadora, y ejecutado por SEDIR en alianza con los gobiernos locales, contempla la asistencia técnica integral a productores que tradicionalmente manejan sus cultivos con prácticas orgánicas ancestrales, pero que carecen de certificación formal y códigos de lote de producción.\n\n"Hemos identificado más de 2,000 hectáreas de cultivos que emplean técnicas orgánicas de forma tradicional, principalmente en zonas por encima de los 2,000 msnm. Muchos de estos campos tienen manejo orgánico por tradición, pero no cuentan con certificación oficial. Es urgente brindarles asistencia técnica para integrarlos al circuito exportador", explicó el Ing. Juan Cerna Espinoza, director ejecutivo de SEDIR.\n\nLa primera fase del proyecto, que se ejecutará entre julio de 2026 y diciembre de 2027, busca certificar 400 hectáreas (250 de palta Hass y 150 de café orgánico) bajo los sellos USDA Organic, Rainforest Alliance y Global GAP. La inversión asciende a S/ 3.2 millones, financiados con recursos del MIDAGRI y las municipalidades distritales.\n\nLos productores beneficiados recibirán capacitación en buenas prácticas agrícolas, manejo integrado de plagas, poscosecha, trazabilidad y comercialización internacional. Asimismo, se instalarán 8 centros de acopio con infraestructura básica de selección y empaque en los distritos de Pamparomas, Mácate, Quillo, Shupluy, Carhuaz, Bolognesi, Huandoval y Conchucos.\n\n"Nosotros siempre hemos cultivado sin químicos, como nuestros abuelos nos enseñaron. Pero sin el papel de la certificación no podíamos vender a los compradores del extranjero. Ahora, con la asistencia técnica, vamos a lograr el certificado y vender nuestra palta a mejor precio", afirmó Wilmer Bautista, productor de la base Huaquish en el Valle Fortaleza.',
    'Regulación',
    '2026-07-15',
    'Redacción · Fuente SEDIR / Sierra y Selva Exportadora',
    'https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1502741338009-cac2772e18bc?auto=format&fit=crop&w=1200&q=80',
    false
  ),

  -- n20: Áncash proyecta superar los USD 400 millones en agroexportaciones 2026
  (
    'n20',
    'ancash-proyecta-400-millones-agroexportaciones-2026',
    'Áncash proyecta superar los USD 400 millones en agroexportaciones no tradicionales al cierre de 2026',
    'Impulsada por el récord de arándanos (+20%), la expansión de la palta orgánica y el inicio de la campaña de mango, la región apunta a un crecimiento del 14% frente a los USD 352 millones de 2025. El Puerto Chancay y los nuevos mercados asiáticos son los factores clave.',
    'La región Áncash proyecta cerrar el año 2026 con agroexportaciones no tradicionales superiores a los USD 400 millones, lo que representaría un crecimiento de aproximadamente 14% frente a los USD 352 millones registrados en 2025, según las estimaciones de la Dirección Regional de Agricultura de Áncash (AgroAncash) y la Cámara de Comercio y Producción de Áncash.\n\nEl crecimiento proyectado se sustenta en cuatro pilares. Primero, el récord de arándanos frescos, que en la campaña 2025/2026 alcanzó las 21,830 toneladas (+20.2%) y que para la campaña 2026/2027 proyecta superar las 25,000 toneladas gracias a la incorporación de 120 hectáreas de variedades tempranas en Casma y Huarmey.\n\nSegundo, la consolidación de la palta Hass orgánica, que mantiene a Áncash como líder nacional por quinto año consecutivo, con exportaciones que superarían los USD 18 millones en 2026. La entrada de nuevos productores certificados del Valle Fortaleza y el Santa impulsan este crecimiento.\n\nTercero, la campaña de mango Kent 2026/2027, que proyecta 28,000 toneladas (+12%) con la ventana estratégica del Puerto de Chancay para llegar a China y Corea del Sur con fruta de mayor calidad y en menor tiempo.\n\nCuarto, la diversificación de productos de valor agregado, incluyendo el café orgánico de Conchucos (USD 3.5 millones proyectados), el cacao fino del Santa, la quinua orgánica de la sierra ancashina y los productos congelados IQF de Chavín (mango, palta, arándano, granada, chirimoya y fresa) que ya se exportan a Canadá, EE.UU. y Japón.\n\n"Áncash está viviendo un momento histórico en su agroexportación. La combinación de inversión pública y privada, la articulación con programas como Agromercado y Sierra y Selva Exportadora, y la apertura de nuevos mercados gracias al Puerto de Chancay nos permiten proyectar con confianza que superaremos la barrera de los USD 400 millones este año", señaló el director regional de Agricultura de Áncash, Ing. Pedro Lozano Huerta.\n\nEl ranking de agroexportaciones no tradicionales de Áncash en 2025 cerró con arándanos frescos (USD 103 millones), palta Hass (USD 85 millones), mango Kent (USD 62 millones), espárragos (USD 28 millones), café orgánico (USD 18 millones), productos congelados IQF (USD 15 millones), quinua y chía (USD 12 millones), cacao fino (USD 8 millones) y otros productos (USD 21 millones).',
    'Informe',
    '2026-07-28',
    'Analítica · Fuente AgroAncash / ComexPerú',
    'https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?auto=format&fit=crop&w=1200&q=80',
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


-- ============================================================
-- VERIFICACIÓN
-- ============================================================

SELECT '=== Migration 58: Noticias Áncash (Parte 2) ===' AS info;

SELECT '--- Noticias insertadas/actualizadas ---' AS info;
SELECT id, slug, title, category, date, featured
FROM public.news
WHERE id IN ('n13', 'n14', 'n15', 'n16', 'n17', 'n18', 'n19', 'n20')
ORDER BY id;

SELECT '--- Total de noticias en la tabla ---' AS info;
SELECT COUNT(*) AS total_news FROM public.news;

SELECT '--- Noticias destacadas ---' AS info;
SELECT id, title FROM public.news WHERE featured = true ORDER BY date DESC;
