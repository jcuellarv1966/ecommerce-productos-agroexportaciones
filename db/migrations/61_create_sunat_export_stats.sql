-- ============================================================
-- MIGRACIÓN 61: Tabla de estadísticas reales de exportación SUNAT
-- ============================================================
-- Propósito: Almacenar datos agregados reales de exportación
-- desde SUNAT / SIICEX a nivel de:
--   Partida arancelaria (HS10) × Departamento × País × Mes
--
-- Diferencia con market_transactions:
--   • market_transactions = transacciones individuales simuladas
--   • sunat_export_stats  = datos reales agregados por mes
--
-- Fuente: SUNAT — Estadísticas de Comercio Exterior
--         https://www.sunat.gob.pe/estad-comExt/
--         SIICEX — https://www.siicex.gob.pe/
-- ============================================================

-- 1. Crear tabla
CREATE TABLE IF NOT EXISTS public.sunat_export_stats (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  year              SMALLINT NOT NULL,
  month             SMALLINT NOT NULL CHECK (month BETWEEN 1 AND 12),
  tariff_code       TEXT NOT NULL,                 -- Partida arancelaria (10 dígitos, ej: 0804400000)
  description       TEXT,                          -- Descripción de la partida
  destination_country TEXT NOT NULL,               -- País de destino
  department        TEXT NOT NULL DEFAULT 'Ancash',  -- Departamento de origen
  -- Métricas reales de exportación
  volume_kg         NUMERIC(14, 2) NOT NULL,       -- Peso neto (kg)
  value_usd         NUMERIC(14, 2) NOT NULL,       -- Valor FOB (USD)
  avg_price_usd_kg  NUMERIC(10, 4),                -- Valor FOB / kg (calculado)
  -- Metadatos de la carga
  source            TEXT DEFAULT 'SUNAT / SIICEX',
  data_hash         TEXT,                          -- MD5 para evitar duplicados
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  -- Una sola fila por combinación año × mes × partida × país × departamento
  CONSTRAINT uq_sunat_stat UNIQUE (year, month, tariff_code, destination_country, department)
);

-- 2. Índices
CREATE INDEX IF NOT EXISTS idx_sunat_stats_period
  ON public.sunat_export_stats (year DESC, month DESC);

CREATE INDEX IF NOT EXISTS idx_sunat_stats_ancash
  ON public.sunat_export_stats (year, month, tariff_code)
  WHERE department = 'Ancash';

CREATE INDEX IF NOT EXISTS idx_sunat_stats_tariff
  ON public.sunat_export_stats (tariff_code);

-- 3. Trigger para updated_at
DROP TRIGGER IF EXISTS trg_sunat_export_stats_updated_at ON public.sunat_export_stats;
CREATE TRIGGER trg_sunat_export_stats_updated_at
  BEFORE UPDATE ON public.sunat_export_stats
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- 4. RLS: lectura pública, solo admin escribe
ALTER TABLE public.sunat_export_stats ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "sunat_export_stats_select_public" ON public.sunat_export_stats;
CREATE POLICY "sunat_export_stats_select_public" ON public.sunat_export_stats
  FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "sunat_export_stats_insert_admin" ON public.sunat_export_stats;
CREATE POLICY "sunat_export_stats_insert_admin" ON public.sunat_export_stats
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

DROP POLICY IF EXISTS "sunat_export_stats_update_admin" ON public.sunat_export_stats
;
CREATE POLICY "sunat_export_stats_update_admin" ON public.sunat_export_stats
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- 5. Comentario
COMMENT ON TABLE public.sunat_export_stats IS
  'Estadísticas reales de exportación agregadas por mes × partida arancelaria × país destino × departamento. Fuente: SUNAT/SIICEX.';

COMMENT ON COLUMN public.sunat_export_stats.avg_price_usd_kg IS
  'Precio promedio ponderado = value_usd / volume_kg. Es un promedio mensual, no el precio de una transacción individual.';
