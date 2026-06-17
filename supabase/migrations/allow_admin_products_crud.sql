-- ============================================================
-- MIGRATION: Allow admin users to insert/update/delete products
-- The existing RLS policy only allows producers to insert products.
-- Admins need full CRUD access to manage the catalog.
-- ============================================================

-- Allow admins to insert products (they can assign any producer_id)
CREATE POLICY "products_insert_admin" ON public.products
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Allow admins to update any product
CREATE POLICY "products_update_admin" ON public.products
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Allow admins to delete any product
CREATE POLICY "products_delete_admin" ON public.products
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- ============================================================
-- Allow admin users to manage product_images
-- The existing RLS policy only allows the producer owner.
-- Admins need to insert/update/delete images for any product.
-- ============================================================

CREATE POLICY "product_images_insert_admin" ON public.product_images
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "product_images_delete_admin" ON public.product_images
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );
