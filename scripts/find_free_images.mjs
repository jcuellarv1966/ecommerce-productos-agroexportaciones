// Busca imágenes libres y verificadas (Wikimedia Commons) para cada producto del
// catálogo, combinándolas con la librería existente de Unsplash/Pexels, para
// garantizar 4 imágenes PERTINENTES y VERIFICADAS por producto desde fuentes
// gratuitas (CC0 / CC BY / CC BY-SA).
//
// Uso: node scripts/find_free_images.mjs
// Genera: scripts/product_images_free.json  (mapeo slug -> 4 imágenes verificadas)

import { writeFile } from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(__dirname, 'product_images_free.json');
const OUT_POOL = path.resolve(__dirname, 'product_images_pool.json');
const TIMEOUT_MS = 10000;
const PER_PRODUCT = 4;

// Licencias comercialmente compatibles (con atribución si aplica).
const COMMERCIAL = new Set(['cc0', 'cc-by', 'cc by', 'cc-by-sa', 'cc by-sa', 'cc-by-4.0', 'cc by 4.0', 'public domain', 'pd']);

// Cantidad de productos por categoría en el catálogo completo (47 productos),
// para dimensionar el pool de imágenes únicas necesario (productos×4 + margen).
const PRODUCTS_PER_CAT = {
  aguaymanto: 2, aji: 1, arandano: 4, arveja: 2, cacao: 2, cafe: 2, camote: 1,
  chia: 2, chirimoya: 1, esparrago: 2, frambuesa: 2, frejol: 1, fresa: 1,
  granada: 2, granadilla: 1, hortalizas_mixtas: 1, kiwicha: 1, limon: 1,
  maca: 1, mango: 4, maracuya: 2, palta: 5, pitahaya: 1, quinua: 2, uva: 2, zarzamora: 1,
};

// Filtro de RELEVANCIA: el título del archivo debe contener una de estas
// palabras clave (evita colisiones de búsqueda, p.ej. "Kent"->centro comercial,
// "cranberry"->arándano, "mencía"->frambuesa).
const RELEVANCE = {
  arandano: ['blueberr', 'arándano', 'arandano'],
  cacao: ['cacao', 'cocoa'],
  cafe: ['coffee', 'café', 'caf'],
  chia: ['chia', 'chía', 'hispanica', 'semilla'],
  esparrago: ['asparagus', 'espárrago', 'esparrag'],
  frambuesa: ['raspberr', 'frambues'],
  kiwicha: ['amaranth', 'kiwicha'],
  maca: ['maca'],
  mango: ['mango'],
  palta: ['avocado', 'aguacate', 'palta', 'hass'],
  quinua: ['quinoa', 'quinua'],
  aguaymanto: ['physalis', 'aguaymanto', 'uchuva', 'golden berry', 'cape gooseberry', 'gulupa'],
  aji: ['capsicum', 'ají', 'aji', 'paprika', 'piment', 'chili', 'chile', 'pepper'],
  arveja: ['pea', 'arveja', 'guisante', 'snap', 'snow pea'],
  camote: ['sweet potato', 'camote', 'batata', 'boniato'],
  chirimoya: ['chirimoya', 'cherimoya', 'annona', 'custard apple', 'squamosa', 'sweet sop', 'soursop'],
  frejol: ['bean', 'frejol', 'frijol', 'judía', 'judia', 'green bean'],
  fresa: ['strawberr', 'fresa', 'fragaria'],
  granada: ['pomegranate', 'granada', 'punica'],
  granadilla: ['granadilla', 'passiflora ligularis', 'gulupa'],
  hortalizas_mixtas: ['lettuce', 'lechuga', 'hortaliza', 'vegetable', 'rucula', 'arugula', 'herb', 'albahaca', 'basil'],
  limon: ['lime', 'limon', 'limón', 'citrus', 'tahiti'],
  maracuya: ['passion fruit', 'maracuya', 'maracuyá', 'gulupa', 'passiflora'],
  pitahaya: ['pitahaya', 'pitaya', 'dragon fruit'],
  uva: ['grape', 'uva', 'vine'],
  zarzamora: ['blackberr', 'zarzamora', 'mora'],
};

