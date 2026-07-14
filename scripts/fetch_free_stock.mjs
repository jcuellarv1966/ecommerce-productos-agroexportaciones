/**
 * fetch_free_stock.mjs
 * Obtiene 4 imágenes LIBRES y PERTINENTES por producto desde sitios de imágenes
 * gratuitas (Unsplash y/o Pexels) — SIN Wikimedia — y las aloja en el bucket
 * público de Supabase Storage 'product-images' para que el catálogo las sirva
 * desde nuestro propio origen (sin rate-limit externo).
 *
 * Requisitos en .env:
 *   UNSPLASH_ACCESS_KEY=...   (https://unsplash.com/developers)
 *   PEXELS_API_KEY=...        (https://www.pexels.com/api)   [opcional]
 *
 * Uso: node scripts/fetch_free_stock.mjs            (aplica a la BD)
 *      node scripts/fetch_free_stock.mjs --dry      (solo muestra el plan)
 */
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs/promises';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const UNSPLASH_KEY = process.env.UNSPLASH_ACCESS_KEY;
const PEXELS_KEY = process.env.PEXELS_API_KEY;
const DRY = process.argv.includes('--dry');

if (!UNSPLASH_KEY && !PEXELS_KEY) {
  console.error('ERROR: define UNSPLASH_ACCESS_KEY y/o PEXELS_API_KEY en .env');
  process.exit(1);
}

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

const BUCKET = 'product-images';
const PER_PRODUCT = 4;
const UA = 'AgroAncash-ecommerce/1.0 (catalog image migration)';
const SEARCH_CACHE_FILE = path.resolve(__dirname, '._stock_search_cache.json');

// Caché de búsquedas para no superar el límite de la API (50 req/h en Unsplash).
let searchCache = {};
try { searchCache = JSON.parse(await fs.readFile(SEARCH_CACHE_FILE, 'utf8')); } catch { searchCache = {}; }
async function saveSearchCache() { await fs.writeFile(SEARCH_CACHE_FILE, JSON.stringify(searchCache, null, 1)); }

// Palabras clave ESPECÍFICAS por slug (derivadas de los 47 nombres reales),
// para máxima pertinencia. Se prueba la primera; si no basta, la segunda.
const SLUG_KEYWORDS = {
  aguaymanto: ['aguaymanto', 'physalis golden berry'],
  'aguaymanto-organico': ['aguaymanto', 'physalis'],
  'ajies-capcicum': ['ají pepper', 'chili'],
  'arandano-fresco-huarmey': ['blueberry', 'arándano'],
  'arandano-fresco-intipa': ['blueberry', 'arándano'],
  'arandano-iqf-chavin': ['blueberry', 'arándano'],
  'arandanos-biloxi': ['blueberry', 'arándano'],
  'arveja-china-fresca': ['pea', 'snow pea'],
  'arveja-dulce-fresca': ['pea', 'sugar snap pea'],
  'cacao-fino': ['cacao beans', 'cocoa'],
  'cacao-fino-aroma-maranon': ['cacao beans', 'cocoa'],
  'cafe-arabigo-maranon': ['coffee beans', 'café'],
  'cafe-organico': ['coffee beans', 'café'],
  'camote-iqf-chavin': ['sweet potato', 'camote'],
  'chia-negra-andina': ['chia seeds', 'chía'],
  'chia-organica': ['chia seeds', 'chía'],
  'chirimoya-iqf-chavin': ['cherimoya', 'chirimoya fruit'],
  'esparragos-verdes': ['asparagus', 'espárrago'],
  'esparrago-verde-huarmey': ['asparagus', 'espárrago'],
  'frambuesa-fresca': ['raspberry', 'frambuesa'],
  'frambuesa-organica': ['raspberry', 'frambuesa'],
  'frejol-fresco': ['green beans', 'frejol'],
  'fresa-iqf-chavin': ['strawberry', 'fresa'],
  'granada-iqf-chavin': ['pomegranate', 'granada'],
  'granada-wonderful': ['pomegranate', 'granada'],
  'granadilla-organica': ['granadilla', 'passion fruit'],
  'hortalizas-organicas-mixtas': ['mixed vegetables', 'lechuga'],
  'kiwicha-organica': ['amaranth grain', 'kiwicha'],
  'limon-tahiti': ['lime', 'limón tahití'],
  'maca-negra-organica': ['maca root', 'maca'],
  'mango-kent': ['mango', 'mango kent'],
  'mango-kent-iqf': ['mango', 'mango'],
  'mango-kent-iqf-chavin': ['mango', 'mango'],
  'mango-kent-ht-casma': ['mango', 'mango'],
  'maracuya': ['maracuyá', 'passion fruit'],
  'maracuya-iqf-chavin': ['maracuyá', 'passion fruit'],
  'palta-hass': ['avocado', 'palta hass'],
  'palta-hass-congelada-chavin': ['avocado', 'palta'],
  'palta-hass-fundo-paltos': ['avocado', 'palta'],
  'palta-hass-organica-andina': ['avocado', 'palta'],
  'palta-hass-organica-valle': ['avocado', 'palta'],
  'pitahaya-organica': ['dragon fruit', 'pitahaya'],
  'quinua-blanca': ['quinoa', 'quinua'],
  'quinua-roja-organica': ['quinoa', 'red quinoa'],
  'uva-iqf-chavin': ['grape', 'uva'],
  'uva-red-globe': ['red globe grape', 'uva'],
  zarzamora: ['blackberry', 'zarzamora'],
  // Productos nuevos (creados en la sesión de catálogo)
  'cafe-arabigo-especial': ['coffee beans', 'café arábigo'],
  'cacao-fino-aroma-conchucos': ['cacao beans', 'cocoa pods'],
  'arandano-mv-berries': ['blueberry', 'arándano'],
  'arandano-o-blue-berry': ['blueberry', 'arándano'],
  'mango-kent-misate': ['mango', 'mango kent'],
  'chirimoya-cumbe-conchucos': ['cherimoya', 'chirimoya fruit'],
  'palta-hass-conchucos': ['avocado', 'palta hass'],
};

