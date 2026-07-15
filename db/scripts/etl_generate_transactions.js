#!/usr/bin/env node
/**
 * ETL: Generar transacciones individuales desde datos SUNAT agregados
 * ====================================================================
 *
 * Este script lee la tabla `sunat_export_stats` (datos reales SUNAT/SIICEX
 * agregados por mes × partida arancelaria × país destino) y genera
 * registros individuales en `market_transactions` que representan
 * transacciones reales de exportación de la región Áncash.
 *
 * Flujo:
 *   1. Consulta `sunat_export_stats` para Áncash
 *   2. Carga catálogo de productos (para resolver product_id por tariff_code)
 *   3. Carga catálogo de productores (para asignar productores)
 *   4. Para cada fila agregada, genera N transacciones individuales
 *      que suman exactamente el volumen y valor total reportado por SUNAT
 *   5. Upsert en `market_transactions` con código único
 *
 * Uso:
 *   node db/scripts/etl_generate_transactions.js [--year=2026] [--month=3] [--dry-run]
 *
 * Ejemplo:
 *   node db/scripts/etl_generate_transactions.js --year=2026 --month=3
 *   node db/scripts/etl_generate_transactions.js --year=2026          # todos los meses
 *   node db/scripts/etl_generate_transactions.js --dry-run             # solo preview
 *
 * Requisitos:
 *   - Variables de entorno:
 *     SUPABASE_URL=https://xxxxx.supabase.co
 *     SUPABASE_SERVICE_KEY=eyJhbGciOiJIUzI1NiIs...
 *   - Dependencias: @supabase/supabase-js
 */

import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';

config();

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
  console.error('Error: Debe definir SUPABASE_URL y SUPABASE_SERVICE_KEY en .env');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

// ─── Parseo de argumentos ──────────────────────────────────────────────
const args = process.argv.slice(2);
const getArg = (name) => {
  const a = args.find(a => a.startsWith(`--${name}=`));
  return a ? a.split('=')[1] : null;
};
const hasFlag = (name) => args.includes(`--${name}`);

const FILTER_YEAR = getArg('year') ? parseInt(getArg('year'), 10) : null;
const FILTER_MONTH = getArg('month') ? parseInt(getArg('month'), 10) : null;
const DRY_RUN = hasFlag('dry-run');

// ─── Mapeo tariff_code → slug de producto ──────────────────────────────
// Fallback cuando el producto en la BD no tiene tariff_code mapeado
const TARIFF_SLUG_MAP = {
  '0804400000': 'palta-hass',
  '0804502000': 'mango-kent',
  '0810400000': 'arandanos-biloxi',
  '0709200000': 'esparragos-verdes',
  '1008509000': 'quinua-blanca',
  '0901119000': 'cafe-organico',
  '1801001900': 'cacao-fino',
  '1207999900': 'chia-organica',
  '0806100000': 'uva-red-globe',
  '0810200000': 'zarzamora',
  '0810909000': 'aguaymanto',
  '0805500000': 'limon-tahiti',
  '0709600000': 'ajies-capcicum',
  '0708100000': 'arveja-dulce-fresca',
  '0708200000': 'frejol-fresco',
  '0810100000': 'fresa-iqf-chavin',
  '0714200000': 'camote-iqf-chavin',
  '2008999000': 'mango-kent-iqf',
  '1008900000': 'kiwicha-organica',
  '1211909000': 'maca-negra-organica',
  '0709999000': 'hortalizas-organicas-mixtas',
};

// ─── Mapeo de zona → IDs de productores (se carga dinámicamente) ─────
let ZONE_PRODUCERS = {};

// ─── Puertos de embarque ──────────────────────────────────────────────
const PORTS = ['Callao', 'Paita', 'Chancay', 'Matarani'];

