import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);
const APPLY = process.argv.includes('--apply');
const BUCKET = 'product-images';

// Fuentes libres y verificables (Wikimedia Commons CC / Unsplash). Se descargan
// en el servidor y se suben al bucket de Supabase (host permitido por la CSP).
const UNS = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=80`;
const WIK = (u) => `https://upload.wikimedia.org/wikipedia/commons/${u}`;

const TARGETS = {
  // chirimoya: 4 fotos reales de la fruta/planta (Wikimedia Commons, libres)
  'chirimoya-cumbe-conchucos': [
    WIK('3/3d/Annona_cherimola_fruit%2C_Pedra_Bela%2C_Brazil.jpg'),
    WIK('thumb/4/46/Starr_071024-0255_Annona_cherimola.jpg/1280px-Starr_071024-0255_Annona_cherimola.jpg'),
    WIK('thumb/1/13/Annona_cherimola%2C_tree.jpg/1280px-Annona_cherimola%2C_tree.jpg'),
    WIK('thumb/d/d1/Cherimoya_tree_hg.jpg/1280px-Cherimoya_tree_hg.jpg'),
  ],
  // arandano-mv-berries: mezcla Unsplash + Wikimedia (distinto al otro arandano)
  'arandano-mv-berries': [
    UNS('photo-1498557850523-fd3d118b962e'),
    UNS('photo-1502741338009-cac2772e18bc'),
    WIK('thumb/0/0b/Blueberries-In-Pack.jpg/1280px-Blueberries-In-Pack.jpg'),
    WIK('1/14/Blueberry_blueberries.jpg'),
  ],
};
const ALT = {
  'chirimoya-cumbe-conchucos': 'Chirimoya de exportación',
  'arandano-mv-berries': 'Arándanos (blueberries) de exportación',
};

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

let changed = 0;
for (const [slug, urls] of Object.entries(TARGETS)) {
  const { data: p } = await supabase.from('products').select('id').eq('slug', slug).limit(1);
  const pid = p[0].id;
  console.log(`\n${slug}:`);
  const rows = [];
  for (let pos = 0; pos < urls.length; pos++) {
    const url = urls[pos];
    try {
      const { data, ext } = await download(url);
      const file = `products/${slug}-${pos}.${ext}`;
      console.log(`  [${pos}] descargado OK (${data.length}B) -> ${file}`);
      if (APPLY) {
        const { error: up } = await supabase.storage.from(BUCKET).upload(file, data, { contentType: `image/${ext}`, upsert: true });
        if (up) { console.error('    ERROR upload', up.message); continue; }
        const { data: pub } = supabase.storage.from(BUCKET).getPublicUrl(file);
        rows.push({ product_id: pid, url: pub.publicUrl, alt_text: ALT[slug], position: pos });
      }
    } catch (e) {
      console.error(`  [${pos}] FALLO descarga ${url.slice(0, 60)}: ${e.message}`);
    }
  }
  if (APPLY && rows.length === 4) {
    const { error: de } = await supabase.from('product_images').delete().eq('product_id', pid);
    if (de) { console.error('  ERROR delete', de.message); continue; }
    const { error: ie } = await supabase.from('product_images').insert(rows);
    if (ie) console.error('  ERROR insert', ie.message); else changed += rows.length;
  } else if (APPLY) {
    console.error('  ⚠ no se insertaron 4 imagenes; no se modificó la BD');
  }
}
console.log(`\n${APPLY ? 'Aplicado. Filas afectadas: ' + changed : 'Simulación. Usa --apply para escribir.'}`);
