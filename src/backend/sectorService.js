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