// ─── Compradores internacionales por país ─────────────────────────────
const BUYERS_BY_COUNTRY = {
  'España': ['EuroFresh Import S.L.', 'Iberian Produce Trading', 'Alimentación Continental', 'Frutas del Mediterráneo'],
  'Países Bajos': ['Dutch Agro Trading B.V.', 'EuroFruit Imports', 'Netherlands Fresh Produce', 'Holland Trade Corp.'],
  'Estados Unidos': ['USA Fresh Imports Inc.', 'Pacific Trading Co.', 'North American Produce', 'Sunshine Import Corp.', 'Fresh Direct LLC'],
  'Francia': ['French Gourmet Trading', 'Les Aliments du Monde', 'Paris Fresh Import', 'Nord Fresh Distribution'],
  'Reino Unido': ['UK Fresh Produce Ltd.', 'British Import Trading', 'London Produce Company', 'Thames Food Import'],
  'Alemania': ['German Fresh Import GmbH', 'Hamburg Trading House', 'Deutsche Agro Handel', 'Berlin Bio Import'],
  'China': ['Shanghai Trading Co.', 'Beijing Fresh Import', 'China Agri Trading', 'Guangzhou Produce Ltd.'],
  'Corea del Sur': ['Korea Fresh Trading', 'Seoul Produce Import', 'K-Fresh Trading Co.', 'Busan Agri Import'],
  'Japón': ['Japan Fresh Import Co.', 'Yokohama Trading', 'Tokyo Produce Ltd.', 'Osaka Agri Import'],
  'Canadá': ['Canadian Fresh Imports', 'Maple Produce Trading', 'Toronto Agri Import', 'Vancouver Fresh Co.'],
  'Chile': ['Chile Fresh Trading', 'Santiago Agro Import', 'Valparaíso Produce'],
  'Italia': ['Italian Gourmet Trading', 'Roma Fresh Import', 'Milano Produce S.r.l.'],
  'Bélgica': ['Belgian Fresh Trading', 'Bruxelles Agro Import', 'Antwerp Produce Co.'],
  'Suiza': ['Swiss Fresh Import AG', 'Zurich Produce Trading', 'Geneva Agri Import'],
  'Hong Kong': ['HK Fresh Trading Ltd.', 'Asia Pacific Produce', 'Hong Kong Agri Import'],
  'México': ['MexFresh Trading S.A.', 'Ciudad de México Produce', 'LatAm Fresh Import'],
  'Australia': ['Australian Fresh Imports', 'Sydney Produce Trading', 'Melbourne Agri Import'],
  'Dubái / EAU': ['Dubai Fresh Trading', 'Middle East Produce', 'Gulf Agri Import'],
  'Rusia': ['Russian Fresh Trading', 'Moscow Produce Import', 'AgroTrade Russia'],
};

// ─── Certificaciones por categoría de producto ─────────────────────────
const CERTIFICATIONS_BY_CATEGORY = {
  tropical: ['GlobalG.A.P.', 'SENASA Fitosanitario', 'HACCP'],
  andino: ['Orgánico USDA', 'Fair Trade', 'SENASA'],
  hortaliza: ['GlobalG.A.P.', 'SENASA Fitosanitario'],
  berries: ['GlobalG.A.P.', 'SENASA Fitosanitario', 'Orgánico EU'],
  cafe_cacao: ['Orgánico USDA', 'Fair Trade', 'Rainforest Alliance'],
  congelado: ['GlobalG.A.P.', 'SENASA', 'HACCP', 'BRC'],
};

// ─── Categorías de producto por tariff_code ───────────────────────────
const TARIFF_CATEGORY = {
  '0804400000': 'tropical',   // Paltas
  '0804502000': 'tropical',   // Mangos
  '0810400000': 'berries',    // Arándanos
  '0709200000': 'hortaliza',  // Espárragos
  '1008509000': 'andino',     // Quinua
  '0901119000': 'cafe_cacao', // Café
  '1801001900': 'cafe_cacao', // Cacao
  '1207999900': 'andino',     // Chía
  '0806100000': 'tropical',   // Uvas
  '0810200000': 'berries',    // Zarzamora
  '0810909000': 'tropical',   // Aguaymanto, Granada
  '0805500000': 'tropical',   // Limón
  '0709600000': 'hortaliza',  // Ajíes
  '0708100000': 'hortaliza',  // Arvejas
  '0708200000': 'hortaliza',  // Frejol
  '0810100000': 'berries',    // Fresa
  '0714200000': 'hortaliza',  // Camote
  '2008999000': 'congelado',  // Productos congelados IQF
  '1008900000': 'andino',     // Kiwicha
  '1211909000': 'andino',     // Maca
  '0709999000': 'hortaliza',  // Hortalizas varias
  '0805100000': 'tropical',   // Naranja
  '0805200000': 'tropical',   // Mandarina
  '0804300000': 'tropical',   // Piña
  '0813400000': 'tropical',   // Granada
};

// ─── Funciones auxiliares ──────────────────────────────────────────────

