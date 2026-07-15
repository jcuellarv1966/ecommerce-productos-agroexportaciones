// ============================================================
// REGENERAR TRANSACCIONES — Versión mejorada
// ------------------------------------------------------------
// Wrapper sobre regenerate_transactions_multiyear.js con:
//   - Rango de años configurable
//   - Opción de backup automático antes de borrar
//   - Verificación post-insersión
//   - Modo verbose
//   - Estadísticas detalladas
//
// Uso:
//   node db/scripts/regenerar_transacciones.js --dry-run
//   node db/scripts/regenerar_transacciones.js
//   node db/scripts/regenerar_transacciones.js --years=2023,2024,2025 --verbose
//   node db/scripts/regenerar_transacciones.js --backup --verify
// ============================================================
import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';
import fs from 'fs';
import path from 'path';
config();

const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY, { auth: { persistSession: false } });

const DRY = process.argv.includes('--dry-run');
const VERBOSE = process.argv.includes('--verbose');
const DO_BACKUP = process.argv.includes('--backup');
const DO_VERIFY = process.argv.includes('--verify');
const yearsArg = process.argv.find((a) => a.startsWith('--years='));
const ANOS = yearsArg
  ? yearsArg.split('=')[1].split(',').map(Number)
  : [2022, 2023, 2024, 2025, 2026];

const GROWTH = 0.08;
const PORTS = ['Callao', 'Paita', 'Chancay', 'Matarani'];

function rand(min, max) { return min + Math.random() * (max - min); }
function randInt(min, max) { return Math.floor(rand(min, max + 1)); }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

function seasonalWeights(start, end) {
  const w = [];
  for (let m = 1; m <= 12; m++) {
    let inSeason = start <= end ? (m >= start && m <= end) : (m >= start || m <= end);
    let base = inSeason ? 1 : 0.06;
    base *= rand(0.8, 1.2);
    w.push(Math.max(0.01, base));
  }
  return w;
}

const DEST_BY_ZONE = {
  huarmey: ['Estados Unidos', 'Países Bajos', 'España', 'China', 'Rusia'],
  bolognesi: ['Francia', 'Reino Unido', 'Alemania', 'España', 'Países Bajos'],
  callejon_de_huaylas: ['Países Bajos', 'Estados Unidos', 'España', 'Reino Unido', 'Italia'],
  marañon: ['Estados Unidos', 'Países Bajos', 'España', 'Francia', 'China'],
  santa: ['Estados Unidos', 'Países Bajos', 'España', 'Reino Unido', 'Italia'],
  casma: ['Países Bajos', 'Estados Unidos', 'España', 'China', 'Reino Unido'],
  otros: ['Estados Unidos', 'Países Bajos', 'España', 'China'],
};

function portFor(dest) {
  if (dest === 'China') return 'Chancay';
  if (dest === 'Países Bajos') return 'Rotterdam (vía Callao)';
  return pick(PORTS);
}

function incotermFor(port) {
  if (port.startsWith('Chancay')) return 'FOB Chancay';
  if (port.startsWith('Rotterdam')) return 'FOB Callao';
  return `FOB ${port}`;
}

function containerSize(category) {
  switch (category) {
    case 'Frutas': return randInt(18, 24) * 1000;
    case 'Hortalizas': return randInt(16, 22) * 1000;
    case 'Berries': return randInt(14, 20) * 1000;
    case 'Deshidratados': return randInt(6, 12) * 1000;
    case 'Procesados': return randInt(4, 9) * 1000;
    case 'Andinos': return randInt(8, 14) * 1000;
    case 'Café': return randInt(10, 18) * 1000;
    case 'Cacao': return randInt(10, 16) * 1000;
    default: return randInt(15, 22) * 1000;
  }
}

async function autoBackup() {
  if (!DO_BACKUP || DRY) return;
  console.log('📦 Creando backup automático antes de regenerar...');
  const { default: backupFn } = await import('./copia_seguridad.js');
  // Backup is handled by importing and running copia_seguridad
  // For simplicity, we do inline backup of market_transactions
  const { data } = await sb.from('market_transactions').select('*').range(0, 99999);
  if (data && data.length > 0) {
    const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const dir = path.join(process.cwd(), 'backups', `pre_regen_${stamp}`);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'market_transactions.json'), JSON.stringify(data, null, 2));
    console.log(`   ✅ Backup: ${data.length} filas en ${dir}`);
  }
}

