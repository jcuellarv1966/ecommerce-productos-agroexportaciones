import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY || process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey || supabaseUrl.startsWith('/')) {
  console.error('Falta SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en .env (debe ser una URL completa, no /supabase).');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false } });

const TIMEOUT_MS = 12000;

async function checkUrl(url) {
  try {
    const res = await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(TIMEOUT_MS) });
    const contentType = res.headers.get('content-type') || '';
    return {
      status: res.status,
      ok: res.ok,
      isImage: contentType.startsWith('image/'),
      contentType,
    };
  } catch (err) {
    return { status: 0, ok: false, isImage: false, contentType: '', error: err.message };
  }
}

const { data: products, error: pErr } = await supabase
  .from('products')
  .select('id, name, slug, category, variety')
  .order('name');

if (pErr) {
  console.error('Error al consultar products:', pErr.message);
  process.exit(1);
}

console.log(`\n=== AUDITORÍA DE IMÁGENES ===`);
console.log(`Productos totales: ${products.length}`);

const { data: images, error: iErr } = await supabase
  .from('product_images')
  .select('id, url, alt_text, position, product_id')
  .order('product_id')
  .order('position');

if (iErr) {
  console.error('Error al consultar product_images:', iErr.message);
  process.exit(1);
}

const imagesByProduct = new Map();
for (const img of images) {
  if (!imagesByProduct.has(img.product_id)) imagesByProduct.set(img.product_id, []);
  imagesByProduct.get(img.product_id).push(img);
}

const missing = [];        // productos sin ninguna imagen
const broken = [];         // imágenes con URL rota / no imagen
const verifiedOk = [];     // imágenes válidas

for (const p of products) {
  const imgs = imagesByProduct.get(p.id) || [];
  if (imgs.length === 0) {
    missing.push(p);
    continue;
  }
  for (const img of imgs) {
    const r = await checkUrl(img.url);
    if (r.ok && r.isImage) {
      verifiedOk.push({ product: p.name, img });
    } else {
      broken.push({ product: p, img, check: r });
    }
  }
}

console.log(`\n--- RESUMEN ---`);
console.log(`Productos SIN imagen:        ${missing.length}`);
console.log(`Imágenes verificadas OK:     ${verifiedOk.length}`);
console.log(`Imágenes ROTAS/incorrectas:  ${broken.length}`);
console.log(`Imágenes totales en tabla:   ${images.length}`);

if (missing.length) {
  console.log(`\n--- PRODUCTOS SIN IMAGEN ---`);
  for (const p of missing) {
    console.log(`  - ${p.name} (${p.category} / ${p.variety})  slug=${p.slug}`);
  }
}

if (broken.length) {
  console.log(`\n--- IMÁGENES ROTAS / NO IMAGEN ---`);
  for (const b of broken) {
    const reason = b.check.error ? `ERROR ${b.check.error}` : `HTTP ${b.check.status} ${b.check.contentType || ''}`.trim();
    console.log(`  - [${b.product.name}] pos ${b.img.position} id=${b.img.id.slice(0, 8)}…  ${b.img.url}`);
    console.log(`      -> ${reason}`);
  }
}

console.log('\n=== FIN AUDITORÍA ===\n');

export { supabase, products, imagesByProduct, missing, broken, verifiedOk };
