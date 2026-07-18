import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import path from 'path';
dotenv.config({ path: path.resolve(process.cwd(), '.env') });
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);

const { data: products, error: e1 } = await supabase
  .from('products')
  .select('id, slug, name, category, is_active')
  .eq('is_active', true);

if (e1) { console.error('products', e1); process.exit(1); }

const { data: links, error: e2 } = await supabase
  .from('product_producers')
  .select('product_id');

if (e2) { console.error('product_producers', e2); process.exit(1); }

const withProducer = new Set(links.map(l => l.product_id));
const without = products.filter(p => !withProducer.has(p.id));

console.log(`Total productos activos: ${products.length}`);
console.log(`Productos con productor: ${withProducer.size}`);
console.log(`Productos SIN productor: ${without.length}`);
console.log('---');
for (const p of without) {
  console.log(JSON.stringify({ id: p.id, slug: p.slug, name: p.name, category: p.category }));
}
