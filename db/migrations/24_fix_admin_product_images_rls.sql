-- ============================================================
-- Migración 24: Políticas RLS de admin para product_images
-- Los admins pueden ver y gestionar imágenes de TODOS los
-- productos (activos e inactivos).
--
-- Uso: psql "$DATABASE_URL" -f db/migrations/24_fix_admin_product_images_rls.sql
-- ============================================================

DROP POLICY IF EXISTS "product_images_select_admin" ON public.product_images;
DROP POLICY IF EXISTS "product_images_manage_admin" ON public.product_images;

CREATE POLICY "product_images_select_admin" ON public.product_images
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "product_images_manage_admin" ON public.product_images
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );
