import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

const { data: images, error } = await supabase
  .from('product_images')
  .select('id, url, alt_text, product_id, products!inner(name, slug)')
  .order('product_id');

if (error) {
  console.error('Error:', error.message);
  process.exit(1);
}

for (const img of images) {
  try {
    const res = await fetch(img.url, { method: 'HEAD', signal: AbortSignal.timeout(10000) });
    if (!res.ok) {
      console.log(`${img.id}  |  ${img.products?.name}  |  ${img.url}  |  HTTP ${res.status}`);
    }
  } catch (err) {
    console.log(`${img.id}  |  ${img.products?.name}  |  ${img.url}  |  ERROR: ${err.message}`);
  }
}
