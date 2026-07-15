// ============================================================
// DATOS PARA DASHBOARD RESUMEN
// ------------------------------------------------------------
// Genera datos agregados para los gráficos del dashboard:
//   - Tendencia anual (volumen + FOB)
//   - Top productores por volumen
//   - Top destinos por volumen
//   - Distribución por categoría
//   - Evolución mensual
//   - Comparativa productor vs promedio
//   - Heatmap mes x año
//
// Uso:
//   node db/scripts/datos_dashboard_resumen.js
//   node db/scripts/datos_dashboard_resumen.js --json
//   node db/scripts/datos_dashboard_resumen.js --year=2025
// ============================================================
import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';
import fs from 'fs';
import path from 'path';
config();

const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY, { auth: { persistSession: false } });

const EXPORT_JSON = process.argv.includes('--json');
const yearArg = process.argv.find((a) => a.startsWith('--year='));
const FILTER_YEAR = yearArg ? yearArg.split('=')[1] : null;

(async () => {
  console.log('\n╔══════════════════════════════════════════════════════════╗');
  console.log('║  DATOS PARA DASHBOARD RESUMEN                           ║');
  console.log('╚══════════════════════════════════════════════════════════╝\n');

  // 1. Cargar datos
  let txQuery = sb.from('market_transactions')
    .select('producer_id, product_id, date, volume_kg, total_usd, destination');
  if (FILTER_YEAR) {
    txQuery = txQuery.gte('date', `${FILTER_YEAR}-01-01`).lte('date', `${FILTER_YEAR}-12-31`);
  }
  const { data: tx, error: te } = await txQuery;
  if (te) { console.error('❌ transacciones:', te.message); process.exit(1); }

  const { data: producers } = await sb.from('producers').select('id, farm_name, zone').eq('is_active', true);
  const { data: products } = await sb.from('products').select('id, name, category').eq('is_active', true);

  const prodMap = {};
  for (const p of (producers || [])) prodMap[p.id] = p;
  const prodProdMap = {};
  for (const p of (products || [])) prodProdMap[p.id] = p;

  // 2. Tendencia anual
  const tendencia = {};
  for (const r of (tx || [])) {
    const y = r.date.slice(0, 4);
    tendencia[y] = tendencia[y] || { tons: 0, usd: 0, tx: 0 };
    tendencia[y].tons += (r.volume_kg || 0) / 1000;
    tendencia[y].usd += r.total_usd || 0;
    tendencia[y].tx++;
  }

  console.log('📈 TENDENCIA ANUAL:');
  console.log(`${'Año'.padEnd(6)} ${'Volumen(t)'.padStart(12)} ${'FOB(USD)'.padStart(14)} ${'Tx'.padStart(8)}`);
  console.log('─'.repeat(44));
  for (const y of Object.keys(tendencia).sort()) {
    const t = tendencia[y];
    console.log(`${y.padEnd(6)} ${Math.round(t.tons).toLocaleString('en-US').padStart(12)} $${Math.round(t.usd).toLocaleString('en-US').padStart(13)} ${String(t.tx).padStart(8)}`);
  }

  // 3. Top productores
  const byProd = {};
  for (const r of (tx || [])) {
    const name = prodMap[r.producer_id]?.farm_name || 'Desconocido';
    byProd[name] = byProd[name] || { tons: 0, usd: 0 };
    byProd[name].tons += (r.volume_kg || 0) / 1000;
    byProd[name].usd += r.total_usd || 0;
  }
  const topProd = Object.entries(byProd).sort((a, b) => b[1].tons - a[1].tons).slice(0, 10);

  console.log('\n🏆 TOP 10 PRODUCTORES:');
  console.log(`${'#'.padEnd(3)} ${'Productor'.padEnd(30)} ${'Volumen(t)'.padStart(12)} ${'FOB(USD)'.padStart(14)}`);
  console.log('─'.repeat(63));
  topProd.forEach(([name, v], i) => {
    console.log(`${String(i + 1).padEnd(3)} ${name.padEnd(30)} ${Math.round(v.tons).toLocaleString('en-US').padStart(12)} $${Math.round(v.usd).toLocaleString('en-US').padStart(13)}`);
  });

  // 4. Top destinos
  const byDest = {};
  for (const r of (tx || [])) {
    byDest[r.destination] = (byDest[r.destination] || 0) + (r.volume_kg || 0) / 1000;
  }
  const topDest = Object.entries(byDest).sort((a, b) => b[1] - a[1]).slice(0, 10);

  console.log('\n🌍 TOP 10 DESTINOS:');
  for (const [d, t] of topDest) {
    console.log(`   ${d.padEnd(25)} ${Math.round(t).toLocaleString('en-US')} t`);
  }

  // 5. Distribución por categoría
  const byCat = {};
  for (const r of (tx || [])) {
    const cat = prodProdMap[r.product_id]?.category || 'Otro';
    byCat[cat] = (byCat[cat] || 0) + (r.volume_kg || 0) / 1000;
  }
  const cats = Object.entries(byCat).sort((a, b) => b[1] - a[1]);

  console.log('\n📦 DISTRIBUCIÓN POR CATEGORÍA:');
  for (const [cat, t] of cats) {
    const pct = ((t / (tx || []).reduce((a, r) => a + (r.volume_kg || 0) / 1000, 0)) * 100).toFixed(1);
    console.log(`   ${cat.padEnd(20)} ${Math.round(t).toLocaleString('en-US').padStart(10)} t  (${pct}%)`);
  }

  // 6. Evolución mensual (para el último año con datos)
  const years = Object.keys(tendencia).sort();
  const lastYear = FILTER_YEAR || years[years.length - 1];
  const monthly = {};
  for (const r of (tx || [])) {
    const y = r.date.slice(0, 4);
    if (y !== lastYear) continue;
    const m = r.date.slice(5, 7);
    monthly[m] = (monthly[m] || 0) + (r.volume_kg || 0) / 1000;
  }

  console.log(`\n📅 EVOLUCIÓN MENSUAL ${lastYear}:`);
  const monthNames = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
  for (let m = 1; m <= 12; m++) {
    const key = String(m).padStart(2, '0');
    const val = monthly[key] || 0;
    const bar = '█'.repeat(Math.round(val / 50));
    console.log(`   ${monthNames[m - 1]} ${String(Math.round(val)).padStart(8)} t ${bar}`);
  }

  // 7. Resumen ejecutivo
  const totalTons = (tx || []).reduce((a, r) => a + (r.volume_kg || 0) / 1000, 0);
  const totalUsd = (tx || []).reduce((a, r) => a + (r.total_usd || 0), 0);
  const totalTx = (tx || []).length;
  const uniqueProducers = new Set((tx || []).map((r) => r.producer_id)).size;
  const uniqueProducts = new Set((tx || []).map((r) => r.product_id)).size;
  const uniqueDests = new Set((tx || []).map((r) => r.destination)).size;

  console.log('\n' + '═'.repeat(50));
  console.log('RESUMEN EJECUTIVO:');
  console.log('═'.repeat(50));
  console.log(`  Volumen total:     ${Math.round(totalTons).toLocaleString('en-US')} toneladas`);
  console.log(`  Valor FOB total:   $${Math.round(totalUsd).toLocaleString('en-US')}`);
  console.log(`  Transacciones:     ${totalTx.toLocaleString('en-US')}`);
  console.log(`  Productores:       ${uniqueProducers}`);
  console.log(`  Productos:         ${uniqueProducts}`);
  console.log(`  Destinos:          ${uniqueDests}`);
  console.log(`  Ticket promedio:   $${totalTx > 0 ? Math.round(totalUsd / totalTx).toLocaleString('en-US') : 0}`);
  console.log('═'.repeat(50));

  // 8. Exportar
  if (EXPORT_JSON) {
    const data = {
      generated_at: new Date().toISOString(),
      filter_year: FILTER_YEAR,
      tendencia_anual: tendencia,
      top_productores: topProd.map(([name, v]) => ({ name, ...v })),
      top_destinos: topDest.map(([name, tons]) => ({ name, tons })),
      distribucion_categoria: cats.map(([name, tons]) => ({ name, tons })),
      evolucion_mensual: monthly,
      resumen: { totalTons: Math.round(totalTons), totalUsd: Math.round(totalUsd), totalTx, uniqueProducers, uniqueProducts, uniqueDests },
    };
    const outDir = path.join(process.cwd(), 'backups');
    const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const filePath = path.join(outDir, `dashboard_resumen_${stamp}.json`);
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
    console.log(`\n📁 Exportado: ${filePath}`);
  }

  console.log('\n✅ Datos del dashboard generados.\n');
})().catch((e) => { console.error('\n❌', e.message); process.exit(1); });
