import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);
const APPLY = process.argv.includes('--apply');
const BUCKET = 'product-images';
const STORAGE_HOST = new URL(process.env.SUPABASE_URL).host;

const extOf = (ct) => ({ 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' }[ct] || 'jpg');

async function download(url) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (AgroImageMigration)' } });
    if (res.status === 429) { await new Promise(r => setTimeout(r, 1500 * (attempt + 1))); continue; }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const ct = res.headers.get('content-type') || '';
    if (!ct.startsWith('image/')) throw new Error('no es imagen: ' + ct);
    return { data: Buffer.from(await res.arrayBuffer()), ext: extOf(ct) };
  }
  throw new Error('HTTP 429 (reintentos agotados)');
}

const { data: prods } = await supabase.from('products').select('id, slug');
const slugById = new Map(prods.map(p => [p.id, p.slug]));
const { data: imgs } = await supabase.from('product_images').select('id, product_id, position, url, alt_text');
const externas = imgs.filter(i => { try { return new URL(i.url).host !== STORAGE_HOST; } catch { return true; } });

console.log(`Imágenes externas a migrar: ${externas.length}`);
let ok = 0, fail = 0;

for (const im of externas) {
  const slug = slugById.get(im.product_id);
  try {
    const { data, ext } = await download(im.url);
    const file = `products/${slug}-${im.position}.${ext}`;
    console.log(`[${im.position}] ${slug}: ${data.length}B -> ${file}`);
    if (APPLY) {
      const { error: up } = await supabase.storage.from(BUCKET).upload(file, data, { contentType: `image/${ext}`, upsert: true });
      if (up) { console.error('   ERROR upload', up.message); fail++; continue; }
      const { data: pub } = supabase.storage.from(BUCKET).getPublicUrl(file);
      const { error: ue } = await supabase.from('product_images').update({ url: pub.publicUrl }).eq('id', im.id);
      if (ue) { console.error('   ERROR update', ue.message); fail++; continue; }
    }
    ok++;
  } catch (e) {
    console.error(`[${im.position}] ${slug}: FALLO ${im.url.slice(0, 60)}: ${e.message}`);
    fail++;
  }
  await new Promise(r => setTimeout(r, 300)); // evitar rate-limit
}
console.log(`\n${APPLY ? 'Aplicado.' : 'Simulación.'} OK=${ok} Fallos=${fail}`);
