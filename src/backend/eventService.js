/**
 * eventService.js
 * Servicio para gestionar los eventos y ferias del sector.
 * Intenta Supabase y usa datos mock como fallback silencioso.
 */

import { supabase } from '../lib/supabase';
import { EVENTS } from '../data/mockData';

/**
 * Obtiene todos los eventos y ferias del calendario.
 * @param {boolean} featuredOnly - Si es true, solo devuelve eventos destacados.
 * @returns {Promise<{data: Array, error: object}>}
 */
export const getEvents = async (featuredOnly = false) => {
  try {
    let query = supabase
      .from('events')
      .select('*')
      .order('date', { ascending: true });

    if (featuredOnly) {
      query = query.eq('featured', true);
    }

    const { data, error } = await query;

    if (!error && data) {
      return { data, error: null };
    }
  } catch {
    // Supabase no disponible o tabla inexistente — usar fallback
  }

  // Fallback a datos mock
  let fallback = [...EVENTS].sort((a, b) => a.date.localeCompare(b.date));
  if (featuredOnly) fallback = fallback.filter(e => e.featured);
  return { data: fallback, error: null };
};

/**
 * Obtiene un evento específico por su slug.
 * @param {string} slug - Identificador de URL del evento.
 */
export const getEventBySlug = async (slug) => {
  try {
    const { data, error } = await supabase
      .from('events')
      .select('*')
      .eq('slug', slug)
      .single();

    if (!error && data) {
      return { data, error: null };
    }
  } catch {
    // Fallback
  }

  const fallback = EVENTS.find(e => e.slug === slug) || null;
  return { data: fallback, error: null };
};

/**
 * Obtiene los próximos eventos (no pasados).
 * @param {number} limit - Número máximo de eventos a devolver.
 */
export const getUpcomingEvents = async (limit = 10) => {
  const today = new Date().toISOString().split('T')[0];

  try {
    const { data, error } = await supabase
      .from('events')
      .select('*')
      .gte('date', today)
      .order('date', { ascending: true })
      .limit(limit);

    if (!error && data) {
      return { data, error: null };
    }
  } catch {
    // Fallback
  }

  const fallback = EVENTS
    .filter(e => e.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, limit);
  return { data: fallback, error: null };
};
