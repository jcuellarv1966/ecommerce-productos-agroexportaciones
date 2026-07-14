import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { fileURLToPath } from 'url';
import path from 'path';
import { readFile } from 'fs/promises';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY || process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey || supabaseUrl.startsWith('/')) {
  console.error('Falta SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en .env (debe ser una URL completa, no /supabase).');
  process.exit(1);
}

const APPLY = process.argv.includes('--apply');
const FORCE = process.argv.includes('--force');
const PER_PRODUCT = 4;
const supabase = createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false } });
const TIMEOUT_MS = 15000;

// ---------------------------------------------------------------------------
// Pool de imágenes libres y verificadas por CATEGORÍA (scripts/find_free_images.mjs:
// Unsplash/Pexels + Wikimedia Commons). Cada categoría tiene suficientes imágenes
// ÚNICAS para dar 4 DISTINTAS a cada producto de esa categoría sin repeticiones:
// se asignan porciones distintas mediante un cursor por categoría.
// ---------------------------------------------------------------------------
let poolByCat = new Map();
try {
  const raw = await readFile(path.resolve(__dirname, 'product_images_pool.json'), 'utf8');
  for (const [cat, imgs] of Object.entries(JSON.parse(raw))) {
    poolByCat.set(cat, imgs.map((im) => ({ url: im.url, alt: im.alt || '' })));
  }
  console.log(`ℹ️  Pool libre por categoría cargado: ${poolByCat.size} categoría(s).`);
} catch (e) {
  console.log('ℹ️  No se pudo cargar product_images_pool.json (se usará IMAGE_LIBRARY).');
}
// Cursor de asignación por categoría (garantiza imágenes distintas por producto).
const cursorByCat = new Map();
// Conjunto global de URLs ya asignadas a algún producto (evita repeticiones
// entre productos de distintas categorías que comparten semillas).
const globalUsed = new Set();
// Devuelve 4 imágenes distintas del pool de la categoría (y no usadas en otro
// producto), avanzando el cursor de la categoría.
function nextSlice(key) {
  const pool = (key && poolByCat.get(key)) || [];
  if (!pool.length) return null;
  const start = cursorByCat.get(key) || 0;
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
  cursorByCat.set(key, idx);
  return slice;
}

// ---------------------------------------------------------------------------
// Generadores de URL (todas verificadas como imagen válida en pexels/unsplash,
// hosts permitidos por la CSP del cliente: images.unsplash.com / images.pexels.com).
// ---------------------------------------------------------------------------
const pex = (id) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg`;
const uns = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=80`;

