import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import path from 'path';
dotenv.config({ path: path.resolve(process.cwd(), '.env') });
const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);

const { data: producers, error: e1 } = await sb
  .from('producers')
  .select('id, farm_name, zone')
  .eq('is_active', true);
if (e1) { console.error('producers', e1); process.exit(1); }

const { data: tx, error: e2 } = await sb
  .from('market_transactions')
  .select('producer_id');
if (e2) { console.error('market_transactions', e2); process.exit(1); }

const withTx = new Set(tx.map(t => t.producer_id));
const without = producers.filter(p => !withTx.has(p.id));

console.log(`Total productores activos: ${producers.length}`);
console.log(`Productores CON transacciones: ${withTx.size}`);
console.log(`Productores SIN transacciones: ${without.length}`);
console.log('---');
for (const p of without) {
  console.log(JSON.stringify({ id: p.id, farm_name: p.farm_name, zone: p.zone }));
}
