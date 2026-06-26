-- ============================================================
-- Migración 23: Política admin para product_images
-- Los admins pueden ver y gestionar imágenes de TODOS los
-- productos (activos e inactivos).
-- ============================================================

-- Admin puede SELECT sobre cualquier product_image
CREATE POLICY "product_images_select_admin" ON public.product_images
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Admin puede INSERT/UPDATE/DELETE sobre cualquier product_image
CREATE POLICY "product_images_manage_admin" ON public.product_images
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );
