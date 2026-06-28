-- ============================================================
-- Migración: Crear tabla news
-- Base de datos: Supabase (PostgreSQL)
-- Generado a partir de los datos mock de mockData.js
-- ============================================================

-- ────────────────────────────────────────────────────────────
-- 1. TABLA: news
-- ────────────────────────────────────────────────────────────

DROP TABLE IF EXISTS public.news CASCADE;

CREATE TABLE public.news (
  id          TEXT PRIMARY KEY,
  slug        TEXT        NOT NULL UNIQUE,
  title       TEXT        NOT NULL,
  summary     TEXT,
  body        TEXT,
  category    TEXT,
  date        DATE        NOT NULL,
  author      TEXT,
  image       TEXT,
  fallback    TEXT,
  featured    BOOLEAN     NOT NULL DEFAULT false,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE  public.news IS 'Noticias y comunicados del sector agroexportador.';
COMMENT ON COLUMN public.news.slug     IS 'Identificador URL-friendly de la noticia.';
COMMENT ON COLUMN public.news.summary  IS 'Resumen breve para vistas previas.';
COMMENT ON COLUMN public.news.featured IS 'Noticia destacada para mostrar en portada.';

-- Índices
CREATE INDEX IF NOT EXISTS idx_news_date     ON public.news (date DESC);
CREATE INDEX IF NOT EXISTS idx_news_featured ON public.news (featured) WHERE featured = true;
CREATE INDEX IF NOT EXISTS idx_news_slug     ON public.news (slug);
CREATE INDEX IF NOT EXISTS idx_news_category ON public.news (category);

-- RLS: lectura pública
ALTER TABLE public.news ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Lectura pública de noticias" ON public.news;
CREATE POLICY "Lectura pública de noticias"
  ON public.news
  FOR SELECT
  USING (true);

-- RLS: administración (INSERT / UPDATE / DELETE solo para admin)
DROP POLICY IF EXISTS "news_insert_admin" ON public.news;
CREATE POLICY "news_insert_admin" ON public.news
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

DROP POLICY IF EXISTS "news_update_admin" ON public.news;
CREATE POLICY "news_update_admin" ON public.news
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

DROP POLICY IF EXISTS "news_delete_admin" ON public.news;
CREATE POLICY "news_delete_admin" ON public.news
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- ============================================================
-- NOTA: Los 6 registros adicionales (n7–n12) se insertan
-- en la migración 45_populate_news_ancash.sql
-- ============================================================

-- Datos iniciales
INSERT INTO public.news (id, slug, title, summary, body, category, date, author, image, fallback, featured) VALUES
  (
    'n1',
    'prohass-palta-hass-2026-campana-773-mil',
    'Perú proyecta exportar 773 mil toneladas de palta Hass en la campaña 2026',
    'ProHass estima un crecimiento del 7% frente al récord de 723 mil t de 2025, impulsado por nuevas plantaciones en Ancash, Lambayeque y La Libertad con destino a Europa y Asia.',
    'La Asociación de Productores de Palta Hass del Perú (ProHass) presentó su proyección oficial para la campaña 2026, que alcanzaría las 773 mil toneladas, un 7% por encima del récord histórico de 723 mil t registrado en 2025. El incremento se sustenta en la entrada en producción de nuevas plantaciones instaladas en Ancash (Valle Fortaleza, Casma, Huarmey), Lambayeque y La Libertad, así como en el incremento de rendimiento por hectárea promovido por programas de asistencia técnica de Antamina, CITE Agroindustrial y Cedepas Norte.\n\nLa demanda internacional se mantiene robusta, con los Países Bajos como principal destino (47.17% del volumen), seguido de España (16.24%), China (16.08%), Rusia (7.79%) y Reino Unido (4.74%). ProHass proyecta también consolidar la diversificación hacia India, Corea del Sur y Medio Oriente, donde se firmaron nuevos protocolos fitosanitarios en 2025.\n\nEn Áncash, la Cooperativa Agraria PURIFOR (Valle Fortaleza) proyecta 350 toneladas (+170% vs 2025) con 48 productores certificados Global GAP y Rainforest Alliance. La Asociación Ediflor, con 13 productores del Santa, concretó su primera exportación formal a Países Bajos por 35 toneladas. La Asociación Río Allmay (Marco, Huaylas) vendió 5,034 kg a Añay Peruvian Fruits con articulación de Agromercado MIDAGRI.',
    'Mercado',
    '2026-06-05',
    'Redacción · Fuente ProHass',
    'https://images.unsplash.com/photo-1601039641847-7857b994d704?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1519162808019-7de1683fa2ad?auto=format&fit=crop&w=1200&q=80',
    true
  ),
  (
    'n2',
    'senasa-campana-fitosanitaria-2026-exportaciones',
    'SENASA activa la campaña "Medidas fitosanitarias para la exportación de productos vegetales 2026"',
    'La campaña oficial actualiza lineamientos MIP, perfiles de riesgo, condiciones de tránsito y procedimientos de inspección en empaque para frutas, hortalizas y granos con destino a 40+ mercados.',
    'El Servicio Nacional de Sanidad Agraria (SENASA) publicó la campaña oficial "Medidas fitosanitarias para la exportación de productos vegetales 2026", que actualiza los lineamientos técnicos que regulan el Manejo Integrado de Plagas (MIP), los perfiles de riesgo por país de destino, las condiciones de tránsito interno y los procedimientos de inspección fitosanitaria en centros de empaque.\n\nLa nueva campaña incorpora seis anexos operativos: Anexo 1.1.A (Lineamientos MIP en lugares de producción), 1.1.B (Lineamientos MIP para espárrago), 1.1.C (Declaración Jurada de cumplimiento MIP), 1.2.A (Registro de Manejo Fitosanitario), 2.1 (Tránsito interno de productos vegetales) y 3.1 (Inspección en centros de empaque). Los anexos son de cumplimiento obligatorio para los más de 1,560 empresas agroexportadoras peruanas y los 186 productores certificados en Ancash.\n\nEn Áncash, la campaña se socializó con organizaciones como PURIFOR, Ediflor, Río Allmay, Asociación Valle de Casma y Coop. Huaylas Premium. SENASA Áncash también lanzó operativos de verificación en fundos de mango Kent, palta Hass y arándanos, con énfasis en las 186 ha del valle de Huarmey y los 5,000 ha del valle Casma. La Dirección de AgroAncash acompaña este proceso con un módulo de consulta de anexos en su plataforma digital.',
    'Regulación',
    '2026-06-02',
    'Redacción · Fuente SENASA',
    'https://images.unsplash.com/photo-1498557850523-fd3d118b962e?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1502741338009-cac2772e18bc?auto=format&fit=crop&w=1200&q=80',
    false
  ),
  (
    'n3',
    'expoalimentaria-2026-lima-jockey',
    'Expoalimentaria 2026 se realizará del 23 al 25 de septiembre en el Jockey de Lima',
    'La feria organizada por ADEX recibirá a más de 35,000 visitantes profesionales en el Centro de Exposiciones Jockey (Surco). Ancash tendrá pabellón regional con 18 productores certificados.',
    'La XVIII edición de Expoalimentaria, la feria de alimentos, bebidas y agroindustria más importante del Perú, se realizará del 23 al 25 de septiembre de 2026 en el Centro de Exposiciones Jockey (Surco, Lima). Organizada por la Asociación de Exportadores (ADEX), espera recibir a más de 35,000 visitantes profesionales y 600 empresas expositoras de 25 países.\n\nLa región Ancash confirmó la instalación de un pabellón regional con 18 productores certificados de palta Hass, mango Kent, arándanos, café orgánico, quinua, chía y cacao fino. El espacio es coordinado con AgroAncash, las municipalidades provinciales y la Dirección Regional de Agricultura. La Cooperativa PURIFOR, la Asociación Ediflor, Frutos del Pacífico (Huarmey) y la Asociación Río Allmay confirmaron su participación.\n\nComo antesala, ADEX organizará la Rueda de Negocios de Exportación el 24 de septiembre con 60 compradores internacionales invitados. En paralelo, el II Almuerzo Agroexportador (anfitrión Antamina) congregará a 48 productores del Valle Fortaleza con 15 sectores que proyectan 350 t de palta Hass. La entrada es gratuita con registro previo en la plataforma de ADEX.',
    'Eventos',
    '2026-05-20',
    'Comunicaciones · Fuente ADEX',
    'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1200&q=80',
    false
  ),
  (
    'n4',
    'mango-ancash-2026-meta-25-mil-toneladas',
    'Mango de Ancash proyecta 25 mil toneladas en la campaña 2026 con 3,000 productores',
    'Las 5,000 ha de Casma, Santa, Moro, Nepeña y Chimbote apuntan a 25 mil t con envío principal por Puerto Paita y creciente uso del Puerto Chancay para el mercado asiático.',
    'La cadena agroexportadora de mango Kent de Ancash proyecta 25 mil toneladas para la campaña 2026, con la participación de cerca de 3,000 productores distribuidos en las 5,000 ha de los valles de Casma, Santa, Moro, Nepeña y Chimbote. La cifra representa una recuperación frente a la menor oferta de 2025 afectada por condiciones climáticas, según el Comité de Comercialización del Mango de Exportación (Casma, Comandante Noel, Yaután).\n\nEn febrero de 2026, el Comité fijó precios mínimos de S/ 120 la java de 20 kg para mango marítimo y S/ 200 para mango aéreo, buscando ordenar el mercado frente a la dispersión de ofertas. El precio FOB promedio del mango aéreo del Valle Nepeña alcanzó USD 2.29/kg en abril de 2025, con precio al productor de USD 0.67/kg, según reportes del sector.\n\nEl principal destino sigue siendo EE.UU. (tratamiento hidrotérmico), seguido de Países Bajos, Reino Unido y Japón. La campaña 2026 prioriza el uso del Puerto Paita (récord 2025: 427,490 TEU) y la creciente ventana logística del Puerto Chancay para mango congelado con destino a China. Huarmey sumó 19.6 toneladas de mango Kent en su primera exportación a Francia, España, Rusia y Países Bajos, con apoyo de Antamina y la Municipalidad Provincial.',
    'Mercado',
    '2026-05-15',
    'Redacción · Fuente SENASA Áncash',
    'https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1591073113125-e46713c829ed?auto=format&fit=crop&w=1200&q=80',
    false
  ),
  (
    'n5',
    'puerto-paita-record-427490-teu-2025',
    'Puerto Paita cierra 2025 con récord histórico de 427,490 TEU movilizados',
    'Terminales Portuarios Euroandinos (TPE) reportó el mejor año de su historia, impulsado por mangos, paltas y arándanos de Piura, Lambayeque y Ancash hacia Europa y Asia.',
    'Terminales Portuarios Euroandinos (TPE) cerró el 2025 con un movimiento histórico de 427,490 TEU (contenedores de veinte pies equivalentes), 9% más que en 2024 y el mejor resultado de su historia, impulsado principalmente por la agroexportación de mangos, paltas, arándanos y uvas desde Piura, Lambayeque y Ancash.\n\nEl terminal, ubicado en la región Piura, atiende a más del 60% de las exportaciones peruanas de mango Kent y a la totalidad de los embarques refrigerados de la Cooperativa PURIFOR (Valle Fortaleza), Coop. Huaylas Premium, Asociación Valle de Casma y Frutos del Pacífico (Huarmey). El año 2025 también marcó el récord de embarques de mango en trozos congelados: 38.9 millones de kilos por USD 80.1 millones FOB entre enero y abril.\n\nTPE invirtió USD 35 millones en 2024-2025 para ampliar la capacidad de los muelles 1 y 2 e incorporar 4 grúas pórtico adicionales. En 2026 proyecta movilizar 460,000 TEU. La estrategia se complementa con el Puerto Chancay (operado por Cosco Shipping) que en 2025 redujo a 23 días el tiempo a Shanghái para mangos, arándanos y paltas con destino a China.',
    'Logística',
    '2026-05-08',
    'Redacción · Fuente TPE',
    'https://images.unsplash.com/photo-1577416412292-747c6607f055?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1494412574643-ff11b0a5c1c3?auto=format&fit=crop&w=1200&q=80',
    false
  ),
  (
    'n6',
    'agroexportaciones-peruanas-q1-2026-crecimiento',
    'Agroexportaciones peruanas crecen 9% en Q1 2026 con USD 2,800 millones',
    'El Midagri reportó aumento de 9% en valor FOB respecto al Q1 2025, impulsado por palta (+14%), arándano (+11%) y cacao (+18%). Piura, Ica, Lambayeque y Áncash lideran envíos.',
    'El Ministerio de Desarrollo Agrario y Riego (Midagri) reportó que las agroexportaciones peruanas cerraron el primer trimestre de 2026 con un valor FOB de USD 2,800 millones, un 9% por encima del Q1 2025. El resultado es impulsado principalmente por uvas frescas (USD 744 M, +15%), arándanos (USD 321 M, +38.6%), mangos frescos (USD 256 M, +22.7%) y paltas (USD 237 M, +36.6%).\n\nPor empresa, el ranking Q1 2026 lo lidera Los Olivos de Villacurí (USD 96.4 M, +36.6%), seguido por Camposol (USD 87.8 M), Machu Picchu Foods (USD 79.7 M), El Pedregal (USD 78.8 M, +16%), Corporación Agrolatina (USD 69.7 M) y Agrícola Don Ricardo (USD 59.6 M). El sector involucra a 1,560 empresas activas, con Piura, Ica, Lambayeque y Áncash como principales regiones exportadoras.\n\nEn el frente de destinos, EE.UU. concentra el 38.3% (USD 1,061 M), seguido de Países Bajos (USD 443 M), España (USD 163 M) y México (USD 152 M). En Áncash, la Cooperativa PURIFOR, la Asociación Ediflor, Frutos del Pacífico y la Asociación Río Allmay formalizaron seis transacciones documentadas con respaldo SUNAT por USD 481 mil durante el trimestre, articuladas por MIDAGRI Agromercado.',
    'Informe',
    '2026-06-01',
    'Analítica · Fuente Midagri / SUNAT',
    'https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=80',
    false
  )
ON CONFLICT (id) DO NOTHING;
