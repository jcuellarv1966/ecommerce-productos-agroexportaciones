-- ============================================================
-- MIGRACIÓN 17: Crear tabla documents (documentos normativos)
-- ============================================================

CREATE TABLE IF NOT EXISTS public.documents (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code        TEXT        NOT NULL,
  title       TEXT        NOT NULL,
  date        DATE        NOT NULL,
  type        TEXT        NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT now(),
  updated_at  TIMESTAMPTZ DEFAULT now()
);

-- Habilitar RLS
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;

-- Política de lectura pública
CREATE POLICY "Allow public read access to documents"
  ON public.documents
  FOR SELECT
  TO public, anon, authenticated
  USING (true);

-- Índices
CREATE INDEX IF NOT EXISTS idx_documents_type ON public.documents (type);
CREATE INDEX IF NOT EXISTS idx_documents_date ON public.documents (date DESC);

-- Semilla de datos (campaña fitosanitaria SENASA 2026)
INSERT INTO public.documents (code, title, date, type) VALUES
  ('SENASA · ANEXO 1.1.A', 'Lineamientos de Manejo Integrado de Plagas (MIP) en lugares de producción',  '2026-04-10', 'Protocolo MIP'),
  ('SENASA · ANEXO 1.1.B', 'Lineamientos MIP específicos para espárrago de exportación',                 '2026-04-10', 'Protocolo MIP'),
  ('SENASA · ANEXO 1.1.C', 'Declaración Jurada de cumplimiento MIP por el productor',                    '2026-04-10', 'Formato SENASA'),
  ('SENASA · ANEXO 1.2.A', 'Registro de Manejo Fitosanitario del lugar de producción',                   '2026-04-10', 'Formato SENASA'),
  ('SENASA · ANEXO 2.1',   'Condiciones y requisitos de tránsito interno de productos vegetales',        '2026-04-10', 'Reglamento'),
  ('SENASA · ANEXO 3.1',   'Procedimiento de inspección fitosanitaria en centros de empaque',            '2026-04-10', 'Procedimiento');
