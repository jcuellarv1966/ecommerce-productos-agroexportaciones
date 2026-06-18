-- ============================================================
-- MIGRATION: Allow admin users to update/delete producers
-- The existing RLS policy only allows producers to update their own row.
-- Admins need full access to manage the producer catalog.
-- ============================================================

-- Allow admins to update any producer
CREATE POLICY "producers_update_admin" ON public.producers
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Allow admins to delete any producer
CREATE POLICY "producers_delete_admin" ON public.producers
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );
