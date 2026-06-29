/**
 * sectorService.js
 * Servicio para gestionar los datos sectoriales y estadísticas.
 * Intenta Supabase y usa datos mock como fallback silencioso.
 */

import { supabase } from '../lib/supabase';
import { SECTOR_KPIS } from '../data/mockData';

/**
 * Obtiene los KPIs del sector para un trimestre específico.
 * @param {string} quarter - Trimestre (ej: 'Q1', 'Q2', 'Q3', 'Q4').
 * @param {number} year - Año (ej: 2026).
 * @returns {Promise<{data: object, error: object}>}
 */
export const getSectorKPI = async (quarter = 'Q1', year = 2026) => {
  try {
    const { data, error } = await supabase
      .from('sector_highlights')
      .select('*')
      .eq('quarter', quarter)
      .eq('year', year)
      .eq('is_active', true)
      .maybeSingle();

    if (!error && data) {
      return { data, error: null };
    }
  } catch {
    // Supabase no disponible o tabla inexistente — usar fallback
  }

  // Fallback a datos mock
  const fallback = SECTOR_KPIS.find(k => k.quarter === quarter && k.year === year) || null;
  return { data: fallback, error: null };
};

/**
 * Obtiene los KPIs del sector para el trimestre actual.
 */
export const getCurrentSectorKPI = async () => {
  const now = new Date();
  const year = now.getFullYear();
  const quarter = `Q${Math.floor((now.getMonth() + 3) / 3)}`;
  return getSectorKPI(quarter, year);
};

/**
 * Obtiene los indicadores económicos del sector.
 * @param {string} indicatorType - Tipo de indicador (ej: 'transactions', 'producers', 'exports').
 * @param {string} period - Período (ej: 'YTD', 'Q1', 'Q2').
 * @returns {Promise<{data: object, error: object}>}
 */
export const getSectorIndicators = async (indicatorType = 'transactions', period = 'YTD') => {
  try {
    const { data, error } = await supabase
      .from('sector_indicators')
      .select('*')
      .eq('type', indicatorType)
      .eq('period', period)
      .eq('is_active', true)
      .maybeSingle();

    if (!error && data) {
      return { data, error: null };
    }
  } catch {
    // Fallback
  }

  // Fallback a datos mock - por ahora retorna null
  return { data: null, error: null };
};

/**
 * Obtiene el ranking YTD de productos agroexportados.
 * Primero intenta desde la tabla top_products_ytd (datos curados
 * de fuentes institucionales), luego desde la vista dinámica
 * v_top_products_ytd (market_transactions), y finalmente fallback
 * a mock data.
 * @param {number} year - Año (default: 2026).
 * @param {number} monthPeriod - Mes de corte (default: 3 = Q1).
 * @returns {Promise<{data: Array, error: object}>}
 */
export const getTopProductsYTD = async (year = 2026, monthPeriod = 3) => {
  // 1. Intentar desde tabla curada con datos institucionales
  try {
    const { data, error } = await supabase
      .from('top_products_ytd')
      .select('*')
      .eq('year', year)
      .eq('month_period', monthPeriod)
      .eq('is_active', true)
      .order('rank', { ascending: true });

    if (!error && data && data.length > 0) {
      return {
        data: data.map(p => ({
          product: p.product_name,
          volume: Number(p.volume_tons) || 0,
          share: Number(p.share_pct) || 0,
          ytd: `${p.ytd_growth_pct >= 0 ? '+' : ''}${p.ytd_growth_pct}%`,
        })),
        error: null,
      };
    }
  } catch {
    // Fallback al siguiente intento
  }

  // 2. Fallback: intentar desde vista dinámica v_top_products_ytd
  try {
    const { data, error } = await supabase
      .from('v_top_products_ytd')
      .select('*')
      .order('rank', { ascending: true });

    if (!error && data && data.length > 0) {
      return {
        data: data.map(p => ({
          product: p.product_name,
          volume: Number(p.volume_tons) || 0,
          share: Number(p.share_pct) || 0,
          ytd: '—',
        })),
        error: null,
      };
    }
  } catch {
    // Fallback a mock
  }

  return { data: null, error: null };
};