// ---------------------------------------------------------------------------
// Biblioteca de imágenes pertinentes por fruto/categoría.
// Cubre los 47 productos del catálogo (mapeo por palabras clave en nombre/variedad/categoría).
// ---------------------------------------------------------------------------
const IMAGE_LIBRARY = {
  aguaymanto: {
    keywords: ['aguaymanto', 'physalis', 'cape gooseberry', 'golden berry', 'uchuva', 'gulupa'],
    alt: 'Aguaymanto (Physalis peruviana) orgánico de exportación',
    urls: [pex(5103296), pex(5945913)],
  },
  aji: {
    keywords: ['ají', 'aji', 'capsicum', 'pimentón', 'paprika', 'jalapeño', 'piquillo', 'páprika'],
    alt: 'Ajíes / pimientos capsicum de exportación',
    urls: [pex(31025313), pex(9938169), pex(28513543)],
  },
  arandano: {
    keywords: ['arándano', 'arandanos', 'blueberry', 'biloxi', 'ventura', 'emerald'],
    alt: 'Arándanos (blueberries) frescos de exportación',
    urls: [uns('photo-1498557850523-fd3d118b962e'), uns('photo-1502741338009-cac2772e18bc')],
  },
  arveja: {
    keywords: ['arveja', 'pea', 'snow pea', 'sugar snap', 'guisante'],
    alt: 'Arvejas frescas de exportación',
    urls: [pex(32188885), pex(12044883), pex(768090)],
  },
  cacao: {
    keywords: ['cacao', 'cocoa', 'criollo', 'trinitario'],
    alt: 'Cacao fino de aroma de exportación',
    urls: [uns('photo-1606312619070-d48b4c652a52'), uns('photo-1481391319762-47dff72954d9')],
  },
  cafe: {
    keywords: ['café', 'cafe', 'arabigo', 'arabica', 'marañón', 'maranon', 'típica', 'tipica', 'bourbon', 'caturra'],
    alt: 'Café arábigo especial de exportación',
    urls: [uns('photo-1497515114629-f71d768fd07c'), uns('photo-1497935586351-b67a49e012bf')],
  },
  camote: {
    keywords: ['camote', 'sweet potato', 'batata'],
    alt: 'Camote (batata) de exportación',
    urls: [pex(32146989), pex(13059602), pex(2889344)],
  },
  chia: {
    keywords: ['chía', 'chia', 'salvia hispanica'],
    alt: 'Chía andina orgánica de exportación',
    urls: [pex(4753635)],
  },
  chirimoya: {
    keywords: ['chirimoya', 'cherimoya', 'custard apple', 'anona'],
    alt: 'Chirimoya de exportación',
    urls: [uns('photo-1564849827938-7bbc8260293e')],
  },
  esparrago: {
    keywords: ['espárrago', 'esparragos', 'asparagus', 'uc-157'],
    alt: 'Espárragos verdes de exportación',
    urls: [uns('photo-1515471209610-dae1c92d8777'), uns('photo-1597362925123-77861d3fbac7')],
  },
  frambuesa: {
    keywords: ['frambuesa', 'raspberry', 'heritage', 'tulameen'],
    alt: 'Frambuesas frescas de exportación',
    urls: [pex(33052661), pex(13898841), pex(1685581)],
  },
  frejol: {
    keywords: ['frejol', 'frijol', 'bean', 'french bean', 'judía', 'bouncy'],
    alt: 'Frejol fresco de exportación',
    urls: [pex(33559597), pex(11763578), pex(37270950)],
  },
  fresa: {
    keywords: ['fresa', 'strawberry', 'camarosa', 'san andreas'],
    alt: 'Fresas de exportación',
    urls: [pex(37266850), pex(37354949), pex(36721549)],
  },
  granada: {
    keywords: ['granada', 'pomegranate', 'wonderful'],
    alt: 'Granada de exportación',
    urls: [pex(7033816), pex(10112873), pex(14823278)],
  },
  granadilla: {
    keywords: ['granadilla', 'grenadilla', 'passiflora ligularis'],
    alt: 'Granadilla (Passiflora ligularis) orgánica de exportación',
    urls: [pex(3963370), pex(5945951)],
  },
  hortalizas_mixtas: {
    keywords: ['hortalizas', 'lechuga', 'rúcula', 'rucula', 'albahaca', 'menta', 'mixtas', 'vegetales'],
    alt: 'Hortalizas orgánicas mixtas de exportación',
    urls: [pex(32188885), pex(31025313), uns('photo-1515471209610-dae1c92d8777')],
  },
  kiwicha: {
    keywords: ['kiwicha', 'amaranth', 'amaranthus caudatus', 'grano andino'],
    alt: 'Kiwicha andina de exportación',
    urls: [uns('photo-1623428187969-5da2dcea5ebf'), uns('photo-1599058917212-d750089bc07e')],
  },
  limon: {
    keywords: ['limón', 'limon', 'tahití', 'tahiti', 'citrus latifolia', 'lime'],
    alt: 'Limón Tahití de exportación',
    urls: [pex(35804764), pex(33885332), pex(186841)],
  },
  maca: {
    keywords: ['maca', 'lepidium meyenii', 'meyenii'],
    alt: 'Maca negra andina orgánica de exportación',
    urls: [pex(32146989), pex(13059602), pex(2889344)],
  },
  mango: {
    keywords: ['mango', 'kent', 'edward'],
    alt: 'Mango Kent de exportación',
    urls: [uns('photo-1553279768-865429fa0078'), uns('photo-1591073113125-e46713c829ed'), uns('photo-1601493700631-2b16ec4b4716')],
  },
  maracuya: {
    keywords: ['maracuyá', 'maracuya', 'passion fruit', 'gigante amarillo'],
    alt: 'Maracuyá de exportación',
    urls: [pex(3963370), pex(5945951)],
  },
  palta: {
    keywords: ['palta', 'hass', 'avocado'],
    alt: 'Palta Hass de exportación',
    urls: [uns('photo-1601039641847-7857b994d704'), uns('photo-1519162808019-7de1683fa2ad'), uns('photo-1611080626919-7cf5a9dbab5')],
  },
  pitahaya: {
    keywords: ['pitahaya', 'pitaya', 'dragon fruit'],
    alt: 'Pitahaya (fruta del dragón) orgánica de exportación',
    urls: [uns('photo-1613753749015-2a0c0a911429'), uns('photo-1552611787-23d093458b2e'), uns('photo-1676630034199-ae499d5c4c1c')],
  },
  quinua: {
    keywords: ['quinua', 'quinoa', 'inia', 'pasankalla'],
    alt: 'Quinua andina de exportación',
    urls: [uns('photo-1623428187969-5da2dcea5ebf'), uns('photo-1599058917212-d750089bc07e')],
  },
  uva: {
    keywords: ['uva', 'grape', 'red globe', 'crimson'],
    alt: 'Uva de exportación',
    urls: [pex(29081101), pex(8473137), pex(7890085)],
  },
  zarzamora: {
    keywords: ['zarzamora', 'blackberry', 'brazos', 'navaho'],
    alt: 'Zarzamora de exportación',
    urls: [pex(37257841), pex(33212289), pex(30285136)],
  },
};

