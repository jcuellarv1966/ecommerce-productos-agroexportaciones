import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);
const APPLY = process.argv.includes('--apply');

// Candidatos (Unsplash/Pexels, hosts estables). SOLO se usan tras verificarse.
const CAND = {
  cafe: [
    'https://images.unsplash.com/photo-1497515114629-f71d768fd07c?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1497935586351-b67a49e012bf?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1447932112546-2e7ef6a6e5c3?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=1200&q=80',
    'https://images.pexels.com/photos/8946931/pexels-photo-8946931.jpeg?auto=compress&cs=tinysrgb&w=1200',
    'https://images.pexels.com/photos/4109745/pexels-photo-4109745.jpeg?auto=compress&cs=tinysrgb&w=1200',
  ],
  cacao: [
    'https://images.unsplash.com/photo-1606312619070-d48b4c652a52?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1481391319762-47dff72954d9?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1614088685112-0a760b71a3c8?auto=format&fit=crop&w=1200&q=80',
    'https://images.pexels.com/photos/918327/pexels-photo-918327.jpeg?auto=compress&cs=tinysrgb&w=1200',
    'https://images.pexels.com/photos/6599084/pexels-photo-6599084.jpeg?auto=compress&cs=tinysrgb&w=1200',
  ],
  palta: [
    'https://images.unsplash.com/photo-1601039641847-7857b994d704?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1519162808019-7de1683fa2ad?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1611080626919-7cf5a9dbab5?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1589820363448-48ad1d4a3f88?auto=format&fit=crop&w=1200&q=80',
  ],
  chirimoya: [
    'https://images.unsplash.com/photo-1564849827938-7bbc8260293e?auto=format&fit=crop&w=1200&q=80',
  ],
};

const ALT = {
  cafe: 'Café arábigo especial de exportación',
  cacao: 'Cacao fino de aroma de exportación',
  palta: 'Palta Hass de exportación',
  chirimoya: 'Chirimoya de exportación',
};

async function verify(url) {
  try {
    const res = await fetch(url, { method: 'GET', headers: { 'User-Agent': 'Mozilla/5.0 (AgroImageRepair)', 'Range': 'bytes=0-0' }, signal: AbortSignal.timeout(15000) });
    const ct = res.headers.get('content-type') || '';
    return (res.status === 200 || res.status === 206) && ct.startsWith('image/');
  } catch { return false; }
}

// Verificar y devolver hasta n URLs válidas y distintas para una categoría.
async function pickValid(key, n, avoid = new Set()) {
  const out = [];
  for (const u of CAND[key]) {
    if (avoid.has(u)) continue;
    if (await verify(u)) { out.push(u); avoid.add(u); }
    if (out.length >= n) break;
  }
  return out;
}

const targets = ['cafe-arabigo-especial', 'cacao-fino-aroma-conchucos', 'palta-hass-conchucos', 'chirimoya-cumbe-conchucos'];
const { data: prods, error } = await supabase.from('products').select('id, slug, name').in('slug', targets);
if (error) { console.error(error); process.exit(1); }

const keyBySlug = {
  'cafe-arabigo-especial': 'cafe',
  'cacao-fino-aroma-conchucos': 'cacao',
  'palta-hass-conchucos': 'palta',
  'chirimoya-cumbe-conchucos': 'chirimoya',
};

let changed = 0;
for (const p of prods) {
  const key = keyBySlug[p.slug];
  const { data: imgs } = await supabase.from('product_images').select('id, url, position').eq('product_id', p.id).order('position');
  const existing = imgs || [];
  const usedUrls = new Set(existing.map(i => i.url));

  if (existing.length === 0) {
    // Producto sin imágenes -> insertar 4 verificadas.
    const valid = await pickValid(key, 4);
    console.log(`${p.name}: SIN IMÁGENES -> insertar ${valid.length}/4`);
    valid.forEach(v => console.log('   +', v.slice(0, 70)));
    if (APPLY && valid.length) {
      const rows = valid.map((url, pos) => ({ product_id: p.id, url, alt_text: ALT[key], position: pos }));
      const { error: ie } = await supabase.from('product_images').insert(rows);
      if (ie) console.error('   ERROR insert:', ie.message); else changed += rows.length;
    }
    continue;
  }

  // Reparar imágenes rotas en su posición.
  for (const im of existing) {
    const ok = await verify(im.url);
    if (ok) continue;
    console.log(`${p.name}: rota (pos ${im.position}) -> reemplazar`);
    let repl = (await pickValid(key, 1, usedUrls))[0];
    if (!repl) {
      // Fallback: reusar la primera imagen válida ya existente en el producto
      // (evita depender de Wikimedia, aunque se duplique en la galería).
      repl = existing.find(e => e.id !== im.id && !e.url.includes('upload.wikimedia.org'))?.url || null;
    }
    if (!repl) { console.log('   sin reemplazo'); continue; }
    console.log('   ->', repl.slice(0, 70));
    usedUrls.add(repl);
    if (APPLY) {
      const { error: ue } = await supabase.from('product_images').update({ url: repl, alt_text: ALT[key] }).eq('id', im.id);
      if (ue) console.error('   ERROR update:', ue.message); else changed++;
    }
  }
}

console.log(`\n${APPLY ? 'Aplicado. Filas afectadas: ' + changed : 'Simulación. Usa --apply para escribir.'}`);
