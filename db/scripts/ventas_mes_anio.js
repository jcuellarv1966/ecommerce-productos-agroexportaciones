// ============================================================
// VENTAS POR MES/AÑO ESPECÍFICO
// ------------------------------------------------------------
// Muestra desglose detallado de ventas para un mes o año:
//   - Por productor
//   - Por producto
//   - Por destino
//   - Por mes (si se filtra año)
//   - Comparativa mes vs promedio
//
// Uso:
//   node db/scripts/ventas_mes_anio.js                     # resumen todos los años
//   node db/scripts/ventas_mes_anio.js --year=2025         # desglose 2025
//   node db/scripts/ventas_mes_anio.js --year=2025 --month=6  # junio 2025
//   node db/scripts/ventas_mes_anio.js --producer="Rio Allmay"  # por productor
//   node db/scripts/ventas_mes_anio.js --json              # exportar a JSON
// ============================================================
import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';
import fs from 'fs';
import path from 'path';
config();

const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY, { auth: { persistSession: false } });

const yearArg = process.argv.find((a) => a.startsWith('--year='));
const monthArg = process.argv.find((a) => a.startsWith('--month='));
const producerArg = process.argv.find((a) => a.startsWith('--producer='));
const EXPORT_JSON = process.argv.includes('--json');

const FILTER_YEAR = yearArg ? yearArg.split('=')[1] : null;
const FILTER_MONTH = monthArg ? monthArg.split('=')[1].padStart(2, '0') : null;
const FILTER_PRODUCER = producerArg ? producerArg.split('=')[1] : null;

const MONTH_NAMES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

