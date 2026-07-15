import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';
config();
const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY, { auth: { persistSession: false } });
(async () => {
  const { data, error } = await sb
    .from('products')
    .select('id, name, category, price_usd_kg, monthly_volume, season_start, season_end')
    .eq('is_active', true)
    .limit(50);
  if (error) { console.error(error.message); process.exit(1); }
  console.log('producto | categoria | price_usd_kg | monthly_volume | temp');
  for (const p of data) {
    console.log(`${p.name} | ${p.category} | ${p.price_usd_kg} | ${p.monthly_volume} | ${p.season_start}-${p.season_end}`);
  }
})();
