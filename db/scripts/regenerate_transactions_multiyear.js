// ============================================================
// REGENERAR market_transactions (multi-año 2022-2026)
// ------------------------------------------------------------
// Estrategia (elegida por el usuario):
//   Cada AÑO de historial suma export_volume_tons por productor
//   (KPI anual), con crecimiento anual ~8% (+/- ruido) y estacionalidad
//   por producto. Así se conserva la tendencia para los dashboards y el
//   TOTAL por año es coherente con el KPI real de cada productor.
//
//   El historial previo (asignado al azar por el ETL) se BORRA y se
//   regenera desde cero con productores -> productos reales (product_producers),
//   precios reales (products.price_usd_kg) y destinos reales por zona.
//
// Restaura la coherencia rota por el bug de asignación aleatoria.
//
// Uso:
//   node db/scripts/regenerate_transactions_multiyear.js            # borra e inserta
//   node db/scripts/regenerate_transactions_multiyear.js --dry-run  # solo muestra
// ============================================================
import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';

config();

const SUPABASE_URL = process.env.SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY;

if (!SUPABASE_URL || !SERVICE_KEY) {
  console.error('Faltan SUPABASE_URL o SUPABASE_SERVICE_KEY en .env');
  process.exit(1);
}

const sb = createClient(SUPABASE_URL, SERVICE_KEY, {
  auth: { persistSession: false },
});

const DRY_RUN = process.argv.includes('--dry-run');
const ANOS = [2022, 2023, 2024, 2025, 2026];
const GROWTH = 0.08; // crecimiento anual base

const PORTS = ['Callao', 'Paita', 'Chancay', 'Matarani'];

function rand(min, max) { return min + Math.random() * (max - min); }
function randInt(min, max) { return Math.floor(rand(min, max + 1)); }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

// Temporada: retorna pesos por mes (1-12). Pico dentro de [start,end],
// extendido a año siguiente si end < start (ej. 11-3 => nov-mar).
function seasonalWeights(start, end) {
  const w = [];
  for (let m = 1; m <= 12; m++) {
    let inSeason;
    if (start <= end) inSeason = m >= start && m <= end;
    else inSeason = m >= start || m <= end;
    let base = inSeason ? 1 : 0.06;
    // pequeña variación para que no sea plano
    base *= rand(0.8, 1.2);
    w.push(Math.max(0.01, base));
  }
  return w;
}

// Destinos reales por zona (consistente con datos de Áncash 2025-2026)
const DEST_BY_ZONE = {
  huarmey: ['Estados Unidos', 'Países Bajos', 'España', 'China', 'Rusia'],
  bolognesi: ['Francia', 'Reino Unido', 'Alemania', 'España', 'Países Bajos'],
  callejon_de_huaylas: ['Países Bajos', 'Estados Unidos', 'España', 'Reino Unido', 'Italia'],
  marañon: ['Estados Unidos', 'Países Bajos', 'España', 'Francia', 'China'],
  santa: ['Estados Unidos', 'Países Bajos', 'España', 'Reino Unido', 'Italia'],
  casma: ['Países Bajos', 'Estados Unidos', 'España', 'China', 'Reino Unido'],
  otros: ['Estados Unidos', 'Países Bajos', 'España', 'China'],
};

// Puertos por destino (coherente con logística Áncash)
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

// Contenedor por categoría (tamaño realista de embarque)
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