(async () => {
  console.log('\n╔══════════════════════════════════════════════════════════╗');
  console.log('║  VENTAS POR MES/AÑO                                     ║');
  console.log('╚══════════════════════════════════════════════════════════╝\n');

  // 1. Cargar datos
  let query = sb.from('market_transactions')
    .select('producer_id, product_id, date, volume_kg, total_usd, destination, price_usd_kg');

  if (FILTER_YEAR) query = query.gte('date', `${FILTER_YEAR}-01-01`).lte('date', `${FILTER_YEAR}-12-31`);
  if (FILTER_PRODUCER) {
    const { data: pr } = await sb.from('producers').select('id').ilike('farm_name', `%${FILTER_PRODUCER}%`);
    if (pr && pr.length > 0) query = query.eq('producer_id', pr[0].id);
  }

  const { data: tx, error: te } = await query.order('date');
  if (te) { console.error('❌', te.message); process.exit(1); }

  const { data: producers } = await sb.from('producers').select('id, farm_name');
  const { data: products } = await sb.from('products').select('id, name, category');
  const prodMap = {};
  for (const p of (producers || [])) prodMap[p.id] = p;
  const prodProdMap = {};
  for (const p of (products || [])) prodProdMap[p.id] = p;

  const filtered = (tx || []).filter((r) => {
    if (FILTER_MONTH && !r.date.endsWith(`-${FILTER_MONTH}-`)) return false;
    return true;
  });

  console.log(`📊 Transacciones: ${filtered.length}`);
  if (FILTER_YEAR) console.log(`   Año: ${FILTER_YEAR}`);
  if (FILTER_MONTH) console.log(`   Mes: ${MONTH_NAMES[parseInt(FILTER_MONTH) - 1]}`);
  if (FILTER_PRODUCER) console.log(`   Productor: ${FILTER_PRODUCER}`);

  // 2. Resumen general
  const totalTons = filtered.reduce((a, r) => a + (r.volume_kg || 0) / 1000, 0);
  const totalUsd = filtered.reduce((a, r) => a + (r.total_usd || 0), 0);
  console.log(`\n   Volumen total: ${Math.round(totalTons).toLocaleString('en-US')} t`);
  console.log(`   Valor FOB:     $${Math.round(totalUsd).toLocaleString('en-US')}`);
  console.log(`   Ticket prom:   $${filtered.length > 0 ? Math.round(totalUsd / filtered.length).toLocaleString('en-US') : 0}`);

  // 3. Por productor
  console.log('\n👤 POR PRODUCTOR:');
  const byProd = {};
  for (const r of filtered) {
    const name = prodMap[r.producer_id]?.farm_name || 'Desconocido';
    byProd[name] = byProd[name] || { tons: 0, usd: 0, tx: 0 };
    byProd[name].tons += (r.volume_kg || 0) / 1000;
    byProd[name].usd += r.total_usd || 0;
    byProd[name].tx++;
  }
  const sorted = Object.entries(byProd).sort((a, b) => b[1].tons - a[1].tons);
  for (const [name, v] of sorted) {
    console.log(`   ${name.padEnd(30)} ${Math.round(v.tons).toLocaleString('en-US').padStart(10)} t  $${Math.round(v.usd).toLocaleString('en-US').padStart(12)}  (${v.tx} tx)`);
  }

  // 4. Por producto
  console.log('\n📦 POR PRODUCTO:');
  const byProduct = {};
  for (const r of filtered) {
    const name = prodProdMap[r.product_id]?.name || 'Desconocido';
    byProduct[name] = byProduct[name] || { tons: 0, usd: 0, tx: 0 };
    byProduct[name].tons += (r.volume_kg || 0) / 1000;
    byProduct[name].usd += r.total_usd || 0;
    byProduct[name].tx++;
  }
  const sortedProd = Object.entries(byProduct).sort((a, b) => b[1].tons - a[1].tons);
  for (const [name, v] of sortedProd) {
    console.log(`   ${name.padEnd(35)} ${Math.round(v.tons).toLocaleString('en-US').padStart(10)} t  $${Math.round(v.usd).toLocaleString('en-US').padStart(12)}`);
  }

  // 5. Por destino
  console.log('\n🌍 POR DESTINO:');
  const byDest = {};
  for (const r of filtered) {
    byDest[r.destination] = (byDest[r.destination] || 0) + (r.volume_kg || 0) / 1000;
  }
  const sortedDest = Object.entries(byDest).sort((a, b) => b[1] - a[1]);
  for (const [d, t] of sortedDest) {
    const pct = ((t / totalTons) * 100).toFixed(1);
    console.log(`   ${d.padEnd(25)} ${Math.round(t).toLocaleString('en-US').padStart(10)} t  (${pct}%)`);
  }

  // 6. Si es año completo, mostrar evolución mensual
  if (FILTER_YEAR && !FILTER_MONTH) {
    console.log(`\n📅 EVOLUCIÓN MENSUAL ${FILTER_YEAR}:`);
    const monthly = {};
    for (const r of filtered) {
      const m = r.date.slice(5, 7);
      monthly[m] = (monthly[m] || 0) + (r.volume_kg || 0) / 1000;
    }
    for (let m = 1; m <= 12; m++) {
      const key = String(m).padStart(2, '0');
      const val = monthly[key] || 0;
      const bar = '█'.repeat(Math.round(val / 50));
      console.log(`   ${MONTH_NAMES[m - 1]} ${String(Math.round(val)).padStart(8)} t ${bar}`);
    }
  }

  // 7. Top 10 transacciones individuales
  console.log('\n🔝 TOP 10 TRANSACCIONES (por volumen):');
  const top10 = [...filtered].sort((a, b) => (b.volume_kg || 0) - (a.volume_kg || 0)).slice(0, 10);
  for (const r of top10) {
    const prod = prodMap[r.producer_id]?.farm_name || '?';
    const prodP = prodProdMap[r.product_id]?.name || '?';
    console.log(`   ${r.date} | ${prod.padEnd(20)} | ${prodP.padEnd(25)} | ${((r.volume_kg || 0) / 1000).toFixed(1)}t | $${(r.total_usd || 0).toFixed(0)}`);
  }

  // 8. Exportar
  if (EXPORT_JSON) {
    const data = {
      generated_at: new Date().toISOString(),
      filters: { year: FILTER_YEAR, month: FILTER_MONTH, producer: FILTER_PRODUCER },
      resumen: { totalTons: Math.round(totalTons), totalUsd: Math.round(totalUsd), txCount: filtered.length },
      por_productor: sorted.map(([name, v]) => ({ name, ...v })),
      por_producto: sortedProd.map(([name, v]) => ({ name, ...v })),
      por_destino: sortedDest.map(([name, tons]) => ({ name, tons })),
    };
    const outDir = path.join(process.cwd(), 'backups');
    const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const filePath = path.join(outDir, `ventas_${FILTER_YEAR || 'all'}${FILTER_MONTH ? '_m' + FILTER_MONTH : ''}_${stamp}.json`);
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
    console.log(`\n📁 Exportado: ${filePath}`);
  }

  console.log('\n✅ Consulta completada.\n');
})().catch((e) => { console.error('\n❌', e.message); process.exit(1); });
