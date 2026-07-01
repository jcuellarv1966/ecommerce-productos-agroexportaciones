-- ============================================================
-- MIGRATION: Allow buyers to manage their own product interests
-- and allow authenticated users (producers/buyers) to view them.
-- ============================================================

-- Allow authenticated users to view all product interests (necessary for B2B Opportunities)
CREATE POLICY "buyer_product_interests_select_authenticated" ON public.buyer_product_interests
  FOR SELECT TO authenticated USING (true);

-- Allow authenticated users to insert their own interests
CREATE POLICY "buyer_product_interests_insert_owner" ON public.buyer_product_interests
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = buyer_id);

-- Allow authenticated users to update their own interests
CREATE POLICY "buyer_product_interests_update_owner" ON public.buyer_product_interests
  FOR UPDATE TO authenticated USING (auth.uid() = buyer_id) WITH CHECK (auth.uid() = buyer_id);

-- Allow authenticated users to delete their own interests
CREATE POLICY "buyer_product_interests_delete_owner" ON public.buyer_product_interests
  FOR DELETE TO authenticated USING (auth.uid() = buyer_id);
