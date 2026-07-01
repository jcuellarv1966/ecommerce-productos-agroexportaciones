import { supabase } from '../lib/supabase';

export const buyerAnalyticsService = {
  async getPeruBuyersSummary() {
    try {
      const { data, error } = await supabase
        .from('peru_buyers_summary')
        .select('*');

      if (error) {
        console.error('Error en getPeruBuyersSummary:', error);
        throw error;
      }
      return data;
    } catch (error) {
      console.error('Excepción en getPeruBuyersSummary:', error);
      throw error;
    }
  },

  async getBuyerInterests(buyerId) {
    try {
      let query = supabase
        .from('buyer_product_interests')
        .select('*');
        
      if (buyerId) {
        query = query.eq('buyer_id', buyerId);
      }

      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) {
        console.error('Error en getBuyerInterests:', error);
        throw error;
      }
      return data;
    } catch (error) {
      console.error('Excepción en getBuyerInterests:', error);
      throw error;
    }
  },
  
  async getRecentProfiles(limit = 10) {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('role', 'buyer')
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) {
        console.error('Error en getRecentProfiles:', error);
        throw error;
      }
      return data;
    } catch (error) {
      console.error('Excepción en getRecentProfiles:', error);
      throw error;
    }
  }
};
