import { supabase } from '../lib/supabase';

const BUYER_COLS = 'buyer_id, full_name, company_name, country, contact_email, phone, website, address, ruc, avatar_url, is_verified, product_interests, total_inquiries';

export const getInternationalBuyerById = async (buyerId) => {
  const { data, error } = await supabase
    .from('v_international_buyers')
    .select('*')
    .eq('buyer_id', buyerId)
    .single();
  return { data, error };
};

export const getNationalBuyerById = async (buyerId) => {
  const { data, error } = await supabase
    .from('v_national_buyers')
    .select('*')
    .eq('buyer_id', buyerId)
    .single();
  return { data, error };
};

export const getInternationalBuyers = async () => {
  const { data, error } = await supabase
    .from('v_international_buyers')
    .select(BUYER_COLS)
    .order('company_name');
  return { data, error };
};

export const getNationalBuyers = async () => {
  const { data, error } = await supabase
    .from('v_national_buyers')
    .select(BUYER_COLS)
    .order('company_name');
  return { data, error };
};

export const getAncashExportSummary = async () => {
  const { data, error } = await supabase
    .from('v_ancash_export_summary')
    .select('zone, producer_count, verified_producers, total_hectares, avg_hectares, total_campaign_2026_ton, product_count, certification_count, destination_count, products_per_zone')
    .order('zone');
  return { data, error };
};

export const getExportProductTotal = async () => {
  const { count, error } = await supabase
    .from('products')
    .select('id', { count: 'exact', head: true })
    .eq('is_active', true);
  return { count: count || 0, error };
};

export const getExportCertificationTotal = async () => {
  const { count, error } = await supabase
    .from('certifications')
    .select('id', { count: 'exact', head: true });
  return { count: count || 0, error };
};

export const getExportDestinationTotal = async () => {
  const { data, error } = await supabase
    .from('producer_destinations')
    .select('country');
  if (error) return { count: 0, error };
  const unique = new Set((data || []).map(d => d.country));
  return { count: unique.size, error: null };
};
