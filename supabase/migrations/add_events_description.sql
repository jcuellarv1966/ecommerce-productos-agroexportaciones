-- ============================================================
-- Migración: Agregar columna description a la tabla events
-- y poblar con descripciones únicas por evento
-- ============================================================

-- 1. Agregar columna description (si no existe)
ALTER TABLE public.events
  ADD COLUMN IF NOT EXISTS description TEXT;

COMMENT ON COLUMN public.events.description
  IS 'Descripción promocional del evento. Texto único por evento, usado en la página de detalle.';

-- 2. Poblar con descripciones únicas para los eventos conocidos
UPDATE public.events
SET description =
  CASE slug
    WHEN 'expoalimentaria-2026' THEN
      'Expoalimentaria es la feria más importante de América Latina para el sector de alimentos, bebidas y agroindustria. ' ||
      'Organizada por ADEX, reúne a más de 500 expositores y 12 000 compradores internacionales en busca de ' ||
      'productos de alta calidad. Es el escenario ideal para que los productores peruanos muestren su oferta ' ||
      'exportable, establezcan alianzas estratégicas y accedan a nuevos mercados globales. ' ||
      'El evento cuenta con ruedas de negocio, conferencias magistrales y espacios de networking especializados ' ||
      'por sectores como superfoods, frescos, procesados y bebidas.'

    WHEN 'fruit-logistica-2027' THEN
      'Fruit Logistica es el congreso mundial líder para el comercio de frutas y hortalizas frescas. ' ||
      'Cada año, Messe Berlin congrega a más de 3 000 expositores de 90+ países y a 70 000 visitantes ' ||
      'profesionales de toda la cadena de valor: producción, logística, comercialización y tecnología. ' ||
      'Es la plataforma imprescindible para los exportadores peruanos que buscan conectar con importadores ' ||
      'europeos, conocer innovaciones en postcosecha y empaque, y posicionar sus marcas en el mercado ' ||
      'más exigente del mundo.'

    WHEN 'asia-fruit-logistica-2026' THEN
      'Asia Fruit Logistica es la feria líder para el comercio de frutas y hortalizas frescas en la ' ||
      'región Asia-Pacífico. Con sede en Hong Kong, el evento conecta a productores y exportadores con ' ||
      'compradores de China, India, Japón, Corea del Sur y el Sudeste Asiático. ' ||
      'Para el agro peruano, Asia representa el mercado de mayor crecimiento, con una demanda creciente ' ||
      'de productos como palta, arándanos, mango y uva de mesa. La feria ofrece una vitrina inigualable ' ||
      'para establecer relaciones comerciales duraderas en uno de los bloques económicos más dinámicos del planeta.'

    WHEN 'pma-fresh-summit-2026' THEN
      'PMA Fresh Summit es el evento líder en Norteamérica para la industria de productos frescos y florales. ' ||
      'Organizado por la Produce Marketing Association, reúne a toda la cadena de suministro: productores, ' ||
      'empacadores, distribuidores, minoristas y proveedores de tecnología. ' ||
      'Con más de 10 000 asistentes de 60+ países, es la cita obligada para los exportadores peruanos ' ||
      'que buscan consolidar su presencia en EE.UU., el principal destino de las agroexportaciones del Perú. ' ||
      'El evento incluye sesiones educativas, exhibición de innovaciones y ruedas de negocio personalizadas.'
  END
WHERE slug IN ('expoalimentaria-2026', 'fruit-logistica-2027', 'asia-fruit-logistica-2026', 'pma-fresh-summit-2026');

-- 3. Poblar con descripción genérica cualquier otro evento que haya quedado sin descripción
UPDATE public.events
SET description =
  'Evento clave en el calendario agroexportador internacional. Reúne a los principales actores ' ||
  'de la cadena de valor: productores, exportadores, compradores y proveedores de tecnología. ' ||
  'Una oportunidad única para establecer contactos comerciales, conocer las últimas tendencias ' ||
  'del mercado y promover los productos peruanos de alta calidad.'
WHERE description IS NULL;

-- 4. Asegurar que el campo no sea nulo para eventos existentes o futuros
ALTER TABLE public.events
  ALTER COLUMN description SET NOT NULL;
