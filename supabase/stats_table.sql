-- ============================================================
-- Tabla stats - Métricas clave de AgroAncash
-- ============================================================
-- Ejecutar en Supabase SQL Editor

-- Crear tabla
CREATE TABLE IF NOT EXISTS stats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  label TEXT NOT NULL,           -- Etiqueta visible (ej: 'Productores', 'Valles')
  value TEXT NOT NULL,           -- Valor formateado (ej: '186', 'USD 487M', '40+')
  raw_value NUMERIC,             -- Valor numérico crudo para cálculos/ordenamiento
  unit TEXT,                     -- Unidad opcional (ej: 'count', 'usd', 'countries')
  icon_name TEXT NOT NULL,       -- Nombre del icono de lucide-react (ej: 'Users', 'MapPin', 'TrendingUp', 'Globe2')
  sort_order INTEGER DEFAULT 0,  -- Para ordenar la visualización
  is_active BOOLEAN DEFAULT true,
  description TEXT,              -- Descripción opcional/tooltip
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices
CREATE INDEX IF NOT EXISTS idx_stats_active ON stats(is_active);
CREATE INDEX IF NOT EXISTS idx_stats_sort ON stats(sort_order);

-- Trigger para updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_stats_updated_at ON stats;
CREATE TRIGGER update_stats_updated_at
  BEFORE UPDATE ON stats
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Habilitar RLS (Row Level Security)
ALTER TABLE stats ENABLE ROW LEVEL SECURITY;

-- Política: Lectura pública para stats activos
CREATE POLICY "Public read active stats"
  ON stats
  FOR SELECT
  USING (is_active = true);

-- ============================================================
-- Poblar con datos iniciales (hardcoded de AboutPage.jsx)
-- ============================================================
INSERT INTO stats (label, value, raw_value, unit, icon_name, sort_order, is_active, description) VALUES
  ('Productores', '186', 186, 'count', 'Users', 1, true, 'Productores certificados en la plataforma'),
  ('Valles', '5', 5, 'count', 'MapPin', 2, true, 'Valles de Ancash con presencia exportadora'),
  ('Exportado YTD', 'USD 487M', 487000000, 'usd', 'TrendingUp', 3, true, 'Valor exportado Year-to-Date en USD'),
  ('Países destino', '40+', 40, 'countries', 'Globe2', 4, true, 'Países de destino de las exportaciones')
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- Verificar datos insertados
-- ============================================================
SELECT * FROM stats ORDER BY sort_order;