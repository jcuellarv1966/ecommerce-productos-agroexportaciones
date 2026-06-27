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
  .select('id, url, alt_text, position, product_id, products!inner(name, slug)')
  .in('id', [
    'b4a62388-993b-4a8a-93e5-9179de1a9a4d',
    'de98dbb1-9309-4d53-b52b-df7b4614e9f9',
    '3413ed18-1c98-424a-a962-402fd636384e',
  ])
  .order('position');

if (error) {
  console.error('Error:', error.message);
  process.exit(1);
}

for (const img of images) {
  console.log(JSON.stringify({
    id: img.id,
    producto: img.products?.name,
    slug: img.products?.slug,
    position: img.position,
    alt_text: img.alt_text,
    url: img.url,
  }, null, 2));
}
