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
    .from('producers')
    .select('id, farm_name, zone, logo_url, hectares, is_active')
    .eq('is_active', true);

  if (filters.zone && filters.zone !== 'todos') {
    query = query.eq('zone', filters.zone);
  }

  if (filters.search) {
    query = query.ilike('farm_name', `%${filters.search}%`);
  }

  const { data, error } = await query.order('farm_name');
  return { data, error };
};

/**
 * Obtiene un productor específico por su ID.
 * @param {string} producerId - UUID del productor.
 */
export const getProducerById = async (producerId) => {
  const { data, error } = await supabase
    .from('producers')
    .select('id, farm_name, zone, logo_url, banner_url, hectares, is_active')
    .eq('id', producerId)
    .eq('is_active', true)
    .single();
  return { data, error };
};

/**
 * Obtiene productores por zona.
 * @param {string} zone - Zona de producción.
 */
export const getProducersByZone = async (zone) => {
  const { data, error } = await supabase
    .from('producers')
    .select('id, farm_name, zone, logo_url, hectares, is_active')
    .eq('zone', zone)
    .eq('is_active', true)
    .order('farm_name');
  return { data, error };
};

/**
 * Obtiene los productores destacados (más activos).
 * @param {number} limit - Número máximo de productores a devolver.
 */
export const getFeaturedProducers = async (limit = 3) => {
  const { data, error } = await supabase
    .from('producers')
    .select('id, farm_name, zone, logo_url, hectares, is_active')
    .eq('is_active', true)
    .order('farm_name')
    .limit(limit);
  return { data, error };
};
