/**
 * newsService.js
 * Servicio para gestionar las noticias y comunicados del sector.
 * Intenta Supabase y usa datos mock como fallback silencioso.
 */

import { supabase } from '../lib/supabase';
import { NEWS } from '../data/mockData';

/**
 * Obtiene todas las noticias disponibles.
 * @param {boolean} featuredOnly - Si es true, solo devuelve noticias destacadas.
 * @param {number} limit - Número máximo de noticias a devolver.
 * @returns {Promise<{data: Array, error: object}>}
 */
export const getNews = async (featuredOnly = false, limit = 10) => {
  try {
    let query = supabase
      .from('news')
      .select('*')
      .order('date', { ascending: false });

    if (featuredOnly) {
      query = query.eq('featured', true);
    }

    if (limit) {
      query = query.limit(limit);
    }

    const { data, error } = await query;

    if (!error && data) {
      return { data, error: null };
    }
  } catch {
    // Supabase no disponible o tabla inexistente — usar fallback
  }

  // Fallback a datos mock
  let fallback = [...NEWS].sort((a, b) => b.date.localeCompare(a.date));
  if (featuredOnly) fallback = fallback.filter(n => n.featured);
  if (limit) fallback = fallback.slice(0, limit);
  return { data: fallback, error: null };
};

/**
 * Obtiene una noticia específica por su slug.
 * @param {string} slug - Identificador de URL de la noticia.
 */
export const getNewsBySlug = async (slug) => {
  try {
    const { data, error } = await supabase
      .from('news')
      .select('*')
      .eq('slug', slug)
      .maybeSingle();

    if (!error && data) {
      return { data, error: null };
    }
  } catch {
    // Fallback
  }

  const fallback = NEWS.find(n => n.slug === slug) || null;
  return { data: fallback, error: null };
};

/**
 * Obtiene noticias por categoría.
 * @param {string} category - Categoría de la noticia.
 */
export const getNewsByCategory = async (category) => {
  try {
    const { data, error } = await supabase
      .from('news')
      .select('*')
      .eq('category', category)
      .order('date', { ascending: false });

    if (!error && data) {
      return { data, error: null };
    }
  } catch {
    // Fallback
  }

  const fallback = NEWS
    .filter(n => n.category === category)
    .sort((a, b) => b.date.localeCompare(a.date));
  return { data: fallback, error: null };
};
