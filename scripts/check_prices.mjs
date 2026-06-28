import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_ANON_KEY);

const { data: products, error } = await supabase
  .from('products')
  .select('id, name, slug, category, price_usd_kg, price_cif_kg')
  .eq('is_active', true)
  .order('name');

if (error) { console.error(error); process.exit(1); }

const { data: transactions, error: err2 } = await supabase
  .from('market_transactions')
  .select('id, product_id, date, price_usd_kg, volume_kg')
  .gte('date', '2025-01-01')
  .lte('date', '2026-05-31')
  .order('date');

if (err2) { console.error(err2); }

console.log('=== PRODUCTOS ===');
for (const p of products) {
  const tx = transactions?.filter(t => t.product_id === p.id) || [];
  const txMonths = [...new Set(tx.map(t => t.date.slice(0, 7)))].sort();
  console.log(`${p.price_usd_kg?.toFixed(2)?.padStart(8) || '   NULL'}  ${p.name.padEnd(35)}  ${p.category.padEnd(12)}  tx:${String(tx.length).padStart(3)}  meses:${txMonths.join(',')}`);
}

console.log(`\n=== TOTAL: ${products.length} productos, ${transactions?.length || 0} transacciones ===`);