async function verifyCoherence() {
  if (!DO_VERIFY || DRY) return;
  console.log('\n🔍 Verificando coherencia post-regeneración...');
  const { data: prod } = await sb.from('producers').select('id, farm_name, export_volume_tons').eq('is_active', true);
  const { data: tx } = await sb.from('market_transactions').select('producer_id, date, volume_kg');

  const byKey = {};
  for (const r of (tx || [])) {
    const y = r.date.slice(0, 4);
    const k = r.producer_id + '|' + y;
    byKey[k] = (byKey[k] || 0) + r.volume_kg;
  }

  let ok = 0, bad = 0;
  for (const p of (prod || [])) {
    for (let yi = 0; yi < ANOS.length; yi++) {
      const y = ANOS[yi];
      const key = p.id + '|' + y;
      const sumKg = byKey[key] || 0;
      const expected = p.export_volume_tons * 1000 * Math.pow(1 + GROWTH, yi);
      const diff = expected > 0 ? Math.abs(sumKg - expected) / expected * 100 : 0;
      if (diff < 1) ok++; else bad++;
      if (VERBOSE && diff >= 1) console.log(`   ⚠️ ${p.farm_name} ${y}: ${diff.toFixed(1)}%`);
    }
  }
  console.log(`   ✅ Coherentes: ${ok}  |  ⚠️  Fuera: ${bad}`);
}

