/**
 * statsService.js
 * Servicio para gestionar las métricas clave (Stats) de AgroAncash.
 * Intenta Supabase y usa datos mock como fallback silencioso.
 */

import { supabase } from '../lib/supabase';
import {
  Users, MapPin, TrendingUp, Globe2, MapPinned,
  Award, ShieldCheck, Leaf, Heart, Target, Eye, Sprout
} from 'lucide-react';

/**
 * Datos mock de fallback (hardcoded original de AboutPage.jsx)
 */
const MOCK_STATS = [
  { label: 'Productores', value: '186', iconName: 'Users', rawValue: 186, unit: 'count' },
  { label: 'Valles', value: '5', iconName: 'MapPin', rawValue: 5, unit: 'count' },
  { label: 'Exportado YTD', value: 'USD 487M', iconName: 'TrendingUp', rawValue: 487000000, unit: 'usd' },
  { label: 'Países destino', value: '40+', iconName: 'Globe2', rawValue: 40, unit: 'countries' },
];

/**
 * Mapa estático de nombre de icono a componente de lucide-react.
 */
const ICON_MAP = {
  Users,
  MapPin,
  TrendingUp,
  Globe2,
  MapPinned,
  Award,
  ShieldCheck,
  Leaf,
  Heart,
  Target,
  Eye,
  Sprout,
};

/**
 * Obtiene el componente de icono por nombre.
 * @param {string} iconName - Nombre del icono.
 * @returns {Component} - Componente de lucide-react.
 */
const getIconComponent = (iconName) => {
  return ICON_MAP[iconName] || ICON_MAP.Users;
};

/**
 * Formatea stats de BD para el frontend.
 * @param {Array} data - Datos crudos de Supabase.
 * @returns {Array} - Datos con icon component resuelto.
 */
const formatStats = (data) => {
  if (!data) return [];
  return data.map(stat => ({
    label: stat.label,
    value: stat.value,
    rawValue: stat.raw_value,
    unit: stat.unit,
    iconName: stat.icon_name,
    Icon: getIconComponent(stat.icon_name),
    description: stat.description,
  }));
};

/**
 * Obtiene todas las métricas activas.
 * @returns {Promise<{data: Array, error: object}>}
 */
export const getStats = async () => {
  try {
    const { data, error } = await supabase
      .from('stats')
      .select('*')
      .eq('is_active', true)
      .order('sort_order', { ascending: true });

    if (!error && data) {
      return { data: formatStats(data), error: null };
    }
  } catch {
    // Supabase no disponible o tabla inexistente — usar fallback
  }

  // Fallback a datos mock
  return { data: MOCK_STATS.map(s => ({ ...s, Icon: getIconComponent(s.iconName) })), error: null };
};