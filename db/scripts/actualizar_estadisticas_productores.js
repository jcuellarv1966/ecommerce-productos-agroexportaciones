// ============================================================
// ACTUALIZAR ESTADÍSTICAS DE PRODUCTORES
// ------------------------------------------------------------
// Calcula y actualiza campos derivados en la tabla producers:
//   - products_count: número de productos asociados
//   - years_active: años con al menos 1 transacción
//   - total_exported_tons: suma de volumen exportado
//   - avg_price_usd_kg: precio promedio de venta
//   - main_destination: destino principal por volumen
//
// Uso:
//   node db/scripts/actualizar_estadisticas_productores.js --dry-run
//   node db/scripts/actualizar_estadisticas_productores.js
// ============================================================
import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';
config();

const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY, { auth: { persistSession: false } });

const DRY = process.argv.includes('--dry-run');

(async () => {
  console.log('\n╔══════════════════════════════════════════════════════════╗');
  console.log('║  ACTUALIZAR ESTADÍSTICAS DE PRODUCTORES                 ║');
  console.log('╚══════════════════════════════════════════════════════════╝\n');
  if (DRY) console.log('⚠️  MODO DRY-RUN: no se actualizará nada.\n');

  // 1. Cargar productores activos
  const { data: producers, error: pe } = await sb
    .from('producers')
    .select('id, farm_name')
    .eq('is_active', true);
  if (pe) { console.error('❌ productores:', pe.message); process.exit(1); }
  console.log(`📦 ${producers.length} productores activos.\n`);

  // 2. Cargar product_producers
  const { data: pp } = await sb.from('product_producers').select('producer_id, product_id');

  // 3. Cargar transacciones
  const { data: tx, error: te } = await sb
    .from('market_transactions')
    .select('producer_id, date, volume_kg, total_usd, destination');
  if (te) { console.error('❌ transacciones:', te.message); process.exit(1); }

  // 4. Calcular estadísticas por productor
  const stats = {};
  for (const p of producers) {
    stats[p.id] = {
      farm_name: p.farm_name,
      products_count: 0,
      years_active: new Set(),
      total_tons: 0,
      total_usd: 0,
      total_kg: 0,
      destinations: {},
    };
  }

  // Contar productos por productor
  for (const row of (pp || [])) {
    if (stats[row.producer_id]) {
      stats[row.producer_id].products_count++;
    }
  }

  // Agregar datos de transacciones
  for (const r of (tx || [])) {
    const s = stats[r.producer_id];
    if (!s) continue;
    s.years_active.add(r.date.slice(0, 4));
    const tons = (r.volume_kg || 0) / 1000;
    s.total_tons += tons;
    s.total_usd += r.total_usd || 0;
    s.total_kg += r.volume_kg || 0;
    s.destinations[r.destination] = (s.destinations[r.destination] || 0) + tons;
  }

  // 5. Preparar actualizaciones
  const updates = [];
  for (const [id, s] of Object.entries(stats)) {
    const avgPriceKg = s.total_kg > 0 ? s.total_usd / s.total_kg : 0;

    let mainDest = 'N/A';
    let maxVol = 0;
    for (const [d, v] of Object.entries(s.destinations)) {
      if (v > maxVol) { maxVol = v; mainDest = d; }
    }

    updates.push({
      id,
      farm_name: s.farm_name,
      products_count: s.products_count,
      years_active: s.years_active.size,
      total_exported_tons: Math.round(s.total_tons),
      avg_price_usd_kg: Math.round(avgPriceKg * 100) / 100,
      main_destination: mainDest,
    });
  }

  // 6. Mostrar resultados
  console.log(`${'Productor'.padEnd(30)} ${'Prod#'.padStart(5)} ${'Años'.padStart(5)} ${'Total(t)'.padStart(10)} ${'Precio$/kg'.padStart(11)} ${'Destino'.padEnd(20)}`);
  console.log('─'.repeat(86));

  for (const u of updates) {
    console.log(
      `${u.farm_name.padEnd(30)} ` +
      `${String(u.products_count).padStart(5)} ` +
      `${String(u.years_active).padStart(5)} ` +
      `${String(u.total_exported_tons.toLocaleString('en-US')).padStart(10)} ` +
      `$${String(u.avg_price_usd_kg.toFixed(2)).padStart(10)} ` +
      `${u.main_destination.padEnd(20)}`
    );
  }
  console.log('─'.repeat(86));

  // 7. Aplicar actualizaciones (si no es dry-run)
  if (!DRY) {
    console.log('\n🔄 Aplicando actualizaciones...');
    let updated = 0;
    for (const u of updates) {
      const { error } = await sb
        .from('producers')
        .update({
          products_count: u.products_count,
          years_active: u.years_active,
          total_exported_tons: u.total_exported_tons,
          avg_price_usd_kg: u.avg_price_usd_kg,
          main_destination: u.main_destination,
        })
        .eq('id', u.id);
      if (error) {
        console.error(`   ❌ ${u.farm_name}: ${error.message}`);
      } else {
        updated++;
      }
    }
    console.log(`✅ ${updated}/${updates.length} productores actualizados.`);
  } else {
    console.log('\n⚠️  DRY-RUN: nada se actualizó. Ejecuta sin --dry-run para aplicar.');
  }

  console.log('\n✅ Estadísticas calculadas.\n');
})().catch((e) => { console.error('\n❌', e.message); process.exit(1); });
