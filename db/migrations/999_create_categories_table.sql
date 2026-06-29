-- ============================================================
-- MIGRACIÓN 999: Crear tabla categories
-- Tabla independiente para CRUD desde el panel admin.
-- Las categorías existentes en el ENUM product_category se
-- reflejan aquí como seed data.
-- ============================================================

CREATE TABLE IF NOT EXISTS public.categories (
  id            UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name          TEXT NOT NULL,
  slug          TEXT NOT NULL UNIQUE,
  description   TEXT,
  icon          TEXT,
  display_order INTEGER DEFAULT 0,
  is_active     BOOLEAN DEFAULT true,
  created_at    TIMESTAMPTZ DEFAULT now(),
  updated_at    TIMESTAMPTZ DEFAULT now()
);

COMMENT ON TABLE  public.categories IS 'Categorías de productos gestionables desde el panel admin';
COMMENT ON COLUMN public.categories.name IS 'Nombre visible de la categoría (ej. Frutas, Hortalizas)';
COMMENT ON COLUMN public.categories.slug IS 'Identificador único que coincide con el ENUM product_category';

-- Seed: poblar con los valores actuales del ENUM product_category
INSERT INTO public.categories (name, slug, description, display_order) VALUES
  ('Frutas',           'frutas',     'Frutas frescas y congeladas de exportación',                    1),
  ('Hortalizas',       'hortalizas', 'Hortalizas frescas y procesadas',                               2),
  ('Granos andinos',   'granos',     'Granos andinos como quinua, kiwicha y amaranto',                3),
  ('Cafés y cacao',    'cafes',      'Cafés de especialidad y cacao fino de aroma',                   4),
  ('Superfoods',       'superfoods', 'Superfoods como chía, maca y otros cultivos ancestrales',       5),
  ('Tubérculos',       'tuberculos', 'Tubérculos andinos: papa nativa, camote, maca, etc.',           6),
  ('Otros',            'otros',      'Otros productos agrícolas de exportación',                      7)
ON CONFLICT (slug) DO NOTHING;

-- Trigger para actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION public.update_categories_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_categories_updated_at ON public.categories;
CREATE TRIGGER trg_categories_updated_at
  BEFORE UPDATE ON public.categories
  FOR EACH ROW
  EXECUTE FUNCTION public.update_categories_updated_at();

-- RLS
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

-- Permitir lectura pública (anon + authenticated)
DROP POLICY IF EXISTS "Lectura para usuarios autenticados" ON public.categories;
DROP POLICY IF EXISTS "categories_select_public" ON public.categories;
CREATE POLICY "categories_select_public"
  ON public.categories
  FOR SELECT
  USING (true);

-- Permitir escritura solo a admins (según el campo role en profiles)
DROP POLICY IF EXISTS "Escritura solo para admins" ON public.categories;
CREATE POLICY "Escritura solo para admins"
  ON public.categories
  FOR ALL
  TO authenticated
  USING (
    COALESCE(
      (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin',
      false
    )
  )
  WITH CHECK (
    COALESCE(
      (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin',
      false
    )
  );

-- Verificación
SELECT id, name, slug, display_order FROM public.categories ORDER BY display_order;
