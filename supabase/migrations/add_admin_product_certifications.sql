-- ============================================================
-- Migración: Agregar políticas RLS para admins en product_certifications
-- ============================================================

-- Los admins pueden gestionar (INSERT, UPDATE, DELETE) certificaciones de productos
CREATE POLICY "product_certifications_manage_admin" ON public.product_certifications
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- O alternativamente, actualizar la política existente para incluir admins:
-- DROP POLICY IF EXISTS "product_certifications_manage_own" ON public.product_certifications;
-- CREATE POLICY "product_certifications_manage" ON public.product_certifications
--   FOR ALL USING (
--     EXISTS (
--       SELECT 1 FROM public.products prod
--       JOIN public.producers p ON p.id = prod.producer_id
--       WHERE prod.id = product_id AND p.profile_id = auth.uid()
--     )
--     OR
--     EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
--   );