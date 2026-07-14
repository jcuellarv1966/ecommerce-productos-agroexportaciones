import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);
const APPLY = process.argv.includes('--apply');

// Pools de candidatos (solo hosts de stock libres: Unsplash/Pexels para la mayoría;
// para chirimoya, que Unsplash/Pexels apenas tienen 1 foto, se completa con Flickr CC
// de la misma fruta vía Openverse, todas verificadas antes de usar).
const CAND = {
  arandano: [
    'https://images.unsplash.com/photo-1498557850523-fd3d118b962e?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1502741338009-cac2772e18bc?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1519791883288-8d718936dd9e?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1423252695079-8a3d2c2ad1c3?auto=format&fit=crop&w=1200&q=80',
    'https://images.pexels.com/photos/4822613/pexels-photo-4822613.jpeg?auto=compress&cs=tinysrgb&w=1200',
    'https://images.pexels.com/photos/977691/pexels-photo-977691.jpeg?auto=compress&cs=tinysrgb&w=1200',
    'https://images.unsplash.com/photo-1456447193593-5755eb32dc13?auto=format&fit=crop&w=1200&q=80',
    'https://images.pexels.com/photos/288098/pexels-photo-288098.jpeg?auto=compress&cs=tinysrgb&w=1200',
  ],
  palta: [
    'https://images.unsplash.com/photo-1601039641847-7857b994d704?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1519162808019-7de1683fa2ad?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1611080626919-7cf5a9dbab5?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1589820363448-48ad1d4a3f88?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1573047205047-09c22c3f6db2?auto=format&fit=crop&w=1200&q=80',
    'https://images.pexels.com/photos/557659/pexels-photo-557659.jpeg?auto=compress&cs=tinysrgb&w=1200',
    'https://images.pexels.com/photos/2203935/pexels-photo-2203935.jpeg?auto=compress&cs=tinysrgb&w=1200',
    'https://images.pexels.com/photos/4047549/pexels-photo-4047549.jpeg?auto=compress&cs=tinysrgb&w=1200',
    'https://images.unsplash.com/photo-1598514983318-2f1922a7c5e8?auto=format&fit=crop&w=1200&q=80',
  ],
  chirimoya: [
    'https://images.unsplash.com/photo-1564849827938-7bbc8260293e?auto=format&fit=crop&w=1200&q=80',
    'https://live.staticflickr.com/3214/4039918448_769c6ac379_b.jpg',
    'https://live.staticflickr.com/7445/12442272965_6d8209477e_b.jpg',
    'https://live.staticflickr.com/4004/4347401807_d478655b40_b.jpg',
    'https://live.staticflickr.com/1383/1442089004_0683d5e3b3_b.jpg',
    'https://live.staticflickr.com/2693/4239051345_b6efe02767_b.jpg',
  ],
};

const ALT = {
  arandano: 'Arándanos (blueberries) de exportación',
  palta: 'Palta Hass de exportación',
  chirimoya: 'Chirimoya de exportación',
};
const keyBySlug = {
  'arandano-o-blue-berry': 'arandano',
  'arandano-mv-berries': 'arandano',
  'palta-hass-conchucos': 'palta',
  'chirimoya-cumbe-conchucos': 'chirimoya',
};

async function verify(url) {
  try {
    const res = await fetch(url, { method: 'GET', headers: { 'User-Agent': 'Mozilla/5.0 (AgroImageRepair)', 'Range': 'bytes=0-0' }, signal: AbortSignal.timeout(20000) });
    const ct = res.headers.get('content-type') || '';
    return (res.status === 200 || res.status === 206) && ct.startsWith('image/');
  } catch { return false; }
}

// Verificar pools por categoría (preservar orden para asignar distintas por producto).
const verifiedByKey = {};
for (const [k, list] of Object.entries(CAND)) {
  verifiedByKey[k] = [];
  for (const u of list) if (await verify(u)) verifiedByKey[k].push(u);
  console.log(`Categoría ${k}: ${verifiedByKey[k].length} candidatos válidos`);
}

const targets = Object.keys(keyBySlug);
const { data: prods } = await supabase.from('products').select('id, slug, name').in('slug', targets);

const cursor = {}; // avanza por categoría para que productos distintos usen distintas
let changed = 0;
for (const p of prods) {
  const key = keyBySlug[p.slug];
  const pool = verifiedByKey[key];
  const start = cursor[key] || 0;
  const pick = [];
  let i = start;
  let guard = 0;
  while (pick.length < 4 && guard < pool.length + 4) {
    const c = pool[i % pool.length];
    i++; guard++;
    if (pick.includes(c)) continue;
    pick.push(c);
  }
  cursor[key] = i;
  console.log(`\n${p.name}: 4 imagenes distintas:`);
  pick.forEach((u, pos) => console.log(`  [${pos}] ${u.slice(0, 60)}…`));
  if (APPLY) {
    const { error: de } = await supabase.from('product_images').delete().eq('product_id', p.id);
    if (de) { console.error('  ERROR delete', de.message); continue; }
    const rows = pick.map((url, pos) => ({ product_id: p.id, url, alt_text: ALT[key], position: pos }));
    const { error: ie } = await supabase.from('product_images').insert(rows);
    if (ie) console.error('  ERROR insert', ie.message); else changed += rows.length;
  }
}
console.log(`\n${APPLY ? 'Aplicado. Filas afectadas: ' + changed : 'Simulación. Usa --apply para escribir.'}`);