function matchLibrary(product) {
  // Solo nombre+variedad para evitar colisiones por categorías compartidas
  // (p.ej. "Cafés y cacao" contenía "cacao" y mal mapeaba los cafés).
  const hay = `${product.name} ${product.variety || ''}`.toLowerCase();
  for (const [key, lib] of Object.entries(IMAGE_LIBRARY)) {
    if (lib.keywords.some((k) => hay.includes(k))) return { key, lib };
  }
  return null;
}

async function checkUrl(url) {
  try {
    const res = await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(TIMEOUT_MS) });
    const ct = res.headers.get('content-type') || '';
    return res.ok && ct.startsWith('image/');
  } catch {
    return false;
  }
}

// Devuelve la siguiente URL válida del pool (verificada en tiempo de ejecución).
async function pickValidUrl(lib, used) {
  for (const u of lib.urls) {
    if (used.has(u)) continue;
    if (await checkUrl(u)) {
      used.add(u);
      return { url: u, alt: lib.alt };
    }
  }
  return null;
}

const mode = FORCE ? 'REPOBLACIÓN DESDE CERO (--force)' : (APPLY ? 'CORRECCIÓN' : 'SIMULACIÓN (dry-run)');
console.log(`\n=== ${mode} DE IMÁGENES ===`);
if (!APPLY && !FORCE) console.log(`Modo: solo lectura (usar --apply para corregir, --force para repoblar todo).\n`);

const { data: products, error: pErr } = await supabase
  .from('products')
  .select('id, name, slug, category, variety')
  .order('name');
if (pErr) { console.error(pErr.message); process.exit(1); }

const { data: images, error: iErr } = await supabase
  .from('product_images')
  .select('id, url, alt_text, position, product_id')
  .order('product_id')
  .order('position');
if (iErr) { console.error(iErr.message); process.exit(1); }

const imagesByProduct = new Map();
for (const img of images) {
  if (!imagesByProduct.has(img.product_id)) imagesByProduct.set(img.product_id, []);
  imagesByProduct.get(img.product_id).push(img);
}

let fixed = 0, inserted = 0, replaced = 0, skipped = 0, unmatched = 0;

