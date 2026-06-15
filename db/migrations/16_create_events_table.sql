-- ============================================================
-- MIGRACIÓN 16: Crear tabla events (ferias/eventos del sector)
-- ============================================================

CREATE TABLE IF NOT EXISTS public.events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  organizer TEXT,
  date DATE NOT NULL,
  end_date DATE,
  location TEXT,
  country TEXT,
  sector TEXT,
  contact TEXT,
  image TEXT,
  fallback TEXT,
  featured BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Habilitar RLS
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;

-- Política de lectura pública anónima y de usuarios autenticados
CREATE POLICY "Allow public read access to events"
ON public.events
FOR SELECT
TO public, anon, authenticated
USING (true);

-- Semilla de datos para ferias internacionales
INSERT INTO public.events (slug, name, organizer, date, end_date, location, country, sector, contact, image, fallback, featured)
VALUES
  (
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
ON CONFLICT (slug) DO UPDATE
SET
  name = EXCLUDED.name,
  organizer = EXCLUDED.organizer,
  date = EXCLUDED.date,
  end_date = EXCLUDED.end_date,
  location = EXCLUDED.location,
  country = EXCLUDED.country,
  sector = EXCLUDED.sector,
  contact = EXCLUDED.contact,
  image = EXCLUDED.image,
  fallback = EXCLUDED.fallback,
  featured = EXCLUDED.featured,
  updated_at = now();
