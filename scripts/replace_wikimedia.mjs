import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY;
const APPLY = process.argv.includes('--apply');
const supabase = createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false } });

// Mapeo: URL actual (subcadena) -> [nueva URL, nuevo alt_text]
const REPLACEMENTS = [
  {
    match: 'upload.wikimedia.org/wikipedia/commons/9/92/Physalis.jpg',
    url: 'https://images.pexels.com/photos/5945913/pexels-photo-5945913.jpeg',
    alt: 'Aguaymanto (Physalis peruviana) orgánico de exportación',
  },
  {
    match: 'upload.wikimedia.org/wikipedia/commons/8/8a/Passiflora_edulis',
    url: 'https://images.pexels.com/photos/3963370/pexels-photo-3963370.jpeg',
    alt: 'Granadilla (Passiflora ligularis) orgánica de exportación',
  },
  {
    match: 'photo-1754594537133-796eb54f206c',
    url: 'https://images.pexels.com/photos/5945951/pexels-photo-5945951.jpeg',
    alt: 'Granadilla (Passiflora ligularis) orgánica de exportación',
  },
];

const { data: images, error } = await supabase
  .from('product_images')
  .select('id, url, alt_text, product_id, products(name)')
  .or(REPLACEMENTS.map((r) => `url.ilike.%${r.match}%`).join(','));

if (error) { console.error(error.message); process.exit(1); }

if (!images.length) {
  console.log('No se encontraron imágenes con las URLs indicadas (nada que reemplazar).');
  process.exit(0);
}

for (const img of images) {
  const rule = REPLACEMENTS.find((r) => img.url.includes(r.match));
  if (!rule) continue;
  console.log(`~ ${img.products?.name}: ${img.url.slice(0, 55)}…\n    -> ${rule.url}`);
  if (APPLY) {
    const { error: e } = await supabase
      .from('product_images')
      .update({ url: rule.url, alt_text: rule.alt })
      .eq('id', img.id);
    if (e) console.error('   ERROR:', e.message);
  }
}

console.log(APPLY ? '\n✅ Imágenes actualizadas.' : '\nℹ️  Ejecuta con --apply para escribir en la BD.');