for (const p of products) {
  const match = matchLibrary(p);
  const key = match ? match.key : null;
  const lib = match ? match.lib : null;
  if (process.argv.includes('--debug')) console.log(`  • ${p.name}  ->  [${key || '?'}] poolSlice=${slice ? slice.length : 0}`);
  const imgs = imagesByProduct.get(p.id) || [];
  const used = new Set();

  const buildFromLibrary = async () => {
    const arr = [];
    for (let pos = 0; pos < PER_PRODUCT; pos++) {
      const pick = await pickValidUrl(lib, used);
      if (!pick) break;
      arr.push({ product_id: p.id, url: pick.url, alt_text: pick.alt, position: pos });
    }
    return arr;
  };
  // 4 imágenes DISTINTAS del pool de la categoría (porciones distintas por producto).
  const slice = nextSlice(key);
  const buildFromSlice = () => (slice ? slice.map((im, pos) => ({ product_id: p.id, url: im.url, alt_text: im.alt, position: pos })) : []);

  if (FORCE) {
    // Repoblar: borrar existentes e insertar el set verificado (pool o librería).
    const toInsert = slice ? buildFromSlice() : (lib ? await buildFromLibrary() : []);
    if (!toInsert.length) { console.log(`  ⚠ ${p.name}: no hay URL válida`); skipped++; continue; }
    console.log(`  ⟳ ${p.name}: repoblar con ${toInsert.length} imagen(es) distintas`);
    if (APPLY) {
      const { error: dErr } = await supabase.from('product_images').delete().eq('product_id', p.id);
      if (dErr) { console.error(`    ERROR delete ${p.name}: ${dErr.message}`); skipped++; continue; }
      const { error: iErr2 } = await supabase.from('product_images').insert(toInsert);
      if (iErr2) { console.error(`    ERROR insert ${p.name}: ${iErr2.message}`); skipped++; continue; }
    }
    replaced += toInsert.length;
    continue;
  }

  if (!imgs.length) {
    // Producto sin imágenes -> insertar set pertinente (pool o librería).
    const toInsert = slice ? buildFromSlice() : (lib ? await buildFromLibrary() : []);
    if (!toInsert.length) { console.log(`  ⚠ ${p.name}: no hay URL válida`); skipped++; continue; }
    console.log(`  + ${p.name}: insertar ${toInsert.length} imagen(es) distintas`);
    if (APPLY) {
      const { error } = await supabase.from('product_images').insert(toInsert);
      if (error) { console.error(`    ERROR insert ${p.name}: ${error.message}`); skipped++; continue; }
    }
    inserted += toInsert.length;
    continue;
  }

  // Producto con imágenes -> reparar las rotas en su sitio (usando el pool si existe).
  for (const img of imgs) {
    const ok = await checkUrl(img.url);
    if (ok) continue;
    console.log(`  ~ ${p.name}: imagen rota (pos ${img.position}, ${img.url.slice(0, 50)}…)`);
    const replacement = (slice && slice[img.position]) ? { url: slice[img.position].url, alt: slice[img.position].alt } : await pickValidUrl(lib, used);
    if (!replacement) { console.log(`      sin reemplazo disponible`); skipped++; continue; }
    console.log(`      -> reemplazar con ${replacement.url.slice(0, 50)}…`);
    if (APPLY) {
      const { error } = await supabase
        .from('product_images')
        .update({ url: replacement.url, alt_text: replacement.alt })
        .eq('id', img.id);
      if (error) { console.error(`    ERROR update: ${error.message}`); skipped++; continue; }
    }
    fixed++;
  }
}

console.log(`\n--- RESUMEN ---`);
if (FORCE) {
  console.log(`Imágenes repobladas:  ${replaced}`);
} else {
  console.log(`Imágenes reparadas:   ${fixed}`);
  console.log(`Imágenes insertadas:  ${inserted}`);
}
console.log(`Sin acción / omitidas: ${skipped}`);
console.log(`Productos sin match:   ${unmatched}`);
if (APPLY) console.log('\n✅ Cambios aplicados a la base de datos.');
else console.log('\nℹ️  Ejecuta con --apply (o --force --apply) para escribir los cambios en la BD.');