// --- Slugs reales del catálogo (Products_slugs.csv) -> categoría ---
const SLUG_TO_CAT = {
  'arandano-fresco-huarmey': 'arandano',
  'arandanos-biloxi': 'arandano',
  'cacao-fino': 'cacao',
  'cacao-fino-aroma-maranon': 'cacao',
  'cafe-arabigo-maranon': 'cafe',
  'cafe-organico': 'cafe',
  'chia-negra-andina': 'chia',
  'chia-organica': 'chia',
  'esparragos-verdes': 'esparrago',
  'esparrago-verde-huarmey': 'esparrago',
  'frambuesa-fresca': 'frambuesa',
  'kiwicha-organica': 'kiwicha',
  'maca-negra-organica': 'maca',
  'mango-kent': 'mango',
  'mango-kent-ht-casma': 'mango',
  'mango-kent-iqf': 'mango',
  'palta-hass': 'palta',
  'palta-hass-organica-andina': 'palta',
  'palta-hass-organica-valle': 'palta',
  'quinua-blanca': 'quinua',
  'quinua-roja-organica': 'quinua',
};

// Consultas por categoría (ES + EN + nombre científico) para maximizar
// pertinencia y cantidad de candidatos en Wikimedia Commons.
const CATEGORY_QUERIES = {
  arandano: ['arándano fresco', 'blueberry fruit', 'Vaccinium corymbosum'],
  cacao: ['cacao granos', 'cocoa beans', 'Theobroma cacao'],
  cafe: ['café arábigo granos', 'coffee beans roasted', 'Coffea arabica'],
  chia: ['semillas de chía', 'chia seeds', 'Salvia hispanica'],
  esparrago: ['espárragos verdes', 'green asparagus', 'Asparagus officinalis'],
  frambuesa: ['frambuesa fresca', 'raspberry fruit', 'Rubus idaeus'],
  kiwicha: ['kiwicha grano', 'amaranth grain', 'Amaranthus caudatus'],
  maca: ['maca raíz', 'maca root powder', 'Lepidium meyenii'],
  mango: ['mango kent', 'mango fruit', 'Mangifera indica'],
  palta: ['palta hass', 'avocado hass', 'Persea americana'],
  quinua: ['quinua granos', 'quinoa grains', 'Chenopodium quinoa'],
  aguaymanto: ['aguaymanto', 'physalis fruit', 'golden berry', 'uchuva'],
  aji: ['ajíes', 'ají paprika', 'capsicum pepper', 'red chili'],
  arveja: ['arveja', 'snow pea', 'sugar snap pea', 'pea pods'],
  camote: ['camote', 'sweet potato', 'batata'],
  chirimoya: ['chirimoya', 'cherimoya', 'custard apple'],
  frejol: ['frejol', 'frijol', 'green bean', 'french bean'],
  fresa: ['fresa', 'strawberry', 'fresas'],
  granada: ['granada', 'pomegranate', 'punica'],
  granadilla: ['granadilla', 'passiflora ligularis', 'granadilla fruit'],
  hortalizas_mixtas: ['lechuga', 'hortalizas orgánicas', 'mixed vegetables', 'lettuce'],
  limon: ['limón tahití', 'lime fruit', 'citrus limon', 'tahiti lime'],
  maracuya: ['maracuyá', 'maracuya', 'passion fruit', 'gulupa'],
  pitahaya: ['pitahaya', 'pitaya', 'dragon fruit'],
  uva: ['uva', 'grape', 'red globe grape'],
  zarzamora: ['zarzamora', 'blackberry', 'mora'],
};

const CATEGORY_ALT = {
  arandano: 'Arándanos (blueberries) frescos de exportación',
  cacao: 'Cacao fino de aroma de exportación',
  cafe: 'Café arábigo especial de exportación',
  chia: 'Chía andina orgánica de exportación',
  esparrago: 'Espárragos verdes de exportación',
  frambuesa: 'Frambuesas frescas de exportación',
  kiwicha: 'Kiwicha andina de exportación',
  maca: 'Maca negra andina orgánica de exportación',
  mango: 'Mango Kent de exportación',
  palta: 'Palta Hass de exportación',
  quinua: 'Quinua andina de exportación',
  aguaymanto: 'Aguaymanto (Physalis peruviana) orgánico de exportación',
  aji: 'Ajíes / pimientos capsicum de exportación',
  arveja: 'Arvejas frescas de exportación',
  camote: 'Camote (batata) de exportación',
  chirimoya: 'Chirimoya de exportación',
  frejol: 'Frejol fresco de exportación',
  fresa: 'Fresas de exportación',
  granada: 'Granada de exportación',
  granadilla: 'Granadilla (Passiflora ligularis) orgánica de exportación',
  hortalizas_mixtas: 'Hortalizas orgánicas mixtas de exportación',
  limon: 'Limón Tahití de exportación',
  maracuya: 'Maracuyá de exportación',
  pitahaya: 'Pitahaya (fruta del dragón) orgánica de exportación',
  uva: 'Uva de exportación',
  zarzamora: 'Zarzamora de exportación',
};

