-- ============================================================
-- Migración: Crear tablas events y documents
-- Base de datos: Supabase (PostgreSQL)
-- Generado a partir de los datos mock de mockData.js
-- ============================================================

-- ────────────────────────────────────────────────────────────
-- 1. TABLA: documents
-- ────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.documents (
  id          TEXT PRIMARY KEY,
  code        TEXT        NOT NULL,
  title       TEXT        NOT NULL,
  date        DATE        NOT NULL,
  type        TEXT        NOT NULL
);

COMMENT ON TABLE  public.documents IS 'Documentos normativos SENASA para la campaña fitosanitaria de exportación.';
COMMENT ON COLUMN public.documents.code  IS 'Código del anexo o formato (ej. SENASA · ANEXO 1.1.A).';
COMMENT ON COLUMN public.documents.type  IS 'Categoría: Protocolo MIP, Formato SENASA, Reglamento, Procedimiento.';

-- Índices
CREATE INDEX IF NOT EXISTS idx_documents_type ON public.documents (type);
CREATE INDEX IF NOT EXISTS idx_documents_date ON public.documents (date DESC);

-- RLS: lectura pública
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Lectura pública de documentos" ON public.documents;
CREATE POLICY "Lectura pública de documentos"
  ON public.documents
  FOR SELECT
  USING (true);

-- Datos iniciales
INSERT INTO public.documents (id, code, title, date, type) VALUES
  ('d1', 'SENASA · ANEXO 1.1.A', 'Lineamientos de Manejo Integrado de Plagas (MIP) en lugares de producción',           '2026-04-10', 'Protocolo MIP'),
  ('d2', 'SENASA · ANEXO 1.1.B', 'Lineamientos MIP específicos para espárrago de exportación',                            '2026-04-10', 'Protocolo MIP'),
  ('d3', 'SENASA · ANEXO 1.1.C', 'Declaración Jurada de cumplimiento MIP por el productor',                               '2026-04-10', 'Formato SENASA'),
  ('d4', 'SENASA · ANEXO 1.2.A', 'Registro de Manejo Fitosanitario del lugar de producción',                              '2026-04-10', 'Formato SENASA'),
  ('d5', 'SENASA · ANEXO 2.1',   'Condiciones y requisitos de tránsito interno de productos vegetales',                   '2026-04-10', 'Reglamento'),
  ('d6', 'SENASA · ANEXO 3.1',   'Procedimiento de inspección fitosanitaria en centros de empaque',                       '2026-04-10', 'Procedimiento')
ON CONFLICT (id) DO NOTHING;


-- ────────────────────────────────────────────────────────────
-- 2. TABLA: events
-- ────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.events (
  id          TEXT PRIMARY KEY,
  slug        TEXT        NOT NULL UNIQUE,
  name        TEXT        NOT NULL,
  organizer   TEXT        NOT NULL,
  date        DATE        NOT NULL,
  end_date    DATE,
  location    TEXT        NOT NULL,
  country     TEXT        NOT NULL,
  sector      TEXT        NOT NULL,
  contact     TEXT,
  image       TEXT,
  fallback    TEXT,
  featured    BOOLEAN     NOT NULL DEFAULT false
);

COMMENT ON TABLE  public.events IS 'Ferias y eventos del sector agroexportador.';
COMMENT ON COLUMN public.events.slug     IS 'Identificador URL-friendly del evento.';
COMMENT ON COLUMN public.events.end_date IS 'Fecha de cierre (NULL si es evento de un solo día).';
COMMENT ON COLUMN public.events.featured IS 'Evento destacado para mostrar en portada.';

-- Índices
CREATE INDEX IF NOT EXISTS idx_events_date     ON public.events (date ASC);
CREATE INDEX IF NOT EXISTS idx_events_featured ON public.events (featured) WHERE featured = true;
CREATE INDEX IF NOT EXISTS idx_events_slug     ON public.events (slug);

-- RLS: lectura pública
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Lectura pública de eventos" ON public.events;
CREATE POLICY "Lectura pública de eventos"
  ON public.events
  FOR SELECT
  USING (true);

-- Datos iniciales
INSERT INTO public.events (id, slug, name, organizer, date, end_date, location, country, sector, contact, image, fallback, featured) VALUES
  (
    'e1',
    'expoalimentaria-2026',
    'Expoalimentaria 2026',
    'ADEX · Asociación de Exportadores',
    '2026-09-23',
    '2026-09-25',
    'Centro de Exposiciones Jockey · Surco, Lima',
    'Perú',
    'Alimentos · Bebidas · Agroindustria',
    '(511) 618 3333 ext. 5232',
    'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1200&q=80',
    true
  ),
  (
    'e2',
    'fruit-logistica-2027',
    'Fruit Logistica 2027',
    'Messe Berlin',
    '2027-02-04',
    '2027-02-06',
    'Messe Berlin · Alemania',
    'Alemania',
    'Frutas · Hortalizas frescas',
    NULL,
    'https://images.unsplash.com/photo-1559136555-9303baea8ebd?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1200&q=80',
    false
  ),
  (
    'e3',
    'asia-fruit-logistica-2026',
    'Asia Fruit Logistica 2026',
    'Messe Berlin · Global Produce Events',
    '2026-09-02',
    '2026-09-04',
    'AsiaWorld-Expo · Hong Kong',
    'Hong Kong',
    'Frutas · Cadena de frío Asia-Pacífico',
    NULL,
    'https://images.unsplash.com/photo-1531058020387-3be344556be6?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1200&q=80',
    false
  ),
  (
    'e4',
    'pma-fresh-summit-2026',
    'PMA Fresh Summit 2026',
    'Produce Marketing Association',
    '2026-10-15',
    '2026-10-17',
    'Orange County Convention Center · Orlando, FL',
    'EE.UU.',
    'Retail · Fresh produce · Tecnología',
    NULL,
    'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1200&q=80',
    false
  )
ON CONFLICT (id) DO NOTHING;