function extFrom(u, ct) {
  const clean = u.split('?')[0].split('#')[0];
  const m = clean.match(/\.([a-z0-9]+)$/i);
  if (m) return m[1].toLowerCase().replace('jpeg', 'jpg');
  if (ct) {
    if (ct.includes('png')) return 'png';
    if (ct.includes('webp')) return 'webp';
    if (ct.includes('gif')) return 'gif';
  }
  return 'jpg';
}

async function fetchJSON(url, headers) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 20000);
  try {
    const res = await fetch(url, { headers, signal: ctrl.signal });
    if (!res.ok) return { error: `${res.status}` };
    return { json: await res.json() };
  } catch (e) {
    return { error: e.name };
  } finally {
    clearTimeout(t);
  }
}

async function searchUnsplash(query) {
  if (!UNSPLASH_KEY) return [];
  const key = `unsplash:${query}`;
  if (searchCache[key]) return searchCache[key];
  const url = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&per_page=30&page=1&orientation=squarish`;
  const { json, error } = await fetchJSON(url, { Authorization: `Client-ID ${UNSPLASH_KEY}`, 'Accept-Version': 'v1' });
  if (error || !json?.results) { await saveSearchCache(); return []; }
  const out = json.results
    .map((r) => ({ url: r.urls?.regular || r.urls?.raw, source: 'unsplash', id: r.id }))
    .filter((x) => x.url);
  searchCache[key] = out;
  await saveSearchCache();
  return out;
}

async function searchPexels(query) {
  if (!PEXELS_KEY) return [];
  const key = `pexels:${query}`;
  if (searchCache[key]) return searchCache[key];
  const url = `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=30&page=1`;
  const { json, error } = await fetchJSON(url, { Authorization: PEXELS_KEY });
  if (error || !json?.photos) { await saveSearchCache(); return []; }
  const out = json.photos
    .map((p) => ({ url: p.src?.large || p.src?.original, source: 'pexels', id: p.id }))
    .filter((x) => x.url);
  searchCache[key] = out;
  await saveSearchCache();
  return out;
}

async function download(url) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 30000);
  try {
    const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'image/*' }, signal: ctrl.signal, redirect: 'follow' });
    if (!res.ok) return { ok: false, why: `${res.status}` };
    const ct = res.headers.get('content-type') || '';
    const buf = new Uint8Array(await res.arrayBuffer());
    if (buf.length < 2000) return { ok: false, why: 'too small' };
    return { ok: true, buf, ct };
  } catch (e) {
    return { ok: false, why: e.name };
  } finally {
    clearTimeout(t);
  }
}

async function uploadToStorage(productId, position, buf, ct) {
  const e = extFrom('x', ct);
  const storagePath = `catalog/${productId}/${position}.${e}`;
  const up = await supabase.storage
    .from(BUCKET)
    .upload(storagePath, buf, { contentType: ct || `image/${e}`, upsert: true });
  if (up.error) return { ok: false, why: up.error.message };
  const { data: pu } = supabase.storage.from(BUCKET).getPublicUrl(storagePath);
  return { ok: true, url: pu.publicUrl };
}

function dedupe(list) {
  const seen = new Set();
  return list.filter((c) => (c.url && !seen.has(c.url) ? (seen.add(c.url), true) : false));
}

async function main() {
  const { data: products, error } = await supabase
    .from('products')
    .select('id, slug, category, name')
    .eq('is_active', true)
    .order('name');
  if (error) { console.error(error.message); process.exit(1); }

  // Filtro opcional --only=slug1,slug2 para actuar solo sobre algunos productos
  const onlyArg = process.argv.find((a) => a.startsWith('--only='));
  const onlySet = onlyArg ? new Set(onlyArg.split('=')[1].split(',')) : null;
  const targetProducts = onlySet ? products.filter((p) => onlySet.has(p.slug)) : products;
  console.log(`Productos activos: ${products.length}${onlySet ? ` | objetivo (--only): ${targetProducts.length}` : ''}`);

  const { data: rows } = await supabase.from('product_images').select('id, product_id, position').order('product_id').order('position');
  const rowsByProduct = new Map();
  for (const r of rows) {
    if (!rowsByProduct.has(r.product_id)) rowsByProduct.set(r.product_id, []);
    rowsByProduct.get(r.product_id).push(r);
  }

  const globalUsed = new Set();
  let totalOk = 0, totalFail = 0, totalShort = 0;

  for (const p of targetProducts) {
    // Limpiar imágenes previas en 'products/<slug>-*' (evita huérfanos)
    if (!DRY) {
      const { data: oldFiles } = await supabase.storage.from(BUCKET).list('products', { search: p.slug });
      const toRemove = (oldFiles || []).map((f) => `products/${f.name}`).filter((n) => n.includes(p.slug));
      if (toRemove.length) await supabase.storage.from(BUCKET).remove(toRemove);
    }

    const kws = SLUG_KEYWORDS[p.slug] || [p.category, p.name];
    let chosen = [];
    for (const kw of kws) {
      if (chosen.length >= PER_PRODUCT) break;
      let candidates = dedupe([...(await searchUnsplash(kw)), ...(await searchPexels(kw))]);
      candidates = candidates.filter((c) => !globalUsed.has(c.url));
      for (const c of candidates) {
        if (chosen.length >= PER_PRODUCT) break;
        chosen.push(c);
        globalUsed.add(c.url);
      }
    }

    const myRows = rowsByProduct.get(p.id) || [];
    if (chosen.length < PER_PRODUCT) {
      totalShort++;
      console.log(`  ⚠ ${p.slug}: solo ${chosen.length}/${PER_PRODUCT} candidatos`);
    }

    if (DRY) {
      console.log(`${p.slug}: ${chosen.length} imgs [${chosen.map((c) => c.source).join(', ')}]`);
      totalOk += chosen.length;
      continue;
    }

    for (let i = 0; i < chosen.length; i++) {
      const c = chosen[i];
      const row = myRows[i];
      if (!row) { totalFail++; console.log(`  ✗ ${p.slug}: falta fila product_images pos ${i}`); continue; }
      const d = await download(c.url);
      if (!d.ok) { totalFail++; console.log(`  ✗ ${p.slug} pos ${i} descarga: ${d.why}`); continue; }
      const up = await uploadToStorage(p.id, i, d.buf, d.ct);
      if (!up.ok) { totalFail++; console.log(`  ✗ ${p.slug} pos ${i} upload: ${up.why}`); continue; }
      const { error: ue } = await supabase
        .from('product_images')
        .update({ url: up.url, alt_text: `${p.name} - imagen ${i + 1} (${c.source})` })
        .eq('id', row.id);
      if (ue) { totalFail++; console.log(`  ✗ ${p.slug} pos ${i} update: ${ue.message}`); }
      else { totalOk++; }
    }
  }

  console.log(`\nResumen: imágenes aplicadas=${totalOk}, fallos=${totalFail}, productos cortos=${totalShort}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