function randomFrom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Selección ponderada por peso (ruleta).
 * items: [{ value, weight }]; devuelve uno al azar según su peso.
 * Si todos los pesos son 0 (o no hay pesos), cae a selección uniforme.
 */
function weightedPick(items) {
  const totalWeight = items.reduce((s, it) => s + Math.max(0, it.weight || 0), 0);
  if (totalWeight <= 0) {
    return randomFrom(items).value;
  }
  let r = Math.random() * totalWeight;
  for (const it of items) {
    r -= Math.max(0, it.weight || 0);
    if (r <= 0) return it.value;
  }
  return items[items.length - 1].value;
}

function randomBetween(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateCode(year, month, seq) {
  return `AGX-${year}${String(month).padStart(2, '0')}${String(seq).padStart(3, '0')}`;
}

function randomDate(year, month) {
  const daysInMonth = new Date(year, month, 0).getDate();
  const day = randomBetween(1, daysInMonth);
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

/**
 * Divide el volumen total agregado en N transacciones individuales
 * que suman exactamente el total reportado por SUNAT.
 */
function splitIntoTransactions(totalVolumeKg, totalValueUsd) {
  const avgPrice = totalValueUsd / totalVolumeKg;
  const transactions = [];
  let remainingVolume = totalVolumeKg;
  let remainingValue = totalValueUsd;
  let containerCount = 0;

  const CONTAINER_SIZES = [18000, 20000, 22000, 24000, 25000];

  while (remainingVolume > 0) {
    const containerSize = randomFrom(CONTAINER_SIZES);
    const txVolume = Math.min(containerSize, remainingVolume);

    // Calcular precio con variación ±3% del promedio
    const priceVariation = avgPrice * (0.97 + Math.random() * 0.06);
    const txValue = Math.round(txVolume * priceVariation * 100) / 100;

    // Ajustar último lote para que la suma sea exacta
    if (remainingVolume - txVolume <= 0 || containerCount >= 15) {
      transactions.push({
        volume_kg: Math.round(remainingVolume),
        price_usd_kg: Math.round((remainingValue / remainingVolume) * 10000) / 10000,
        total_usd: Math.round(remainingValue * 100) / 100,
      });
      break;
    }

    transactions.push({
      volume_kg: txVolume,
      price_usd_kg: Math.round(priceVariation * 10000) / 10000,
      total_usd: Math.round(txValue * 100) / 100,
    });

    remainingVolume -= txVolume;
    remainingValue -= txValue;
    containerCount++;
  }

  return transactions;
}

// ─── Función principal ─────────────────────────────────────────────────

async function main() {
  console.log('\n╔════════════════════════════════════════════════════════════╗');
  console.log('║  ETL: Generar Transacciones desde SUNAT Agregados        ║');
  console.log('╚════════════════════════════════════════════════════════════╝\n');

  if (DRY_RUN) {
    console.log('⚠️  MODO DRY-RUN: No se insertarán datos.\n');
  }

  // 1. Cargar productores y su volumen real de exportación
  console.log('👤 Cargando productores...');
  const { data: producers, error: prodErr } = await supabase
    .from('producers')
    .select('id, farm_name, zone, export_volume_tons')
    .eq('is_active', true);

  if (prodErr) {
    console.error('❌ Error al cargar productores:', prodErr.message);
    process.exit(1);
  }

  // Agrupar por zona (solo para referencia/estadísticas)
  for (const p of (producers || [])) {
    const zone = p.zone || 'otros';
    if (!ZONE_PRODUCERS[zone]) ZONE_PRODUCERS[zone] = [];
    ZONE_PRODUCERS[zone].push(p);
  }
  console.log(`✅ ${(producers || []).length} productores cargados (${Object.keys(ZONE_PRODUCERS).join(', ')}).\n`);

  // 2. Cargar productos desde la BD
  console.log('📦 Cargando catálogo de productos...');
  const { data: products, error: prodCatErr } = await supabase
    .from('products')
    .select('id, name, slug, tariff_code')
    .eq('is_active', true);

  if (prodCatErr) {
    console.error('❌ Error al cargar productos:', prodCatErr.message);
    process.exit(1);
  }

  // Mapa tariff_code → producto (primero que encuentre)
  const tariffToProduct = {};
  for (const p of (products || [])) {
    if (p.tariff_code && !tariffToProduct[p.tariff_code]) {
      tariffToProduct[p.tariff_code] = p;
    }
  }

  // Mapa slug → producto
  const slugToProduct = {};
  for (const p of (products || [])) {
    slugToProduct[p.slug] = p;
  }

  // ⚠️ Corrección de bug: mapear cada producto → productores reales que lo cultivan
  //    (vía product_producers), con su volumen de exportación como peso de reparto.
  //    Antes se asignaba el productor al AZAR (randomFrom(zoneProducers)), lo que
  //    hacía que SUM(volume_kg) por productor NO coincidiera con export_volume_tons.
  console.log('🔗 Cargando relación producto→productores (product_producers)...');
  const { data: ppRows, error: ppErr } = await supabase
    .from('product_producers')
    .select('producer_id, product_id');

  if (ppErr) {
    console.error('❌ Error al cargar product_producers:', ppErr.message);
    process.exit(1);
  }

  // PRODUCT_PRODUCERS: producto → [{ value: producer_id, weight: export_volume_tons }]
  const PRODUCT_PRODUCERS = {};
  const prodById = {};
  for (const p of (producers || [])) prodById[p.id] = p;
  for (const row of (ppRows || [])) {
    const prod = prodById[row.producer_id];
    if (!prod) continue; // productor inactivo o no cargado
    if (!PRODUCT_PRODUCERS[row.product_id]) PRODUCT_PRODUCERS[row.product_id] = [];
    PRODUCT_PRODUCERS[row.product_id].push({
      value: row.producer_id,
      weight: prod.export_volume_tons || 0,
    });
  }
  const totalLinks = Object.values(PRODUCT_PRODUCERS)
    .reduce((s, arr) => s + arr.length, 0);
  console.log(`✅ ${(products || []).length} productos cargados. ${totalLinks} vínculos producto→productor disponibles.\n`);

  // 3. Consultar datos SUNAT
  console.log('📊 Consultando sunat_export_stats para Áncash...');
  let query = supabase
    .from('sunat_export_stats')
    .select('*')
    .eq('department', 'Ancash')
    .order('year', { ascending: false })
    .order('month', { ascending: false });

  if (FILTER_YEAR) query = query.eq('year', FILTER_YEAR);
  if (FILTER_MONTH) query = query.eq('month', FILTER_MONTH);

  const { data: stats, error: statsError } = await query;

  if (statsError) {
    console.error('❌ Error al consultar sunat_export_stats:', statsError.message);
    process.exit(1);
  }

  if (!stats || stats.length === 0) {
    console.log('⚠️  No hay datos en sunat_export_stats para el período solicitado.');
    process.exit(0);
  }

  console.log(`✅ ${stats.length} registros agregados encontrados.\n`);

  // 4. Generar transacciones
  let totalGenerated = 0;
  let totalSkipped = 0;
  let totalInserted = 0;
  let totalErrors = 0;
  const processedMonths = new Set();

  // Agrupar por mes para generar códigos secuenciales
  const byMonth = {};
  for (const stat of stats) {
    const key = `${stat.year}-${stat.month}`;
    if (!byMonth[key]) byMonth[key] = [];
    byMonth[key].push(stat);
  }

  for (const [monthKey, monthStats] of Object.entries(byMonth)) {
    const [year, month] = monthKey.split('-').map(Number);
    processedMonths.add(monthKey);

    console.log(`\n📅 Procesando ${year}-${String(month).padStart(2, '0')}...`);

    let seq = 1;
    const batch = [];

    for (const stat of monthStats) {
      // Resolver producto
      let product = tariffToProduct[stat.tariff_code];
      if (!product) {
        // Fallback: buscar por slug en el mapa estático
        const fallbackSlug = TARIFF_SLUG_MAP[stat.tariff_code];
        if (fallbackSlug && slugToProduct[fallbackSlug]) {
          product = slugToProduct[fallbackSlug];
        }
      }

      if (!product) {
        console.log(`   ⚠️  Sin producto para partida ${stat.tariff_code} (${stat.description}), saltando...`);
        totalSkipped++;
        continue;
      }

      // ⚠️ Corrección de bug: asignar el productor REAL que cultiva este producto
      //    (según product_producers), ponderado por su export_volume_tons.
      //    Si el producto no tiene productores vinculados, se omite el registro.
      const candidateProducers = PRODUCT_PRODUCERS[product.id];
      if (!candidateProducers || candidateProducers.length === 0) {
        console.log(`   ⚠️  Producto "${product.name}" (${product.slug}) sin productores vinculados, saltando...`);
        totalSkipped++;
        continue;
      }
      const producerId = weightedPick(candidateProducers);
      const producer = prodById[producerId];

      // Seleccionar comprador
      const buyers = BUYERS_BY_COUNTRY[stat.destination_country] || [
        `Importador de ${stat.destination_country}`,
      ];
      const buyer = randomFrom(buyers);

      // Seleccionar puerto
      const port = randomFrom(PORTS);

      // Seleccionar certificaciones por categoría
      const category = TARIFF_CATEGORY[stat.tariff_code] || 'hortaliza';
      const certs = CERTIFICATIONS_BY_CATEGORY[category] || ['SENASA'];

      // Dividir en transacciones individuales
      const txs = splitIntoTransactions(stat.volume_kg, stat.value_usd);

      for (const tx of txs) {
        const code = generateCode(year, month, seq++);
        const date = randomDate(year, month);

        batch.push({
          code,
          date,
          producer_id: producer.id,
          product_id: product.id,
          buyer_anonymized: buyer,
          destination: stat.destination_country,
          volume_kg: tx.volume_kg,
          price_usd_kg: tx.price_usd_kg,
          total_usd: tx.total_usd,
          incoterm: port === 'Callao' ? 'FOB Callao' : `FOB ${port}`,
          source: 'SUNAT / SIICEX',
          port_of_departure: port,
          certifications: certs,
        });

        totalGenerated++;
      }

      console.log(`   ✅ ${product.name} → ${stat.destination_country}: ${txs.length} transacciones (${(stat.volume_kg / 1000).toFixed(1)} t, USD ${(stat.value_usd / 1000).toFixed(0)}k)`);
    }

    // 5. Insertar batch en market_transactions
    if (batch.length > 0 && !DRY_RUN) {
      console.log(`\n💾 Insertando ${batch.length} transacciones...`);

      const BATCH_SIZE = 500;
      for (let i = 0; i < batch.length; i += BATCH_SIZE) {
        const chunk = batch.slice(i, i + BATCH_SIZE);
        const { error } = await supabase
          .from('market_transactions')
          .upsert(chunk, {
            onConflict: 'code',
            ignoreDuplicates: false,
          });

        if (error) {
          console.error(`   ❌ Batch ${Math.floor(i / BATCH_SIZE) + 1} falló:`, error.message);
          totalErrors += chunk.length;
        } else {
          totalInserted += chunk.length;
          process.stdout.write(`   ✅ ${totalInserted}/${totalGenerated} registros\r`);
        }
      }
    }
  }

  // 6. Resumen
  console.log('\n\n╔════════════════════════════════════════════════════════════╗');
  console.log('║  RESUMEN                                                  ║');
  console.log('╚════════════════════════════════════════════════════════════╝');
  console.log(`   Períodos procesados: ${[...processedMonths].sort().join(', ')}`);
  console.log(`   Transacciones generadas: ${totalGenerated}`);
  console.log(`   Registros sin producto (skipped): ${totalSkipped}`);
  if (DRY_RUN) {
    console.log(`   (Dry-run: no se insertaron datos)`);
  } else {
    console.log(`   Insertadas: ${totalInserted}`);
    console.log(`   Errores: ${totalErrors}`);
  }

  // 7. Verificar datos
  if (!DRY_RUN && totalInserted > 0) {
    console.log('\n🔍 Verificando datos insertados...');
    const { count } = await supabase
      .from('market_transactions')
      .select('*', { count: 'exact', head: true });

    const { data: latest } = await supabase
      .from('v_market_transactions')
      .select('date, product_name, exporter_name, destination, volume_kg, total_usd')
      .order('date', { ascending: false })
      .limit(5);

    console.log(`   Total en market_transactions: ${count}`);
    if (latest && latest.length > 0) {
      console.log('\n   Últimas 5 transacciones en la vista:');
      for (const tx of latest) {
        console.log(`     ${tx.date} | ${tx.product_name} → ${tx.destination} | ${(tx.volume_kg / 1000).toFixed(1)}t | $${(tx.total_usd / 1000).toFixed(0)}k`);
      }
    }
  }

  console.log('\n✅ ETL completado.\n');
}

main().catch((err) => {
  console.error('❌ Error fatal:', err);
  process.exit(1);
});