(async () => {
  console.log('\n╔══════════════════════════════════════════════════════════╗');
  console.log('║  REGENERAR TRANSACCIONES (mejorado)                    ║');
  console.log('╚══════════════════════════════════════════════════════════╝\n');
  if (DRY) console.log('⚠️  MODO DRY-RUN: no se borrará ni insertará nada.\n');
  console.log(`   Años: ${ANOS.join(', ')}  |  Crecimiento: ${GROWTH * 100}%\n`);

  // Backup automático
  await autoBackup();

  // 1. Productores activos con KPI
  const { data: producers, error: pe } = await sb
    .from('producers')
    .select('id, farm_name, zone, export_volume_tons')
    .eq('is_active', true);
  if (pe) { console.error('❌ productores:', pe.message); process.exit(1); }

  // 2. Relación productor -> productos activos
  const { data: pp, error: ppe } = await sb
    .from('product_producers')
    .select('producer_id, product_id');
  if (ppe) { console.error('❌ product_producers:', ppe.message); process.exit(1); }

  // 3. Productos activos
  const { data: products, error: pre } = await sb
    .from('products')
    .select('id, name, category, variety, price_usd_kg, season_start, season_end, monthly_volume')
    .eq('is_active', true);
  if (pre) { console.error('❌ productos:', pre.message); process.exit(1); }

  const prodById = {};
  for (const p of (products || [])) prodById[p.id] = p;

  const byProducer = {};
  for (const row of (pp || [])) {
    const prod = prodById[row.product_id];
    if (!prod) continue;
    if (!byProducer[row.producer_id]) byProducer[row.producer_id] = [];
    byProducer[row.producer_id].push(prod);
  }

  const activeProducers = (producers || []).filter(
    (p) => p.export_volume_tons > 0 && byProducer[p.id]?.length > 0
  );
  console.log(`✅ ${activeProducers.length} productores con KPI y productos reales.\n`);

  // 4. Generar transacciones
  const batches = [];
  let totalTx = 0;
  let seq = 1;

  for (const pr of activeProducers) {
    const kpiKg = pr.export_volume_tons * 1000;
    const prProducts = byProducer[pr.id];
    const weights = prProducts.map((p) => Math.max(1, p.monthly_volume || 1));
    const wsum = weights.reduce((a, b) => a + b, 0);

    for (let yi = 0; yi < ANOS.length; yi++) {
      const year = ANOS[yi];
      const yearKg = kpiKg * Math.pow(1 + GROWTH, yi);
      const yearTx = [];

      for (let pi = 0; pi < prProducts.length; pi++) {
        const prod = prProducts[pi];
        const prodYearKg = yearKg * (weights[pi] / wsum);
        const w = seasonalWeights(prod.season_start, prod.season_end);
        const wsumM = w.reduce((a, b) => a + b, 0);

        for (let m = 1; m <= 12; m++) {
          const monthKg = prodYearKg * (w[m - 1] / wsumM);
          if (monthKg < 50) continue;

          let remaining = monthKg;
          let guard = 0;
          while (remaining > 50 && guard < 5000) {
            guard++;
            const size = containerSize(prod.category);
            const txKg = Math.min(size, remaining);
            const price = (prod.price_usd_kg || 2) * rand(0.95, 1.05);
            const dest = pick(DEST_BY_ZONE[pr.zone] || DEST_BY_ZONE.otros);
            const port = portFor(dest);
            const incoterm = incotermFor(port);
            const date = `${year}-${String(m).padStart(2, '0')}-${String(randInt(1, 28)).padStart(2, '0')}`;

            yearTx.push({
              date, producer_id: pr.id, product_id: prod.id,
              buyer_anonymized: `Importador de ${dest}`, destination: dest,
              volume_kg: Math.round(txKg), price_usd_kg: Math.round(price * 10000) / 10000,
              incoterm, source: `regen [KPI ${pr.export_volume_tons}t/año]`,
            });
            remaining -= txKg;
          }
        }
      }

      // Ajuste exacto
      const targetKg = Math.round(yearKg);
      let curKg = yearTx.reduce((a, t) => a + t.volume_kg, 0);
      if (yearTx.length === 0) {
        const prod = prProducts[0];
        const dest = pick(DEST_BY_ZONE[pr.zone] || DEST_BY_ZONE.otros);
        yearTx.push({
          date: `${year}-06-15`, producer_id: pr.id, product_id: prod.id,
          buyer_anonymized: `Importador de ${dest}`, destination: dest,
          volume_kg: targetKg, price_usd_kg: Math.round((prod.price_usd_kg || 2) * 10000) / 10000,
          incoterm: 'FOB Callao', source: `regen [KPI ${pr.export_volume_tons}t/año]`,
        });
        curKg = targetKg;
      } else {
        const residual = targetKg - curKg;
        let maxIdx = 0;
        for (let i = 1; i < yearTx.length; i++) {
          if (yearTx[i].volume_kg > yearTx[maxIdx].volume_kg) maxIdx = i;
        }
        yearTx[maxIdx].volume_kg = Math.max(1, yearTx[maxIdx].volume_kg + residual);
      }

      for (const t of yearTx) {
        const mm = t.date.slice(5, 7);
        t.code = `AGX-${year}${mm}-${String(seq).padStart(5, '0')}`;
        t.total_usd = Math.round(t.volume_kg * t.price_usd_kg * 100) / 100;
        seq++;
        totalTx++;
        batches.push(t);
      }
    }
  }

  console.log(`📦 ${totalTx} transacciones generadas (${ANOS[0]}-${ANOS[ANOS.length - 1]}).`);

  if (DRY) {
    const sample = batches.slice(0, 4);
    for (const t of sample) {
      console.log(`   ${t.code} | ${t.date} | ${t.destination} | ${(t.volume_kg / 1000).toFixed(1)}t | $${t.total_usd.toFixed(0)}`);
    }
    console.log('   ...\n✅ Dry-run: nada se escribió.\n');
    return;
  }

  // 5. Borrar historial previo
  console.log('🗑  Borrando market_transactions previo...');
  for (const year of ANOS) {
    await sb.from('market_transactions').delete().gte('date', `${year}-01-01`).lte('date', `${year}-12-31`);
  }
  await sb.from('market_transactions').delete().lt('date', `${ANOS[0]}-01-01`);
  console.log('✅ Historial limpiado.');

  // 6. Insertar en lotes
  const BATCH = 500;
  let inserted = 0;
  for (let i = 0; i < batches.length; i += BATCH) {
    const chunk = batches.slice(i, i + BATCH);
    const { error: ie } = await sb.from('market_transactions').insert(chunk);
    if (ie) console.error(`   ❌ lote ${Math.floor(i / BATCH) + 1}:`, ie.message);
    else inserted += chunk.length;
  }
  console.log(`✅ Insertadas: ${inserted}/${totalTx}.\n`);

  // 7. Verificación
  await verifyCoherence();

  // 8. Estadísticas finales
  if (VERBOSE) {
    console.log('\n📊 Estadísticas por año:');
    const { data: allTx } = await sb.from('market_transactions').select('date, volume_kg, total_usd');
    const stats = {};
    for (const r of (allTx || [])) {
      const y = r.date.slice(0, 4);
      stats[y] = stats[y] || { count: 0, tons: 0, usd: 0 };
      stats[y].count++;
      stats[y].tons += (r.volume_kg || 0) / 1000;
      stats[y].usd += r.total_usd || 0;
    }
    for (const y of ANOS) {
      const s = stats[y] || { count: 0, tons: 0, usd: 0 };
      console.log(`   ${y}: ${s.count} tx | ${Math.round(s.tons).toLocaleString('en-US')} t | $${Math.round(s.usd).toLocaleString('en-US')}`);
    }
  }

  console.log('\n✅ REGENERACIÓN COMPLETADA.\n');
})().catch((e) => { console.error('❌ FATAL:', e); process.exit(1); });
