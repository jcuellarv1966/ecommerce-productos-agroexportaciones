import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Faltan VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY en .env');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const { data: images, error } = await supabase
  .from('product_images')
  .select('id, url, alt_text, product_id, products!inner(name, slug)')
  .order('product_id');

if (error) {
  console.error('Error al consultar product_images:', error.message);
  process.exit(1);
}

console.log(`\nTotal de imágenes registradas: ${images.length}`);
console.log('Verificando URLs...\n');

let total = images.length;
let ok = 0;
let fail = 0;

for (const img of images) {
  const productName = img.products?.name ?? '(sin producto)';
  const url = img.url;

  process.stdout.write(`  ${img.id.slice(0, 8)}…  ${productName.slice(0, 30).padEnd(30)}  `);

  try {
    const res = await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(10000) });
    const contentType = res.headers.get('content-type') || '';
    const isImage = contentType.startsWith('image/');

    if (res.ok && isImage) {
      console.log(`✓ 200 (${contentType})`);
      ok++;
    } else if (res.ok && !isImage) {
      console.log(`✗ 200 pero content-type="${contentType}" (no es imagen)`);
      fail++;
    } else {
      console.log(`✗ HTTP ${res.status} (${res.statusText})`);
      fail++;
    }
  } catch (err) {
    console.log(`✗ ERROR: ${err.message}`);
    fail++;
  }
}

console.log(`\nResumen:`);
console.log(`  Total verificadas: ${total}`);
console.log(`  Correctas:         ${ok}`);
console.log(`  Con problemas:      ${fail}`);
console.log('');
