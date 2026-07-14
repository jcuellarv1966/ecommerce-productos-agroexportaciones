import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);

const { data: producers, error: e1 } = await supabase
  .from('producers')
  .select('id, farm_name, zone, founded_year, export_since')
  .eq('is_active', true);

if (e1) { console.error('producers', e1); process.exit(1); }

const { data: products, error: e2 } = await supabase
  .from('products')
  .select('producer_id')
  .eq('is_active', true);

if (e2) { console.error('products', e2); process.exit(1); }

const withProducts = new Set(products.map(p => p.producer_id));
const without = producers.filter(p => !withProducts.has(p.id));

console.log(`Total productores activos: ${producers.length}`);
console.log(`Productores con productos: ${withProducts.size}`);
console.log(`Productores SIN productos: ${without.length}`);
console.log('---');
for (const p of without) {
  console.log(JSON.stringify({ id: p.id, farm_name: p.farm_name, zone: p.zone, founded_year: p.founded_year, export_since: p.export_since }));
}
