import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);

const slugs = ['arandano-mv-berries', 'arandano-o-blue-berry', 'mango-kent-misate', 'chirimoya-cumbe-conchucos', 'palta-hass-conchucos'];

for (const slug of slugs) {
  const { data: prod, error } = await supabase
    .from('products').select('id, producer_id, name, slug').eq('slug', slug).single();
  if (error || !prod) { console.log(`⚠ No encontrado: ${slug}`); continue; }

  // ¿Ya existe la relación N:M?
  const { data: existing } = await supabase
    .from('product_producers').select('product_id').eq('product_id', prod.id).eq('producer_id', prod.producer_id);
  if (existing && existing.length) {
    console.log(`• ${prod.name} (${slug}): ya existe en product_producers`);
    continue;
  }

  const { error: insErr } = await supabase
    .from('product_producers').insert({ product_id: prod.id, producer_id: prod.producer_id });
  if (insErr) { console.error(`  ERROR ${prod.name}: ${insErr.message}`); continue; }
  console.log(`+ ${prod.name} (${slug}): enlazado a product_producers`);
}
console.log('✅ Hecho');
