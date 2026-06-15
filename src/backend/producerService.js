/**
 * producerService.js
 * Servicio para gestionar los productores del departamento de Ancash.
 */

import { supabase } from '../lib/supabase';

/**
 * Obtiene la lista de todos los productores activos.
 * @param {object} filters - Filtros opcionales: { zone, certification, search }
 * @returns {Promise<{data: Array, error: object}>}
 */
export const getProducers = async (filters = {}) => {
  let query = supabase
    .from('v_producers')
    .select('*');

  if (filters.zone && filters.zone !== 'todos') {
    query = query.eq('zone', filters.zone);
  }

  if (filters.certification && filters.certification !== 'todos') {
    query = query.contains('certifications', [filters.certification]);
  }

  if (filters.search) {
    query = query.ilike('producer_name', `%${filters.search}%`);
  }

  if (filters.featured) {
    query = query.eq('is_verified', true);
  }

  const { data, error } = await query.order('total_monthly_volume', { ascending: false });
  return { data, error };
};

/**
 * Obtiene un productor específico por su ID.
 * @param {string} producerId - UUID del productor.
 */
export const getProducerById = async (producerId) => {
  const { data, error } = await supabase
    .from('v_producers')
    .select('*')
    .eq('id', producerId)
    .single();
  return { data, error };
};

/**
 * Obtiene productores por zona.
 * @param {string} zone - Zona de producción.
 */
export const getProducersByZone = async (zone) => {
  const { data, error } = await supabase
    .from('v_producers')
    .select('*')
    .eq('zone', zone)
    .eq('is_verified', true)
    .order('total_monthly_volume', { ascending: false });
  return { data, error };
};

/**
 * Obtiene los productores destacados (más activos).
 * @param {number} limit - Número máximo de productores a devolver.
 */
export const getFeaturedProducers = async (limit = 3) => {
  const { data, error } = await supabase
    .from('v_producers')
    .select('*')
    .eq('is_verified', true)
    .order('total_monthly_volume', { ascending: false })
    .limit(limit);
  return { data, error };
};
