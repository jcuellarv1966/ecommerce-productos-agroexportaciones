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

const APPLY = process.argv.includes('--apply');
const supabase = createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false } });
const TIMEOUT_MS = 15000;

const P = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=80`;
const PE = (id) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg`;

// ---------------------------------------------------------------------------
// Biblioteca de imágenes pertinentes para noticias, verificadas como imagen
// (hosts permitidos por la CSP: images.unsplash.com / images.pexels.com).
// Se mapea por slug (exacto) y, como respaldo, por categoría.
// ---------------------------------------------------------------------------
const SLUG_MAP = {
  // 4 noticias con image/fallback rotos (reutilizaban URLs 404 de productos)
  'pitahaya-peruana-crecimiento-explosivo-2026': {
    image: P('photo-1613753749015-2a0c0a911429'),
    fallback: P('photo-1552611787-23d093458b2e'),
    alt: 'Pitahaya (fruta del dragón)',
  },
  'granadilla-peruana-crece-cinco-veces-valor': {
    image: PE(3963370),
    fallback: PE(5945951),
    alt: 'Granadilla (Passiflora ligularis)',
  },
  'arandanos-ancash-crece-20-porciento-campana-2025-2026': {
    image: P('photo-1498557850523-fd3d118b962e'),
    fallback: P('photo-1502741338009-cac2772e18bc'),
    alt: 'Arándanos (blueberries)',
  },
  'aguaymanto-exportacion-crece-35-porciento-2025': {
    image: PE(5103296),
    fallback: PE(5945913),
    alt: 'Aguaymanto (Physalis peruviana)',
  },
};

const CATEGORY_FALLBACK = {
  Mercado: { image: P('photo-1601039641847-7857b994d704'), fallback: P('photo-1519162808019-7de1683fa2ad'), alt: 'Palta Hass' },
  Regulación: { image: P('photo-1515471209610-dae1c92d8777'), fallback: P('photo-1597362925123-77861d3fbac7'), alt: 'Espárragos' },
  Eventos: { image: P('photo-1556761175-5973dc0f32e7'), fallback: P('photo-1505373877841-8d25f7d46678'), alt: 'Feria/exposición' },
  Logística: { image: P('photo-1577416412292-747c6607f055'), fallback: P('photo-1494412574643-ff11b0a5c1c'), alt: 'Puerto/logística' },
  Informe: { image: P('photo-1466692476868-aef1dfb1e735'), fallback: P('photo-1542838132-92c53300491e'), alt: 'Agroexportación' },
};

async function checkUrl(url) {
  if (!url || !/^https?:\/\//.test(url)) return false;
  try {
    const res = await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(TIMEOUT_MS) });
    const ct = res.headers.get('content-type') || '';
    return res.ok && ct.startsWith('image/');
  } catch {
    return false;
  }
}

function targetFor(news) {
  if (SLUG_MAP[news.slug]) return SLUG_MAP[news.slug];
  if (CATEGORY_FALLBACK[news.category]) return CATEGORY_FALLBACK[news.category];
  return null;
}

console.log(`\n=== ${APPLY ? 'CORRECCIÓN' : 'SIMULACIÓN (dry-run)'} DE IMÁGENES DE NOTICIAS ===`);
console.log(`Modo: ${APPLY ? 'ESCRIBIR en BD' : 'solo lectura (usar --apply para aplicar)'}\n`);

const { data: news, error } = await supabase
  .from('news')
  .select('id, slug, title, category, image, fallback')
  .order('date', { ascending: false });

if (error) { console.error(error.message); process.exit(1); }

let fixedImage = 0, fixedFallback = 0, skipped = 0, noTarget = 0;

for (const n of news) {
  const target = targetFor(n);
  if (!target) { noTarget++; continue; }

  const updates = {};
  const imgOk = await checkUrl(n.image);
  if (!imgOk) {
    if (await checkUrl(target.image)) updates.image = target.image;
    else { console.log(`  ⚠ ${n.slug}: image rota y el reemplazo no es válido`); skipped++; }
  }
  const fbOk = await checkUrl(n.fallback);
  if (!fbOk) {
    if (await checkUrl(target.fallback)) updates.fallback = target.fallback;
    else { console.log(`  ⚠ ${n.slug}: fallback roto y el reemplazo no es válido`); skipped++; }
  }

  if (!Object.keys(updates).length) continue;

  const parts = [];
  if (updates.image) parts.push(`image -> ${target.alt}`);
  if (updates.fallback) parts.push(`fallback -> ${target.alt}`);
  console.log(`  ~ ${n.slug}: ${parts.join('; ')}`);
  if (APPLY) {
    const { error: e } = await supabase.from('news').update(updates).eq('id', n.id);
    if (e) { console.error(`    ERROR ${n.slug}: ${e.message}`); skipped++; continue; }
  }
  if (updates.image) fixedImage++;
  if (updates.fallback) fixedFallback++;
}

console.log(`\n--- RESUMEN ---`);
console.log(`Imágenes (image) reparadas:    ${fixedImage}`);
console.log(`Fallbacks reparados:             ${fixedFallback}`);
console.log(`Sin reemplazo / omitidas:        ${skipped}`);
console.log(`Sin biblioteca pertinente:         ${noTarget}`);
console.log(APPLY ? '\n✅ Cambios aplicados a la base de datos.' : '\nℹ️  Ejecuta con --apply para escribir los cambios en la BD.');