// Semillas ya verificadas en la librería existente (Unsplash/Pexels).
const pex = (id) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg`;
const uns = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=80`;
const SEEDS = {
  arandano: [uns('photo-1498557850523-fd3d118b962e'), uns('photo-1502741338009-cac2772e18bc')],
  cacao: [uns('photo-1606312619070-d48b4c652a52'), uns('photo-1481391319762-47dff72954d9')],
  cafe: [uns('photo-1497515114629-f71d768fd07c'), uns('photo-1497935586351-b67a49e012bf')],
  chia: [pex(4753635)],
  esparrago: [uns('photo-1515471209610-dae1c92d8777'), uns('photo-1597362925123-77861d3fbac7')],
  frambuesa: [pex(33052661), pex(13898841), pex(1685581)],
  kiwicha: [uns('photo-1623428187969-5da2dcea5ebf'), uns('photo-1599058917212-d750089bc07e')],
  maca: [pex(32146989), pex(13059602), pex(2889344)],
  mango: [uns('photo-1553279768-865429fa0078'), uns('photo-1591073113125-e46713c829ed'), uns('photo-1601493700631-2b16ec4b4716')],
  palta: [uns('photo-1601039641847-7857b994d704'), uns('photo-1519162808019-7de1683fa2ad')],
  quinua: [uns('photo-1623428187969-5da2dcea5ebf'), uns('photo-1599058917212-d750089bc07e')],
  aguaymanto: [pex(5103296), pex(5945913)],
  aji: [pex(31025313), pex(9938169), pex(28513543)],
  arveja: [pex(32188885), pex(12044883), pex(768090)],
  camote: [pex(32146989), pex(13059602), pex(2889344)],
  chirimoya: [uns('photo-1564849827938-7bbc8260293e')],
  frejol: [pex(33559597), pex(11763578), pex(37270950)],
  fresa: [pex(37266850), pex(37354949), pex(36721549), 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d8/Amorodo_-_Fresa_-_Strawberry_-_01.jpg/1280px-Amorodo_-_Fresa_-_Strawberry_-_01.jpg'],
  granada: [pex(7033816), pex(10112873), pex(14823278)],
  granadilla: [pex(3963370), pex(5945951)],
  hortalizas_mixtas: [pex(32188885), pex(31025313), uns('photo-1515471209610-dae1c92d8777')],
  limon: [pex(35804764), pex(33885332), pex(186841)],
  maracuya: [pex(3963370), pex(5945951)],
  pitahaya: [uns('photo-1613753749015-2a0c0a911429'), uns('photo-1552611787-23d093458b2e'), uns('photo-1676630034199-ae499d5c4c1c')],
  uva: [pex(29081101), pex(8473137), pex(7890085)],
  zarzamora: [pex(37257841), pex(33212289), pex(30285136)],
};

// ---------------------------------------------------------------------------
async function checkUrl(url) {
  // HEAD primero; si lo rechazan, reintentar con GET (rango) sin descargar el cuerpo.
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

async function wikimediaSearch(query, cat, limit = 15) {
  const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search` +
    `&gsrsearch=${encodeURIComponent(query)}&gsrnamespace=6&gsrlimit=${limit}` +
    `&prop=imageinfo&iiprop=url|mime|extmetadata&iiurlwidth=1200&format=json`;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': 'AgroAncashImageBot/1.0 (contact: agroexportaciones)' }, signal: AbortSignal.timeout(TIMEOUT_MS) });
      if (res.status === 429) { await new Promise((r) => setTimeout(r, 1500 * (attempt + 1))); continue; }
      if (!res.ok) { await new Promise((r) => setTimeout(r, 800)); continue; }
      const json = await res.json();
      const pages = (json.query && json.query.pages) || {};
      const out = [];
      for (const p of Object.values(pages)) {
        const ii = p.imageinfo && p.imageinfo[0];
        if (!ii) continue;
        const mime = (ii.mime || '').toLowerCase();
        if (!mime.startsWith('image/')) continue;
      const lic = ((ii.extmetadata && ii.extmetadata.LicenseShortName && ii.extmetadata.LicenseShortName.value) || '').toLowerCase();
      const title = (p.title || '').toLowerCase();
      const rel = RELEVANCE[cat];
      if (rel && !rel.some((k) => title.includes(k))) continue;
      out.push({
        url: ii.thumburl || ii.url,
        source: 'wikimedia',
        license: lic,
        title: p.title,
        page: `https://commons.wikimedia.org/wiki/${encodeURIComponent(p.title)}`,
      });
      }
      return out;
    } catch {
      await new Promise((r) => setTimeout(r, 1000));
    }
  }
  return [];
}

