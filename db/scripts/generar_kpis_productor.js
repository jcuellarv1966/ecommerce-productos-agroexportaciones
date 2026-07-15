// ============================================================
// KPIs AGREGADOS POR PRODUCTOR
// ------------------------------------------------------------
// Calcula métricas completas por productor:
//   - Volumen total exportado (toneladas)
//   - Ingreso total FOB (USD)
//   - Ticket promedio por transacción
//   - Precio promedio por kg
//   - Número de transacciones
//   - Destinos principales
//   - Producto estrella (mayor volumen)
//   - Años activos
//   - Crecimiento interanual
//
// Uso:
//   node db/scripts/generar_kpis_productor.js
//   node db/scripts/generar_kpis_productor.js --json    # exportar a JSON
//   node db/scripts/generar_kpis_productor.js --top=10  # top N productores
// ============================================================
import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';
import fs from 'fs';
import path from 'path';
config();

const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY, { auth: { persistSession: false } });

const EXPORT_JSON = process.argv.includes('--json');
const topArg = process.argv.find((a) => a.startsWith('--top='));
const TOP_N = topArg ? parseInt(topArg.split('=')[1]) : null;

(async () => {
  console.log('\n╔══════════════════════════════════════════════════════════╗');
  console.log('║  KPIs AGREGADOS POR PRODUCTOR                          ║');
  console.log('╚══════════════════════════════════════════════════════════╝\n');

  // 1. Cargar productores activos
  const { data: producers, error: pe } = await sb
    .from('producers')
    .select('id, farm_name, zone, export_volume_tons')
    .eq('is_active', true)
    .order('farm_name');
  if (pe) { console.error('❌ productores:', pe.message); process.exit(1); }

  // 2. Cargar transacciones
  const { data: tx, error: te } = await sb
    .from('market_transactions')
    .select('producer_id, product_id, date, volume_kg, total_usd, destination');
  if (te) { console.error('❌ transacciones:', te.message); process.exit(1); }

  // 3. Cargar productos
  const { data: products } = await sb
    .from('products')
    .select('id, name, category');
  const prodMap = {};
  for (const p of (products || [])) prodMap[p.id] = p;

  // 4. Calcular KPIs por productor
  const kpis = {};
  for (const p of (producers || [])) {
    kpis[p.id] = {
      farm_name: p.farm_name,
      zone: p.zone,
      kpi_tons: p.export_volume_tons,
      total_tons: 0,
      total_usd: 0,
      tx_count: 0,
      destinations: {},
      products: {},
      years: new Set(),
    };
  }

  for (const r of (tx || [])) {
    const k = kpis[r.producer_id];
    if (!k) continue;
    const tons = (r.volume_kg || 0) / 1000;
    k.total_tons += tons;
    k.total_usd += r.total_usd || 0;
    k.tx_count++;
    k.years.add(r.date.slice(0, 4));

    k.destinations[r.destination] = (k.destinations[r.destination] || 0) + tons;

    const prodName = prodMap[r.product_id]?.name || 'Desconocido';
    k.products[prodName] = (k.products[prodName] || 0) + tons;
  }

  // 5. Calcular métricas derivadas
  const results = [];
  for (const [id, k] of Object.entries(kpis)) {
    const ticketPromedio = k.tx_count > 0 ? k.total_usd / k.tx_count : 0;
    const precioPromKg = k.total_tons > 0 ? (k.total_usd / (k.total_tons * 1000)) : 0;

    // Producto estrella
    let productoEstrella = 'N/A';
    let maxVol = 0;
    for (const [name, vol] of Object.entries(k.products)) {
      if (vol > maxVol) { maxVol = vol; productoEstrella = name; }
    }

    // Top 3 destinos
    const topDest = Object.entries(k.destinations)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([d, v]) => `${d} (${Math.round(v)}t)`);

    // Crecimiento interanual
    const yearsSorted = [...k.years].sort();
    let crecimiento = 0;
    if (yearsSorted.length >= 2) {
      const tonByYear = {};
      for (const r of (tx || [])) {
        if (r.producer_id !== id) continue;
        const y = r.date.slice(0, 4);
        tonByYear[y] = (tonByYear[y] || 0) + (r.volume_kg || 0) / 1000;
      }
      const first = tonByYear[yearsSorted[0]] || 1;
      const last = tonByYear[yearsSorted[yearsSorted.length - 1]] || 0;
      crecimiento = ((last - first) / first) * 100;
    }

    results.push({
      farm_name: k.farm_name,
      zone: k.zone,
      kpi_tons: k.kpi_tons,
      total_tons: Math.round(k.total_tons),
      total_usd: Math.round(k.total_usd),
      tx_count: k.tx_count,
      ticket_promedio_usd: Math.round(ticketPromedio),
      precio_prom_kg_usd: Math.round(precioPromKg * 100) / 100,
      producto_estrella: productoEstrella,
      vol_producto_estrella_t: Math.round(maxVol),
      top_destinos: topDest,
      anos_activos: k.years.size,
      crecimiento_pct: Math.round(crecimiento * 10) / 10,
    });
  }

  // Ordenar por volumen total
  results.sort((a, b) => b.total_tons - a.total_tons);

  const showResults = TOP_N ? results.slice(0, TOP_N) : results;

  // 6. Mostrar resultados
  console.log(`📊 ${results.length} productores activos\n`);
  console.log('─'.repeat(90));
  console.log(`${'Productor'.padEnd(30)} ${'Volumen(t)'.padStart(10)} ${'FOB(USD)'.padStart(12)} ${'Tx'.padStart(6)} ${'Ticket$.p'.padStart(10)} ${'Producto'.padEnd(25)}`);
  console.log('─'.repeat(90));

  for (const r of showResults) {
    console.log(
      `${r.farm_name.padEnd(30)} ` +
      `${String(r.total_tons.toLocaleString('en-US')).padStart(10)} ` +
      `$${String(r.total_usd.toLocaleString('en-US')).padStart(11)} ` +
      `${String(r.tx_count).padStart(6)} ` +
      `$${String(r.ticket_promedio_usd.toLocaleString('en-US')).padStart(9)} ` +
      `${r.producto_estrella.padEnd(25)}`
    );
  }
  console.log('─'.repeat(90));

  // Totales
  const totalTons = results.reduce((a, r) => a + r.total_tons, 0);
  const totalUsd = results.reduce((a, r) => a + r.total_usd, 0);
  const totalTx = results.reduce((a, r) => a + r.tx_count, 0);
  console.log(`${'TOTAL'.padEnd(30)} ${String(totalTons.toLocaleString('en-US')).padStart(10)} $${String(totalUsd.toLocaleString('en-US')).padStart(11)} ${String(totalTx).padStart(6)}`);

  // 7. Exportar a JSON
  if (EXPORT_JSON) {
    const outDir = path.join(process.cwd(), 'backups');
    const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const filePath = path.join(outDir, `kpis_productores_${stamp}.json`);
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(results, null, 2));
    console.log(`\n📁 Exportado: ${filePath}`);
  }

  console.log('\n✅ KPIs calculados correctamente.\n');
})().catch((e) => { console.error('\n❌', e.message); process.exit(1); });
