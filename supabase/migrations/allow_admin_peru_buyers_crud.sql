-- ============================================================
-- MIGRATION: Allow admin users to access buyer tables and views
-- ============================================================

-- Enable RLS
ALTER TABLE public.buyer_product_interests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.buyer_analytics ENABLE ROW LEVEL SECURITY;

-- buyer_product_interests policies
CREATE POLICY "buyer_product_interests_select_admin" ON public.buyer_product_interests
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "buyer_product_interests_insert_admin" ON public.buyer_product_interests
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "buyer_product_interests_update_admin" ON public.buyer_product_interests
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "buyer_product_interests_delete_admin" ON public.buyer_product_interests
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- buyer_analytics policies
CREATE POLICY "buyer_analytics_select_admin" ON public.buyer_analytics
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "buyer_analytics_insert_admin" ON public.buyer_analytics
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "buyer_analytics_update_admin" ON public.buyer_analytics
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "buyer_analytics_delete_admin" ON public.buyer_analytics
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Views bypass RLS by default depending on creation, but we explicitly grant select
GRANT SELECT ON public.peru_buyers_summary TO authenticated;
GRANT SELECT ON public.peru_buyers_summary TO anon;