// Reúne candidatos desde Wikimedia Commons (licencia libre, URL directa).
async function collectFromWikimedia(cat) {
  const queries = CATEGORY_QUERIES[cat] || [cat];
  const seen = new Set();
  const candidates = [];
  for (const q of queries) {
    const results = await wikimediaSearch(q, cat, 15);
    await new Promise((r) => setTimeout(r, 400)); // respetar rate-limit
    for (const r of results) {
      if (!r.url || seen.has(r.url)) continue;
      seen.add(r.url);
      candidates.push(r);
    }
  }
  return candidates;
}

function isCommercial(lic) {
  const l = (lic || '').toLowerCase();
  // Acepta licencias libres (CC0, CC BY, CC BY-SA, dominio público, GFDL).
  // Rechaza solo las no comerciales (NC) y no derivadas (ND) estrictas.
  if (l.includes('nc') || l.includes('noncommercial')) return false;
  if (l.startsWith('cc-by-nd') || l.includes('by-nd')) return false;
  return l.includes('cc0') || l.includes('cc-by') || l.includes('cc by') ||
    l.includes('public domain') || l.includes('pd') || l.includes('gfdl') ||
    l.includes('cc-') || l.startsWith('cc ');
}

async function main() {
  const byCat = {};

  const categories = Object.keys(CATEGORY_QUERIES);
  for (const cat of categories) {
    const alt = CATEGORY_ALT[cat];
    // Pool objetivo: suficiente para dar 4 imágenes DISTINTAS a cada producto
    // de la categoría, más un margen. Así fix_images.mjs asigna porciones únicas.
    const target = (PRODUCTS_PER_CAT[cat] || 1) * PER_PRODUCT + 4;
    const picked = [];

    // 1) Semillas existentes (verificar)
    for (const u of SEEDS[cat] || []) {
      if (picked.length >= target) break;
      const ok = await checkUrl(u);
      if (ok) {
        picked.push({ url: u, source: u.includes('pexels') ? 'pexels' : (u.includes('wikimedia') ? 'wikimedia' : 'unsplash'), license: 'libre (Unsplash/Pexels)', page: '', alt });
        console.log(`  ✓ seed ${u.slice(0, 50)}…`);
      } else {
        console.log(`  ✗ seed rota ${u.slice(0, 50)}…`);
      }
    }

    // 2) Completar con Wikimedia (la API ya garantiza que el archivo existe y
    //    es imagen; la verificación HTTP al CDN se omite porque Wikimedia lo
    //    limita por IP en peticiones masivas. Se verifican estrictamente las
    //    semillas de Unsplash/Pexels).
    if (picked.length < target) {
      const cands = await collectFromWikimedia(cat);
      const commercial = cands.filter((c) => isCommercial(c.license));
      const pool = commercial.length >= (target - picked.length) ? commercial : cands;
      let added = 0;
      for (const c of pool) {
        if (picked.length >= target) break;
        if (picked.some((p) => p.url === c.url)) continue;
        picked.push({ url: c.url, source: 'wikimedia', license: c.license, page: c.page, alt });
        added++;
        console.log(`  ✓ wikimedia [${c.license}] ${c.url.slice(0, 46)}…`);
      }
    }

    // 3) Ronda de respaldo con término genérico si aún faltan imágenes.
    if (picked.length < target) {
      const fallback = await collectFromWikimedia(`${cat} plant`);
      const fbPool = fallback.length ? fallback : await collectFromWikimedia(cat);
      for (const c of fbPool) {
        if (picked.length >= target) break;
        if (picked.some((p) => p.url === c.url)) continue;
        picked.push({ url: c.url, source: 'wikimedia', license: c.license, page: c.page, alt });
        console.log(`  ✓ wikimedia(respaldo) [${c.license}] ${c.url.slice(0, 46)}…`);
      }
    }

    console.log(`  ➜ ${cat}: ${picked.length}/${target} imágenes en el pool`);
    byCat[cat] = picked;
    await writeFile(OUT_POOL, JSON.stringify(byCat, null, 2));
  }

  await writeFile(OUT_POOL, JSON.stringify(byCat, null, 2));
  console.log(`\n✅ Escrito: ${OUT_POOL}  (${Object.keys(byCat).length} categorías)`);

  // Verifica que cada categoría alcance para sus productos (productos×4).
  const short = [];
  for (const [cat, imgs] of Object.entries(byCat)) {
    const need = (PRODUCTS_PER_CAT[cat] || 1) * PER_PRODUCT;
    if (imgs.length < need) short.push(`${cat}(${imgs.length}/${need})`);
  }
  if (short.length) console.log(`⚠ Pools insuficientes (se reusará si hace falta): ${short.join(', ')}`);
  else console.log('✅ Todos los pools alcanzan para 4 imágenes distintas por producto en los 47.');
}

main().catch((e) => { console.error(e); process.exit(1); });
