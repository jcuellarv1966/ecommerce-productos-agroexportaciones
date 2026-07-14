import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);
const APPLY = process.argv.includes('--apply');

// Perfil por producto (precios FOB verificados 2024-2026, fuentes: FreshFruit,
// AgroLatam, Blueberries Consulting, MIDAGRI, Agromercado).
// startMult: nivel relativo hace 24 meses vs hoy. peakMonth: mes de mayor precio.
const PROFILE = {
  'arandano-mv-berries':      { startMult: 1.18, peakMonth: 2,  amp: 0.06 },
  'arandano-o-blue-berry':    { startMult: 1.18, peakMonth: 2,  amp: 0.06 },
  'palta-hass-conchucos':     { startMult: 1.12, peakMonth: 12, amp: 0.10 },
  'mango-kent-misate':        { startMult: 1.00, peakMonth: 1,  amp: 0.12 },
  'chirimoya-cumbe-conchucos':{ startMult: 1.00, peakMonth: 3,  amp: 0.08 },
  'cafe-arabigo-especial':    { startMult: 0.85, peakMonth: 8,  amp: 0.08 },
  'cacao-fino-aroma-conchucos':{startMult: 0.82, peakMonth: 6,  amp: 0.06 },
};

// Ruido determinista (reproducible) en [-1.5%, +1.5%]
function noise(seed) {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return ((x - Math.floor(x)) - 0.5) * 0.03;
}

function addMonths(y, m, n) {
  const d = new Date(Date.UTC(y, m - 1, 15));
  d.setUTCMonth(d.getUTCMonth() + n);
  return d;
}

function buildSeries(base, prof) {
  const N = 24;
  const raw = [];
  for (let i = 0; i < N; i++) {
    const d = addMonths(2024, 8, i); // desde 2024-08 hasta 2026-07
    const month = d.getUTCMonth() + 1;
    const trend = prof.startMult + (1 - prof.startMult) * (i / (N - 1));
    const seasonal = 1 + prof.amp * Math.cos((2 * Math.PI * (month - prof.peakMonth)) / 12);
    raw.push(base * trend * seasonal * (1 + noise(i + 1)));
  }
  // Escalar para que el último mes == precio actual
  const scale = base / raw[raw.length - 1];
  return raw.map((v, i) => {
    const d = addMonths(2024, 8, i);
    const yyyy = d.getUTCFullYear();
    const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
    return {
      changed_at: `${yyyy}-${mm}-15`,
      price_usd_kg: Math.round(v * scale * 100) / 100,
    };
  });
}

const slugs = Object.keys(PROFILE);
const { data: prods } = await supabase.from('products').select('id, slug, name, price_usd_kg').in('slug', slugs);

let total = 0;
for (const p of prods) {
  const prof = PROFILE[p.slug];
  const base = Number(p.price_usd_kg);
  const series = buildSeries(base, prof);
  console.log(`\n${p.name} (base ${base} USD/kg): ${series.length} meses`);
  console.log('  ' + series.slice(0, 3).map(s => `${s.changed_at}:${s.price_usd_kg}`).join('  '));
  console.log('  ...');
  console.log('  ' + series.slice(-3).map(s => `${s.changed_at}:${s.price_usd_kg}`).join('  '));
  if (APPLY) {
    const { error: de } = await supabase.from('product_price_history').delete().eq('product_id', p.id);
    if (de) { console.error('  ERROR delete', de.message); continue; }
    const rows = series.map(s => ({ product_id: p.id, price_usd_kg: s.price_usd_kg, price_cif_kg: Math.round(s.price_usd_kg * 1.1 * 100) / 100, changed_at: s.changed_at }));
    const { error: ie } = await supabase.from('product_price_history').insert(rows);
    if (ie) console.error('  ERROR insert', ie.message); else total += rows.length;
  }
}
console.log(`\n${APPLY ? 'Aplicado. Filas insertadas: ' + total : 'Simulación. Usa --apply para escribir.'}`);
