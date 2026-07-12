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
const TIMEOUT_MS = 15000;

async function checkUrl(url) {
  if (!url || !/^https?:\/\//.test(url)) return { ok: false, reason: 'vacía/nula' };
  try {
    const res = await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(TIMEOUT_MS) });
    const ct = res.headers.get('content-type') || '';
    if (!res.ok) return { ok: false, reason: `HTTP ${res.status}` };
    if (!ct.startsWith('image/')) return { ok: false, reason: `no-imagen (${ct})` };
    return { ok: true };
  } catch (e) {
    return { ok: false, reason: `ERROR ${e.message}` };
  }
}

console.log('\n=== AUDITORÍA DE NOTICIAS (tabla news) ===');

const { data: news, error } = await supabase
  .from('news')
  .select('id, slug, title, category, image, fallback')
  .order('date', { ascending: false });

if (error) { console.error('Error:', error.message); process.exit(1); }

console.log(`Noticias totales: ${news.length}\n`);

let missing = 0, broken = 0, ok = 0;

for (const n of news) {
  const r = await checkUrl(n.image);
  if (r.ok) {
    ok++;
    console.log(`  ✓ ${n.slug.padEnd(42)} ${n.category?.padEnd(12) || ''} ${n.image.slice(0, 52)}…`);
  } else if (!n.image || n.image.trim() === '') {
    missing++;
    console.log(`  ⚠ SIN IMAGEN  ${n.slug}  (${n.category})  "${n.title.slice(0, 50)}"`);
  } else {
    broken++;
    console.log(`  ✗ ROTA       ${n.slug}  -> ${r.reason}`);
    console.log(`       url: ${n.image}`);
    const fb = await checkUrl(n.fallback);
    console.log(`       fallback: ${n.fallback || '(nulo)'} ${fb.ok ? '✓' : `(${fb.reason})`}`);
  }
}

console.log(`\n--- RESUMEN ---`);
console.log(`Noticias SIN imagen:     ${missing}`);
console.log(`Imágenes verificadas OK: ${ok}`);
console.log(`Imágenes ROTAS:          ${broken}`);
console.log(`Imágenes totales:         ${news.length}`);
console.log('\n=== FIN AUDITORÍA ===\n');
