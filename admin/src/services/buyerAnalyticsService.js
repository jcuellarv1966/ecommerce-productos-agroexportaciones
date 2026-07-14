import { supabase } from '../lib/supabase';

function categorizeBuyer(potential) {
  const p = Number(potential) || 0;
  if (p >= 70) return 'alto_potencial';
  if (p >= 40) return 'medio_potencial';
  return 'bajo_potencial';
}

export const buyerAnalyticsService = {
  async getPeruBuyersSummary() {
    try {
      const [profilesRes, interestsRes] = await Promise.all([
        supabase
          .from('profiles')
          .select('id, buying_potential')
          .eq('role', 'buyer')
          .eq('country', 'Perú'),
        supabase
          .from('buyer_product_interests')
          .select('buyer_id, product_category, product_name'),
      ]);

      if (profilesRes.error) throw profilesRes.error;
      if (interestsRes.error) throw interestsRes.error;

      const buyers = profilesRes.data || [];
      const interests = interestsRes.data || [];

      const groups = {};
      for (const b of buyers) {
        const cat = categorizeBuyer(b.buying_potential);
        if (!groups[cat]) groups[cat] = { buyers: [], potentials: [] };
        groups[cat].buyers.push(b.id);
        groups[cat].potentials.push(Number(b.buying_potential) || 0);
      }

      const summary = Object.entries(groups).map(([category, g]) => {
        const avg = g.potentials.length > 0
          ? (g.potentials.reduce((a, b) => a + b, 0) / g.potentials.length).toFixed(1)
          : 0;

        const categoryInterests = interests.filter(i => g.buyers.includes(i.buyer_id));
        const productCounts = {};
        for (const i of categoryInterests) {
          const name = i.product_name || i.product_category || 'Otro';
          productCounts[name] = (productCounts[name] || 0) + 1;
        }
        const most_common_products = Object.entries(productCounts)
          .map(([product, count]) => ({ product, count }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 10);

        return {
          category,
          buyer_count: g.buyers.length,
          avg_buying_potential: Number(avg),
          most_common_products,
        };
      });

      summary.sort((a, b) => b.buyer_count - a.buyer_count);
      return summary;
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
