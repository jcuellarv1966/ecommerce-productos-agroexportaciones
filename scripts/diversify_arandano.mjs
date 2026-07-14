import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);
const APPLY = process.argv.includes('--apply');

const SETS = {
  // Primer arándano: solo Unsplash/Pexels (ya verificadas)
  'arandano-o-blue-berry': [
    'https://images.unsplash.com/photo-1498557850523-fd3d118b962e?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1502741338009-cac2772e18bc?auto=format&fit=crop&w=1200&q=80',
    'https://images.pexels.com/photos/4822613/pexels-photo-4822613.jpeg?auto=compress&cs=tinysrgb&w=1200',
    'https://images.pexels.com/photos/288098/pexels-photo-288098.jpeg?auto=compress&cs=tinysrgb&w=1200',
  ],
  // Segundo arándano: fotos CC reales de arándano (Flickr vía Openverse), distintas al primero
  'arandano-mv-berries': [
    'https://live.staticflickr.com/188/451409717_691f0c25b6.jpg',
    'https://live.staticflickr.com/3647/3499099856_1c440f3ed1_b.jpg',
    'https://live.staticflickr.com/3117/2735591858_e208a013cd_b.jpg',
    'https://live.staticflickr.com/6101/6299792743_efb8c336ca_b.jpg',
  ],
};
const ALT = 'Arándanos (blueberries) de exportación';

async function verify(url) {
  try {
    const res = await fetch(url, { method: 'GET', headers: { 'User-Agent': 'Mozilla/5.0 (AgroImageRepair)', 'Range': 'bytes=0-0' }, signal: AbortSignal.timeout(20000) });
    const ct = res.headers.get('content-type') || '';
    return (res.status === 200 || res.status === 206) && ct.startsWith('image/');
  } catch { return false; }
}

let changed = 0;
for (const [slug, urls] of Object.entries(SETS)) {
  const ok = await Promise.all(urls.map(verify));
  const valid = urls.filter((_, i) => ok[i]);
  console.log(`${slug}: ${valid.length}/4 válidas`);
  valid.forEach((u, i) => console.log(`  [${i}] ${u.slice(0, 60)}…`));
  if (valid.length !== 4) { console.log('  ⚠ faltan URLs válidas'); continue; }
  if (APPLY) {
    const { data: p } = await supabase.from('products').select('id').eq('slug', slug).limit(1);
    const pid = p[0].id;
    const { error: de } = await supabase.from('product_images').delete().eq('product_id', pid);
    if (de) { console.error('  ERROR delete', de.message); continue; }
    const rows = valid.map((url, pos) => ({ product_id: pid, url, alt_text: ALT, position: pos }));
    const { error: ie } = await supabase.from('product_images').insert(rows);
    if (ie) console.error('  ERROR insert', ie.message); else changed += rows.length;
  }
}
console.log(`\n${APPLY ? 'Aplicado. Filas afectadas: ' + changed : 'Simulación. Usa --apply para escribir.'}`);
