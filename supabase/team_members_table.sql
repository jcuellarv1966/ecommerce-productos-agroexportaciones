-- ============================================================
-- Tabla team_members - Equipo de AgroAncash
-- ============================================================
-- Ejecutar en Supabase SQL Editor

-- Crear tabla
CREATE TABLE IF NOT EXISTS team_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  photo_initials TEXT NOT NULL, -- Iniciales para avatar (ej: 'MR', 'CH')
  color_class TEXT NOT NULL,    -- Clase Tailwind para color de fondo (ej: 'bg-primary', 'bg-secondary-700')
  sort_order INTEGER DEFAULT 0, -- Para ordenar la visualización
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices
CREATE INDEX IF NOT EXISTS idx_team_members_active ON team_members(is_active);
CREATE INDEX IF NOT EXISTS idx_team_members_sort ON team_members(sort_order);

-- Trigger para updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_team_members_updated_at ON team_members;
CREATE TRIGGER update_team_members_updated_at
  BEFORE UPDATE ON team_members
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Habilitar RLS (Row Level Security)
ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;

-- Política: Lectura pública para miembros activos
CREATE POLICY "Public read active team members"
  ON team_members
  FOR SELECT
  USING (is_active = true);

-- Política: Solo administradores pueden insertar/actualizar/eliminar
-- (Asumiendo que tienes un sistema de roles, ajustar según tu auth)
-- CREATE POLICY "Admin manage team members"
--   ON team_members
--   FOR ALL
--   USING (auth.jwt() ->> 'role' = 'admin');

-- ============================================================
-- Poblar con datos iniciales (hardcoded de AboutPage.jsx)
-- ============================================================
INSERT INTO team_members (name, role, photo_initials, color_class, sort_order, is_active) VALUES
  ('María Rojas Vargas', 'CEO & Co-founder', 'MR', 'bg-primary', 1, true),
  ('Carlos Huamán López', 'COO', 'CH', 'bg-secondary', 2, true),
  ('Ana Castillo Ríos', 'Head of Trading', 'AC', 'bg-primary-700', 3, true),
  ('Pedro Sánchez Cruz', 'Head of Tech', 'PS', 'bg-ink', 4, true),
  ('Lucía Mendoza', 'Head of Producers', 'LM', 'bg-secondary-700', 5, true),
  ('Jorge Ramírez', 'Head of Compliance', 'JR', 'bg-primary-600', 6, true)
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- Verificar datos insertados
-- ============================================================
SELECT * FROM team_members ORDER BY sort_order;