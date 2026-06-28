import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_ANON_KEY);

const { data, error } = await supabase
  .from('products')
  .select('id, name, slug, category, variety')
  .eq('is_active', true)
  .order('name');

if (error) { console.error(error); process.exit(1); }

for (const p of data) {
  console.log(`${p.name} | ${p.category} | ${p.variety || '-'} | ${p.slug}`);
}
