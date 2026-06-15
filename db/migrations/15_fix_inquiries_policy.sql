-- ============================================================
-- MIGRACIÓN 15: Corregir política RLS de inquiries
-- ============================================================

-- Problema: La política original intentaba hacer SELECT directamente de auth.users,
-- lo cual está prohibido para el rol 'authenticated' en Supabase y causa un error 403 Forbidden.
-- Solución: Usar auth.jwt() ->> 'email' para extraer el email de forma segura.

DROP POLICY IF EXISTS "inquiries_select_own" ON public.inquiries;

CREATE POLICY "inquiries_select_own" ON public.inquiries
  FOR SELECT USING (
    buyer_id = auth.uid() OR
    contact_email = (auth.jwt() ->> 'email')
  );
