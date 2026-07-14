import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);
const APPLY = process.argv.includes('--apply');

// Solo Unsplash/Pexels (hosts estables, sin rate-limit de hotlinking).
const CAND = {
  arandano: [
    'https://images.unsplash.com/photo-1498557850523-fd3d118b962e?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1502741338009-cac2772e18bc?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1519791883288-8d718936dd9e?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1423252695079-8a3d2c2ad1c3?auto=format&fit=crop&w=1200&q=80',
    'https://images.pexels.com/photos/4822613/pexels-photo-4822613.jpeg?auto=compress&cs=tinysrgb&w=1200',
    'https://images.pexels.com/photos/977691/pexels-photo-977691.jpeg?auto=compress&cs=tinysrgb&w=1200',
  ],
  palta: [
    'https://images.unsplash.com/photo-1601039641847-7857b994d704?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1519162808019-7de1683fa2ad?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1611080626919-7cf5a9dbab5?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1589820363448-48ad1d4a3f88?auto=format&fit=crop&w=1200&q=80',
  ],
  mango: [
    'https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1591073113125-e46713c829ed?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?auto=format&fit=crop&w=1200&q=80',
    'https://images.pexels.com/photos/22944714/pexels-photo-22944714.jpeg?auto=compress&cs=tinysrgb&w=1200',
  ],
};

const ALT = { arandano: 'Arándanos (blueberries) de exportación', palta: 'Palta Hass de exportación', mango: 'Mango de exportación' };
const keyBySlug = {
  'arandano-o-blue-berry': 'arandano',
  'arandano-mv-berries': 'arandano',
  'palta-hass-conchucos': 'palta',
  'mango-kent-misate': 'mango',
};

async function verify(url) {
  try {
    const res = await fetch(url, { method: 'GET', headers: { 'User-Agent': 'Mozilla/5.0 (AgroImageRepair)', 'Range': 'bytes=0-0' }, signal: AbortSignal.timeout(15000) });
    const ct = res.headers.get('content-type') || '';
    return (res.status === 200 || res.status === 206) && ct.startsWith('image/');
  } catch { return false; }
}

// Precargar candidatos verificados por categoría (en orden, sin repetir).
const verifiedByKey = {};
for (const [k, list] of Object.entries(CAND)) {
  verifiedByKey[k] = [];
  for (const u of list) if (await verify(u)) verifiedByKey[k].push(u);
  console.log(`Categoría ${k}: ${verifiedByKey[k].length} candidatos válidos`);
}

const targets = Object.keys(keyBySlug);
const { data: prods } = await supabase.from('products').select('id, slug, name').in('slug', targets);

let changed = 0;
for (const p of prods) {
  const key = keyBySlug[p.slug];
  const { data: imgs } = await supabase.from('product_images').select('id, url, position').eq('product_id', p.id).order('position');
  const pool = verifiedByKey[key];
  const used = new Set(imgs.filter(i => !i.url.includes('upload.wikimedia.org')).map(i => i.url));
  let ci = 0;
  for (const im of imgs) {
    if (!im.url.includes('upload.wikimedia.org')) continue;
    // siguiente candidato válido no usado en este producto
    let repl = null;
    while (ci < pool.length) { const c = pool[ci++]; if (!used.has(c)) { repl = c; break; } }
    if (!repl && pool.length) repl = pool[0]; // fallback: duplicar
    if (!repl) { console.log(`  ${p.name}: sin reemplazo para pos ${im.position}`); continue; }
    console.log(`${p.name}: Wikimedia pos ${im.position} -> ${repl.slice(0, 55)}…`);
    used.add(repl);
    if (APPLY) {
      const { error } = await supabase.from('product_images').update({ url: repl, alt_text: ALT[key] }).eq('id', im.id);
      if (error) console.error('   ERROR', error.message); else changed++;
    }
  }
}
console.log(`\n${APPLY ? 'Aplicado. Filas afectadas: ' + changed : 'Simulación. Usa --apply para escribir.'}`);