async function main() {
  console.log('\n╔════════════════════════════════════════════════════════════╗');
  console.log('║  REGENERAR TRANSACCIONES (multi-año, KPI por año)         ║');
  console.log('╚════════════════════════════════════════════════════════════╝\n');
  if (DRY_RUN) console.log('⚠️  MODO DRY-RUN: no se borrará ni insertará nada.\n');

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

  // Agrupar productos por productor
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

    // Peso por producto (monthly_volume si existe, sino uniforme)
    const weights = prProducts.map((p) => Math.max(1, p.monthly_volume || 1));
    const wsum = weights.reduce((a, b) => a + b, 0);

    for (let yi = 0; yi < ANOS.length; yi++) {
      const year = ANOS[yi];
      // Volumen de este año: KPI * crecimiento^(yi). Total anual EXACTO
      // (la variación realista queda en meses/productos/destinos, no en el total).
      const yearKg = kpiKg * Math.pow(1 + GROWTH, yi);

      // Acumula las tx de este productor-año para ajustar el residual al final
      const yearTx = [];

      // Repartir yearKg entre productos según peso
      for (let pi = 0; pi < prProducts.length; pi++) {
        const prod = prProducts[pi];
        const prodYearKg = yearKg * (weights[pi] / wsum);

        const w = seasonalWeights(prod.season_start, prod.season_end);
        const wsumM = w.reduce((a, b) => a + b, 0);

        for (let m = 1; m <= 12; m++) {
          const monthKg = prodYearKg * (w[m - 1] / wsumM);
          if (monthKg < 50) continue; // ruido ínfimo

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
              date,
              producer_id: pr.id,
              product_id: prod.id,
              buyer_anonymized: `Importador de ${dest}`,
              destination: dest,
              volume_kg: Math.round(txKg),
              price_usd_kg: Math.round(price * 10000) / 10000,
              incoterm,
              source: `regen multi-año [KPI ${pr.export_volume_tons}t/año]`,
            });

            remaining -= txKg;
          }
        }
      }

      // Ajuste EXACTO: forzar que la suma del año = yearKg (redondeado).
      const targetKg = Math.round(yearKg);
      let curKg = yearTx.reduce((a, t) => a + t.volume_kg, 0);
      if (yearTx.length === 0) {
        // Productor sin estacionalidad válida: crea 1 tx anual mínima
        const prod = prProducts[0];
        const dest = pick(DEST_BY_ZONE[pr.zone] || DEST_BY_ZONE.otros);
        yearTx.push({
          date: `${year}-06-15`,
          producer_id: pr.id,
          product_id: prod.id,
          buyer_anonymized: `Importador de ${dest}`,
          destination: dest,
          volume_kg: targetKg,
          price_usd_kg: Math.round((prod.price_usd_kg || 2) * 10000) / 10000,
          incoterm: 'FOB Callao',
          source: `regen multi-año [KPI ${pr.export_volume_tons}t/año]`,
        });
        curKg = targetKg;
      } else {
        // Añade el residual a la transacción de mayor volumen
        const residual = targetKg - curKg;
        let maxIdx = 0;
        for (let i = 1; i < yearTx.length; i++) {
          if (yearTx[i].volume_kg > yearTx[maxIdx].volume_kg) maxIdx = i;
        }
        yearTx[maxIdx].volume_kg = Math.max(1, yearTx[maxIdx].volume_kg + residual);
      }

      // Finaliza: código único + total_usd, y empuja al batch global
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

  if (DRY_RUN) {
    // Muestra reducida
    const sample = batches.slice(0, 6);
    for (const t of sample) {
      console.log(`   ${t.code} | ${t.date} | ${t.destination} | ${(t.volume_kg / 1000).toFixed(1)}t | $${t.total_usd.toFixed(0)} | ${t.incoterm}`);
    }
    console.log('   ...\n✅ Dry-run: nada se escribió.\n');
    return;
  }

  // 5. Borrar historial previo
  console.log('🗑  Borrando market_transactions previo...');
  let deleted = 0;
  // Borrado por lotes (DELETE no soporta limit en PostgREST, pero sí filtro)
  // Usamos un bucle de borrado por rangos de fecha para no saturar.
  for (const year of ANOS) {
    const { error: de } = await sb
      .from('market_transactions')
      .delete()
      .gte('date', `${year}-01-01`)
      .lte('date', `${year}-12-31`);
    if (de) {
      console.error(`   ❌ delete ${year}:`, de.message);
    } else {
      deleted++;
    }
  }
  // Cualquier fecha fuera de rango
  await sb.from('market_transactions').delete().lt('date', `${ANOS[0]}-01-01`);
  console.log(`✅ Años limpiados: ${deleted}/${ANOS.length}.`);

  // 6. Insertar en lotes
  const BATCH = 500;
  let inserted = 0;
  for (let i = 0; i < batches.length; i += BATCH) {
    const chunk = batches.slice(i, i + BATCH);
    const { error: ie } = await sb.from('market_transactions').insert(chunk);
    if (ie) {
      console.error(`   ❌ insert lote ${Math.floor(i / BATCH) + 1}:`, ie.message);
    } else {
      inserted += chunk.length;
    }
  }
  console.log(`✅ Insertadas: ${inserted}/${totalTx}.\n`);

  // 7. Verificación rapida por productor (último año)
  console.log('🔍 Verificando suma por año para algunos productores...');
  const { data: check, error: ce } = await sb
    .from('market_transactions')
    .select('producer_id, date, volume_kg');
  if (!ce && check) {
    const map = {};
    for (const r of check) {
      const y = r.date.slice(0, 4);
      const k = r.producer_id + '|' + y;
      map[k] = (map[k] || 0) + r.volume_kg;
    }
    const sampleKeys = Object.keys(map).slice(0, 5);
    for (const k of sampleKeys) {
      const [pid, y] = k.split('|');
      const prName = (activeProducers.find((p) => p.id === pid) || {}).farm_name || pid;
      console.log(`   ${prName} (${y}): ${(map[k] / 1000).toFixed(0)} t`);
    }
  }

  console.log('\n✅ REGENERACIÓN COMPLETADA.\n');
}

main().catch((e) => {
  console.error('❌ FATAL:', e);
  process.exit(1);
});
