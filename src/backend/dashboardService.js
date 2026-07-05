import { supabase } from '../lib/supabase';

const BUYER_COLS = 'buyer_id, full_name, company_name, country, contact_email, is_verified, product_interests, total_inquiries';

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
