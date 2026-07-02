import { supabase } from '../lib/supabase';

export const getInternationalBuyers = async () => {
  const { data, error } = await supabase
    .from('v_international_buyers')
    .select('*')
    .order('company_name');
  return { data, error };
};

export const getNationalBuyers = async () => {
  const { data, error } = await supabase
    .from('v_national_buyers')
    .select('*')
    .order('company_name');
  return { data, error };
};

export const getAncashExportSummary = async () => {
  const { data, error } = await supabase
    .from('v_ancash_export_summary')
    .select('*')
    .order('zone');
  return { data, error };
};
