/**
 * migrate_images_storage.mjs
 * Descarga las imágenes de product_images (origen externo: Wikimedia / Unsplash / Pexels)
 * y las aloja en el bucket público de Supabase Storage 'product-images', para que el
 * catálogo las sirva desde nuestro propio origen y deje de depender del rate-limit por IP
 * de upload.wikimedia.org (error 429 que rompía la visualización en el navegador).
 *
 * Idempotente: usa un caché url -> storageUrl y no re-descarga lo ya migrado.
 */
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs/promises';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

const BUCKET = 'product-images';
const CACHE_FILE = path.resolve(__dirname, '._img_migration_cache.json');
const UA = 'AgroAncash-ecommerce/1.0 (catalog image migration; contact: agroancash@educadigital.cloud)';

function extFrom(u, ct) {
  const clean = (u.split('?')[0].split('#')[0]);
  const m = clean.match(/\.([a-z0-9]+)$/i);
  if (m) return m[1].toLowerCase().replace('jpeg', 'jpg');
  if (ct) {
    if (ct.includes('png')) return 'png';
    if (ct.includes('webp')) return 'webp';
    if (ct.includes('gif')) return 'gif';
    if (ct.includes('svg')) return 'svg';
  }
  return 'jpg';
}

async function loadCache() {
  try { return JSON.parse(await fs.readFile(CACHE_FILE, 'utf8')); } catch { return {}; }
}
async function saveCache(c) { await fs.writeFile(CACHE_FILE, JSON.stringify(c, null, 1)); }

async function downloadWithRetry(u, maxTries = 6) {
  let delay = 1500;
  for (let attempt = 0; attempt < maxTries; attempt++) {
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 25000);
      const res = await fetch(u, {
        headers: { 'User-Agent': UA, 'Accept': 'image/*,*/*' },
        signal: ctrl.signal,
        redirect: 'follow',
      });
      clearTimeout(t);
      if (res.status === 429) {
        const retryAfter = Number(res.headers.get('retry-after')) || 0;
        const wait = (retryAfter > 0 ? retryAfter * 1000 : delay);
        console.log(`  ↻ 429 en ${u.slice(0, 55)}… esperando ${Math.round(wait)}ms (intento ${attempt + 1})`);
        await new Promise(r => setTimeout(r, wait));
        delay = Math.min(delay * 2, 20000);
        continue;
      }
      if (!res.ok) return { ok: false, why: `${res.status} ${res.headers.get('content-type') || ''}` };
      const buf = new Uint8Array(await res.arrayBuffer());
      const ct = res.headers.get('content-type') || '';
      if (!ct.startsWith('image/') && buf.length < 500) return { ok: false, why: `no-image ${ct}` };
      return { ok: true, buf, ct };
    } catch (e) {
      console.log(`  ↻ error red ${u.slice(0, 55)} (${e.name}) esperando ${delay}ms`);
      await new Promise(r => setTimeout(r, delay));
      delay = Math.min(delay * 2, 20000);
    }
  }
  return { ok: false, why: 'max reintentos' };
}

async function migrate() {
  // 1) Leer filas actuales
  const { data: rows, error } = await supabase
    .from('product_images')
    .select('id, product_id, url, position, alt_text')
    .order('product_id')
    .order('position');
  if (error) { console.error('Error leyendo product_images:', error.message); process.exit(1); }

  const cache = await loadCache();

  // url única -> primera fila (cada url es única globalmente tras la deduplicación)
  const byUrl = new Map();
  for (const r of rows) {
    if (!byUrl.has(r.url)) byUrl.set(r.url, r);
  }

  console.log(`Filas: ${rows.length} | URLs únicas: ${byUrl.size} | ya en caché: ${Object.keys(cache).length}`);

  const queue = [...byUrl.entries()];
  let done = 0, failed = 0;
  const CONC = 3;

  async function worker() {
    while (queue.length) {
      const [url, sample] = queue.shift();
      if (cache[url]) { done++; continue; }
      const d = await downloadWithRetry(url);
      if (!d.ok) {
        console.log(`  ✗ FALLO ${url.slice(0, 60)} :: ${d.why}`);
        failed++;
        continue;
      }
      const e = extFrom(url, d.ct);
      const storagePath = `catalog/${sample.product_id}/${sample.position}.${e}`;
      const up = await supabase.storage
        .from(BUCKET)
        .upload(storagePath, d.buf, { contentType: d.ct || `image/${e}`, upsert: true });
      if (up.error) {
        console.log(`  ✗ UPLOAD ${storagePath} :: ${up.error.message}`);
        failed++;
        continue;
      }
      const { data: pu } = supabase.storage.from(BUCKET).getPublicUrl(storagePath);
      cache[url] = pu.publicUrl;
      done++;
      if (done % 10 === 0) console.log(`  …migradas ${done}/${byUrl.size}`);
    }
  }

  const workers = Array.from({ length: CONC }, () => worker());
  await Promise.all(workers);
  await saveCache(cache);

  console.log(`\nMigración de descarga: ${done} OK, ${failed} fallidas.`);

  // 2) Actualizar las URLs en la BD
  let updated = 0, updFail = 0;
  for (const r of rows) {
    const newUrl = cache[r.url];
    if (!newUrl) { updFail++; continue; }
    if (newUrl === r.url) continue;
    const { error: ue } = await supabase.from('product_images').update({ url: newUrl }).eq('id', r.id);
    if (ue) { updFail++; console.log(`  ✗ update fila ${r.id}: ${ue.message}`); }
    else updated++;
  }
  console.log(`Filas actualizadas en BD: ${updated} | sin cambio/fallo: ${updFail}`);

  // 3) Verificación: las nuevas URLs deben ser del bucket
  const fromStorage = rows.filter(r => cache[r.url] && cache[r.url].includes('/storage/v1/object/public/product-images/')).length;
  console.log(`URLs apuntando a Storage: ${fromStorage}/${rows.length}`);
}

migrate().catch(e => { console.error(e); process.exit(1); });
