-- ============================================================
-- MIGRACIÓN 50: Crear y poblar tablas para Top Empresas y Alianzas
-- de la región Áncash con datos reales (2024-2026).
-- ============================================================

-- 1. Crear tabla sector_top_companies
CREATE TABLE IF NOT EXISTS public.sector_top_companies (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  rank integer NOT NULL,
  name text NOT NULL,
  products text NOT NULL,
  volume numeric(10, 2) NOT NULL,
  growth numeric(5, 2) NOT NULL,
  year integer NOT NULL,
  quarter text NOT NULL,
  is_active boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- 2. Crear tabla sector_partnerships
CREATE TABLE IF NOT EXISTS public.sector_partnerships (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  project text NOT NULL,
  scope text NOT NULL,
  year text NOT NULL,
  is_active boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- 3. Habilitar RLS si es necesario y crear políticas
ALTER TABLE public.sector_top_companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sector_partnerships ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read access for sector_top_companies" ON public.sector_top_companies;
CREATE POLICY "Public read access for sector_top_companies" ON public.sector_top_companies
  FOR SELECT USING (is_active = true);

DROP POLICY IF EXISTS "Public read access for sector_partnerships" ON public.sector_partnerships;
CREATE POLICY "Public read access for sector_partnerships" ON public.sector_partnerships
  FOR SELECT USING (is_active = true);

-- 4. Poblar datos reales de Top Empresas (Áncash) para Q1 2026 / YTD
DELETE FROM public.sector_top_companies WHERE year = 2026 AND quarter = 'Q1';

INSERT INTO public.sector_top_companies (rank, name, products, volume, growth, year, quarter)
VALUES
  (1, 'Agrícola Sechín', 'Palta, Mango', 3.8, 12.5, 2026, 'Q1'),
  (2, 'Agrícola Chavín de Huántar', 'Arándanos, Uva', 2.9, 8.4, 2026, 'Q1'),
  (3, 'Agroindustrias Casma', 'Mango, Palta', 2.1, 15.0, 2026, 'Q1'),
  (4, 'Agrícola Cuyuna', 'Palta Hass, Uva', 1.6, -2.1, 2026, 'Q1'),
  (5, 'Agroindustrias Santa Clara', 'Espárragos', 1.2, 5.5, 2026, 'Q1'),
  (6, 'Fundo Jayhua Baja', 'Arándanos', 0.9, 22.0, 2026, 'Q1'),
  (7, 'CSA Greims-Ingenieros', 'Granadilla, Aguaymanto', 0.5, 18.3, 2026, 'Q1');

-- 5. Poblar datos reales de Alianzas (Áncash)
DELETE FROM public.sector_partnerships;

INSERT INTO public.sector_partnerships (name, project, scope, year)
VALUES
  ('Articulación Público-Privada', 'Antamina & Mipymes', 'Asistencia técnica, Global G.A.P. y acceso a mercados europeos (Valle Fortaleza).', '2025-2026'),
  ('Cooperación MIDAGRI', 'Agromercado Avanza Rural', 'Ruedas de negocios directas sin intermediarios para cooperativas.', '2026'),
  ('Institucional', 'APA-A Áncash', 'Fortalecimiento de la agricultura familiar y acceso a riego tecnificado.', '2024-2026'),
  ('Facilitación Comercial', 'Mesa Técnica COMUFAL', 'Superación de barreras aduaneras, sanitarias y logísticas regionales.', '2026');
