import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);

async function checkUrl(url) {
  try {
    const res = await fetch(url, { method: 'GET', headers: { 'User-Agent': 'Mozilla/5.0 (AgroImageAudit)', 'Range': 'bytes=0-0' }, signal: AbortSignal.timeout(15000) });
    const ct = res.headers.get('content-type') || '';
    return (res.status === 200 || res.status === 206) && ct.startsWith('image/');
  } catch {
    return false;
  }
}

const { data: imgs, error } = await supabase.from('product_images').select('id, product_id, url, position').order('product_id').order('position');
if (error) { console.error(error); process.exit(1); }

console.log(`Total filas product_images: ${imgs.length}`);
let broken = [];
for (const im of imgs) {
  const ok = await checkUrl(im.url);
  if (!ok) {
    broken.push(im);
    if (broken.length <= 40) console.log(`✗ rota [pos ${im.position}] ${im.url.slice(0, 100)}`);
  }
}
console.log(`\nIMÁGENES ROTAS: ${broken.length}`);

// Agrupar por producto para ver cuántos productos se ven afectados
const byProd = new Map();
for (const b of broken) byProd.set(b.product_id, (byProd.get(b.product_id) || 0) + 1);
console.log(`Productos afectados: ${byProd.size}`);

// Clasificar por host
const byHost = new Map();
for (const b of broken) {
  let host = 'desconocido';
  try { host = new URL(b.url).host; } catch {}
  byHost.set(host, (byHost.get(host) || 0) + 1);
}
console.log('Por host:');
for (const [h, c] of byHost) console.log(`  ${h}: ${c}`);
