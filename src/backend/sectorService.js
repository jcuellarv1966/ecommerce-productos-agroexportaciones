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
    const [highlightsRes, topCompaniesRes, partnershipsRes] = await Promise.all([
      supabase
        .from('sector_highlights')
        .select('*')
        .eq('quarter', quarter)
        .eq('year', year)
        .eq('is_active', true)
        .order('total_exports_usd_bn', { ascending: false, nullsFirst: false })
        .limit(1),
      supabase
        .from('sector_top_companies')
        .select('*')
        .eq('quarter', quarter)
        .eq('year', year)
        .eq('is_active', true)
        .order('rank', { ascending: true }),
      supabase
        .from('sector_partnerships')
        .select('*')
        .eq('is_active', true)
    ]);

    if (!highlightsRes.error && highlightsRes.data && highlightsRes.data.length > 0) {
      const result = {
        ...highlightsRes.data[0],
        top_companies: topCompaniesRes.data || [],
        ancash_partnerships: partnershipsRes.data || []
      };
      return { data: result, error: null };
    }
  } catch (err) {
    console.warn('Error fetching real sector KPIs, falling back to mock:', err);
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
/**
 * Obtiene el resumen diario de la plataforma.
 * Primero intenta desde la tabla daily_summary (datos curados
 * de fuentes institucionales), luego desde la vista dinámica
 * v_daily_coverage (productores activos), y finalmente fallback
 * a mock data.
 * @returns {Promise<{data: object, error: object}>}
 */
export const getDailySummary = async () => {
  // 1. Intentar desde tabla curada con datos institucionales
  try {
    const { data, error } = await supabase
      .from('daily_summary')
      .select('*')
      .eq('is_active', true)
      .order('reference_date', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!error && data) {
      return { data, error: null };
    }
  } catch {
    // Fallback al siguiente intento
  }

  // 2. Fallback: cobertura desde productores activos
  try {
    const [covResult, txResult] = await Promise.all([
      supabase.from('v_daily_coverage').select('*').maybeSingle(),
      supabase.from('market_transactions').select('*', { count: 'exact', head: true }),
    ]);

    const coverage = covResult.data || { total_valleys: 0, valley_names: [], total_producers: 0 };
    const txCount = txResult.count || 0;

    if (coverage.total_valleys > 0) {
      return {
        data: {
          reference_date: new Date().toISOString().split('T')[0],
          volume_tons: null,
          total_usd_m: null,
          transaction_count: txCount,
          volume_vs_yesterday_pct: null,
          total_vs_yesterday_pct: null,
          active_valleys_count: coverage.total_valleys,
          active_valley_names: coverage.valley_names || [],
          active_producers_count: coverage.total_producers,
          active_products_count: null,
          source: 'AgroAncash · Áncash (en vivo)',
        },
        error: null,
      };
    }
  } catch {
    // Fallback a mock
  }

  return { data: null, error: null };
};

export const getTopProductsYTD = async (year = 2026, monthPeriod = 3) => {
  // 1. Intentar desde tabla curada filtrada por Ancash (si tiene datos de la región)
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

  // 2. Fallback: vista dinámica filtrada solo por transacciones de Región Ancash
  try {
    const { data, error } = await supabase
      .from('v_top_products_ytd_ancash')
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