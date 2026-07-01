import { supabase } from '../lib/supabase';

export const opportunitiesService = {
  /**
   * Obtiene las oportunidades de compra (intereses de compradores)
   * uniéndolas con el perfil del comprador.
   */
  async getOpportunities(filters = {}) {
    try {
      // Usamos el join de Supabase para traer datos del perfil asociado
      let query = supabase
        .from('buyer_product_interests')
        .select(`
          *,
          profiles:buyer_id (
            full_name,
            company_name,
            country,
            is_verified,
            buying_potential
          )
        `);

      if (filters.category) {
        query = query.eq('product_category', filters.category);
      }
      
      // Ordenamos por los más recientes
      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) {
        console.error('Error en getOpportunities:', error);
        throw error;
      }
      return data;
    } catch (error) {
      console.error('Excepción en getOpportunities:', error);
      throw error;
    }
  },

  /**
   * Inserta nuevos intereses de compra (usado durante el onboarding)
   */
  async addInterests(interests) {
    try {
      const { data, error } = await supabase
        .from('buyer_product_interests')
        .insert(interests)
        .select();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Excepción en addInterests:', error);
      throw error;
    }
  }
};
