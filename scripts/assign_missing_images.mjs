import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { fileURLToPath } from 'url';
import path from 'path';
import { readFile } from 'fs/promises';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);

const PER_PRODUCT = 4;
const TIMEOUT_MS = 15000;

// Mapeo producto (slug) -> categoría del pool de imágenes.
const TARGETS = [
  { slug: 'arandano-mv-berries', cat: 'arandano' },
  { slug: 'arandano-o-blue-berry', cat: 'arandano' },
  { slug: 'mango-kent-misate', cat: 'mango' },
  { slug: 'chirimoya-cumbe-conchucos', cat: 'chirimoya' },
  { slug: 'palta-hass-conchucos', cat: 'palta' },
];

const ALT = {
  arandano: 'Arándanos (blueberries) frescos de exportación',
  mango: 'Mango Kent de exportación',
  chirimoya: 'Chirimoya de exportación',
  palta: 'Palta Hass de exportación',
};

const poolRaw = JSON.parse(await readFile(path.resolve(__dirname, 'product_images_pool.json'), 'utf8'));

// Cursor por categoría para asignar porciones DISTINTAS (clave para 2 productos
// en la misma categoría: arándano).
const cursorByCat = new Map();
const globalUsed = new Set();

function nextSlice(cat) {
  const pool = (poolRaw[cat] || []).map((im) => ({ url: im.url, alt: ALT[cat] }));
  if (!pool.length) return [];
  const start = cursorByCat.get(cat) || 0;
  const slice = [];
  let idx = start;
  let guard = 0;
  while (slice.length < PER_PRODUCT && guard < pool.length * 4 + 4) {
    const im = pool[idx % pool.length];
    idx++; guard++;
    if (globalUsed.has(im.url)) continue;
    globalUsed.add(im.url);
    slice.push(im);
  }
  cursorByCat.set(cat, idx);
  return slice;
}

async function checkUrl(url) {
  try {
    const res = await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(TIMEOUT_MS) });
    const ct = res.headers.get('content-type') || '';
    if (res.ok && ct.startsWith('image/')) return true;
  } catch { /* caer a GET */ }
  try {
    const res = await fetch(url, { method: 'GET', headers: { Range: 'bytes=0-0' }, signal: AbortSignal.timeout(TIMEOUT_MS) });
    const ct = res.headers.get('content-type') || '';
    return (res.status === 200 || res.status === 206) && ct.startsWith('image/');
  } catch {
    return false;
  }
}

let inserted = 0;
for (const t of TARGETS) {
  const { data: prod, error } = await supabase
    .from('products').select('id, name, slug').eq('slug', t.slug).limit(1);
  if (error || !prod.length) { console.log(`⚠ No encontrado: ${t.slug}`); continue; }
  const product = prod[0];

  // ¿Ya tiene imágenes? Si las tiene, omitir.
  const { data: exist } = await supabase.from('product_images').select('id').eq('product_id', product.id);
  if (exist && exist.length) { console.log(`• ${product.name}: ya tiene ${exist.length} imagen(es), se omite`); continue; }

  let slice = nextSlice(t.cat);
  // Verificar disponibilidad HTTP; si alguna falla, reemplazarla por la siguiente
  // del pool que sí responda.
  const verified = [];
  const usedLocal = new Set();
  for (const im of slice) {
    if (usedLocal.has(im.url)) continue;
    const ok = await checkUrl(im.url);
    if (ok) { verified.push(im); usedLocal.add(im.url); }
    else console.log(`  ✗ imagen rota, se descarta: ${im.url.slice(0, 60)}…`);
  }
  // Completar con más candidatos del pool si faltan.
  const poolExtra = (poolRaw[t.cat] || []).map((im) => ({ url: im.url, alt: ALT[t.cat] }));
  let ei = 0;
  while (verified.length < PER_PRODUCT && ei < poolExtra.length * 3) {
    const im = poolExtra[ei % poolExtra.length]; ei++;
    if (usedLocal.has(im.url) || globalUsed.has(im.url)) continue;
    const ok = await checkUrl(im.url);
    if (ok) { verified.push(im); usedLocal.add(im.url); globalUsed.add(im.url); }
  }

  if (!verified.length) { console.log(`⚠ ${product.name}: sin imágenes válidas`); continue; }

  const rows = verified.map((im, pos) => ({ product_id: product.id, url: im.url, alt_text: im.alt, position: pos }));
  const { error: insErr } = await supabase.from('product_images').insert(rows);
  if (insErr) { console.error(`  ERROR insert ${product.name}: ${insErr.message}`); continue; }
  inserted += rows.length;
  console.log(`+ ${product.name} (${product.slug}): ${rows.length} imagen(es) insertadas`);
}

console.log(`\n✅ Total imágenes insertadas: ${inserted}`);
