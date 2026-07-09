/**
 * marketService.ts
 * Servicio para gestionar las transacciones de mercado más recientes y sus estadísticas.
 * Consulta la tabla v_market_transactions para datos reales de exportaciones.
 */

import { supabase } from '../lib/supabase';

/**
 * Obtiene las últimas transacciones de mercado filtradas por criterios de búsqueda.
 * Consulta la vista v_market_transactions con información de productores,
 * productos, compradores, destinos y métricas financieras.
 * @param {Object} filters - Filtros opcionales: search, destination, productId, dateFrom, limit
 * @returns {Promise<{data: Array, error: Object}>}
 */
export const getLatestTransactions = async (filters = {}) => {
  try {
    // Construcción dinámica de consulta
    let query = supabase
      .from('v_market_transactions')
      .select(`
        id, code, date, producer_name, product_name, buyer,
        destination, volume_kg, price_usd_kg, total_usd,
        incoterm, source
      `)
      .order('date', { ascending: false });
    
    // Aplicar filtros si se especifican
    if (filters.search) {
      query = query.or(`producer_name.ilike.*${filters.search}*,product_name.ilike.*${filters.search}*,buyer.ilike.*${filters.search}*,destination.ilike.*${filters.search}*`);
    }
    
    if (filters.destination && filters.destination !== 'all') {
      query = query.eq('destination', filters.destination);
    }
    
    if (filters.productId && filters.productId !== 'all') {
      query = query.ilike('product_name', `%${filters.productId}%`);
    }
    
    if (filters.dateFrom) {
      query = query.gte('date', filters.dateFrom);
    }
    
    if (filters.limit) {
      query = query.limit(filters.limit);
    }
    
    const { data, error } = await query;
    
    if (error) {
      console.error('Error fetching latest transactions:', error);
      return { data: [], error };
    }
    
    return { data: data || [], error: null };
    
  } catch (err) {
    console.error('Unexpected error fetching latest transactions:', err);
    return { data: [], error: err };
  }
};

/**
 * Calcula estadísticas clave de las transacciones recientes:
 * volumen total, valor total, cuenta de transacciones
 * y lista de principales países de destino.
 * @returns {Promise<{data: Object, error: Object}>}
 */
export const getRecentTransactionStats = async () => {
  try {
    const { data, error } = await supabase
      .from('v_market_transactions')
      .select(`
        volume_kg, total_usd, destination
      `);
    
    if (error) {
      console.error('Error fetching statistics:', error);
      return { data: null, error };
    }
    
    // Calcular totales
    const totalVolume = data?.reduce((sum, item) => sum + Number(item.volume_kg || 0), 0) || 0;
    const totalValue = data?.reduce((sum, item) => sum + Number(item.total_usd || 0), 0) || 0;
    const transactionCount = data?.length || 0;
    
    // Extraer países únicos
    const countries = Array.from(
      new Set(data?.map(item => item.destination).filter(Boolean))
    );
    
    return { 
      data: { 
        totalVolume, 
        totalValue, 
        transactionCount,
        topCountriesCount: countries.length
      }, 
      error: null 
    };
    
  } catch (err) {
    console.error('Unexpected error fetching statistics:', err);
    return { data: null, error: err };
  }
};
