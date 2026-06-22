-- ============================================================
-- Migración: Crear tabla productor <-> certificaciones (N:M)
-- Un productor puede tener múltiples certificaciones y viceversa.
-- ============================================================

CREATE TABLE IF NOT EXISTS public.producer_certifications (
  producer_id       UUID NOT NULL REFERENCES public.producers(id) ON DELETE CASCADE,
  certification_id  UUID NOT NULL REFERENCES public.certifications(id) ON DELETE CASCADE,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (producer_id, certification_id)
);

COMMENT ON TABLE public.producer_certifications IS 'Tabla intermedia que vincula productores con sus certificaciones.';

-- RLS
ALTER TABLE public.producer_certifications ENABLE ROW LEVEL SECURITY;

-- Admins pueden gestionar todas
CREATE POLICY "producer_certifications_manage_admin" ON public.producer_certifications
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Productores pueden ver sus propias certificaciones
CREATE POLICY "producer_certifications_select_own" ON public.producer_certifications
  FOR SELECT USING (
    producer_id IN (SELECT id FROM public.producers WHERE profile_id = auth.uid())
  );

-- Público puede ver certificaciones de productores
CREATE POLICY "producer_certifications_select_public" ON public.producer_certifications
  FOR SELECT USING (true);
