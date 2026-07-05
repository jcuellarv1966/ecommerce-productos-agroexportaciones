#!/usr/bin/env node
/**
 * ETL: Cargar estadísticas de exportación SUNAT a Supabase
 * =========================================================
 *
 * Fuente: SUNAT / SIICEX — Estadísticas de Comercio Exterior
 *   https://www.sunat.gob.pe/estad-comExt/exporta/operaciones/
 *
 * Formato esperado del CSV (separado por ;):
 *   Año;Mes;Partida;Descripción;País;Departamento;PesoNeto(kg);ValorFOB(USD)
 *
 * Uso:
 *   node db/scripts/etl_sunat_data.js <ruta-al-csv> [--dry-run]
 *
 * Ejemplo:
 *   node db/scripts/etl_sunat_data.js ./data/sunat-export-2026-03.csv
 *   node db/scripts/etl_sunat_data.js ./data/sunat-export-2026-03.csv --dry-run
 *
 * Requisitos:
 *   - Supabase URL y Service Role Key en variables de entorno:
 *     SUPABASE_URL=https://xxxx.supabase.co
 *     SUPABASE_SERVICE_KEY=eyJhbGciOiJIUzI1NiIs...
 *
 * Instalación de dependencias:
 *   npm install @supabase/supabase-js csv-parse
 */

import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';
import { createHash } from 'crypto';
import { parse } from 'csv-parse/sync';

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
  console.error('Error: Debe definir SUPABASE_URL y SUPABASE_SERVICE_KEY');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);
const csvPath = process.argv[2];
const dryRun = process.argv.includes('--dry-run');

if (!csvPath) {
  console.error('Error: Debe especificar la ruta al archivo CSV');
  console.error('Uso: node etl_sunat_data.js <ruta-csv> [--dry-run]');
  process.exit(1);
}

/**
 * Genera un hash único para evitar duplicados
 */
function hash(row) {
  const raw = `${row.Año}|${row.Mes}|${row.Partida}|${row.País}|${row.Departamento}`;
  return createHash('md5').update(raw).digest('hex');
}

/**
 * Transforma una fila del CSV al formato de sunat_export_stats
 */
function transform(row) {
  const volumeKg = parseFloat(String(row.PesoNeto || '0').replace(',', ''));
  const valueUsd = parseFloat(String(row.ValorFOB || '0').replace(',', ''));
  const avgPrice = volumeKg > 0 ? valueUsd / volumeKg : null;

  return {
    year: parseInt(row.Año, 10),
    month: parseInt(row.Mes, 10),
    tariff_code: String(row.Partida || '').padStart(10, '0'),
    description: (row.Descripción || '').trim(),
    destination_country: (row.País || '').trim(),
    department: (row.Departamento || '').trim(),
    volume_kg: volumeKg,
    value_usd: valueUsd,
    avg_price_usd_kg: avgPrice ? Math.round(avgPrice * 10000) / 10000 : null,
    source: 'SUNAT / SIICEX',
    data_hash: hash(row),
  };
}

async function main() {
  console.log(`\n📂 Leyendo: ${csvPath}`);
  const raw = readFileSync(csvPath, 'utf-8');

  // Parsear CSV (formato SUNAT: separado por ;)
  let records;
  try {
    records = parse(raw, {
      columns: true,
      delimiter: [';', ','],
      skip_empty_lines: true,
      relax_column_count: true,
    });
  } catch (err) {
    console.error('Error al parsear CSV:', err.message);
    process.exit(1);
  }

  console.log(`📄 Total registros en CSV: ${records.length}`);

  // Filtrar solo Áncash
  const ancash = records.filter(r => {
    const dept = (r.Departamento || '').toLowerCase().trim();
    return dept === 'ancash' || dept === 'áncash';
  });

  console.log(`📍 Registros de Áncash: ${ancash.length}`);

  if (ancash.length === 0) {
    console.log('⚠️  No hay registros de Áncash. Verifique que el CSV tenga columna "Departamento".');
    console.log('   Columnas detectadas:', Object.keys(records[0] || {}).join(', '));
    process.exit(0);
  }

  // Transformar
  const transformed = ancash.map(transform);

  // Validar
  const valid = transformed.filter(r =>
    r.year >= 2020 && r.year <= 2030 &&
    r.month >= 1 && r.month <= 12 &&
    r.tariff_code.length >= 6 &&
    r.volume_kg > 0 &&
    r.value_usd > 0
  );

  console.log(`✅ Registros válidos: ${valid.length}`);
  console.log(`❌ Registros inválidos: ${transformed.length - valid.length}`);

  if (valid.length === 0) {
    console.log('⚠️  No hay registros válidos para insertar.');
    process.exit(0);
  }

  // Resumen
  const totalVolume = valid.reduce((s, r) => s + r.volume_kg, 0);
  const totalValue = valid.reduce((s, r) => s + r.value_usd, 0);
  const countries = [...new Set(valid.map(r => r.destination_country))];

  console.log(`\n📊 Resumen:`);
  console.log(`   Volumen total: ${(totalVolume / 1000).toFixed(0)} t`);
  console.log(`   Valor total:   USD ${(totalValue / 1000000).toFixed(2)} M`);
  console.log(`   Países:        ${countries.join(', ')}`);
  console.log(`   Período:       ${valid[0].year}-${String(valid[0].month).padStart(2, '0')}`);
  console.log(`   Partidas:      ${[...new Set(valid.map(r => r.tariff_code))].join(', ')}`);

  if (dryRun) {
    console.log('\n🏁 Dry-run: no se insertaron datos.');
    console.log(`   Para insertar, ejecute sin --dry-run`);
    process.exit(0);
  }

  // Insertar en batches de 500 (upsert por unique constraint)
  const BATCH_SIZE = 500;
  let inserted = 0;
  let errors = 0;

  console.log(`\n💾 Insertando ${valid.length} registros en batches de ${BATCH_SIZE}...`);

  for (let i = 0; i < valid.length; i += BATCH_SIZE) {
    const batch = valid.slice(i, i + BATCH_SIZE);
    const { error } = await supabase
      .from('sunat_export_stats')
      .upsert(batch, {
        onConflict: 'year,month,tariff_code,destination_country,department',
        ignoreDuplicates: false,
      });

    if (error) {
      console.error(`   ❌ Batch ${i / BATCH_SIZE + 1} falló:`, error.message);
      errors += batch.length;
    } else {
      inserted += batch.length;
      process.stdout.write(`   ✅ ${inserted}/${valid.length} registros\r`);
    }
  }

  console.log(`\n\n✅ Carga completada: ${inserted} insertados, ${errors} errores.`);

  // Refrescar vista materializada para que incluya los nuevos datos
  console.log('\n🔄 Refrescando vista materializada...');
  const { error: refreshError } = await supabase
    .rpc('refresh_mv_monthly_export_summary');
  if (refreshError) {
    console.warn('⚠️ No se pudo refrescar la MV. Ejecute manualmente: REFRESH MATERIALIZED VIEW CONCURRENTLY public.mv_monthly_export_summary;');
    console.warn('   Error:', refreshError.message);
  } else {
    console.log('✅ Vista materializada refrescada');
  }

  // Verificar
  const { data: verify, error: verifyError } = await supabase
    .from('sunat_export_stats')
    .select('year, month, tariff_code, destination_country, volume_kg, value_usd', { count: 'exact' })
    .eq('department', 'Ancash')
    .eq('year', valid[0].year)
    .eq('month', valid[0].month);

  if (verifyError) {
    console.error('Error al verificar:', verifyError.message);
  } else {
    const totalV = verify.reduce((s, r) => s + r.value_usd, 0);
    console.log(`\n🔍 Verificación en BD: ${verify.length} registros para ${valid[0].year}-${valid[0].month}`);
    console.log(`   Valor FOB total: USD ${(totalV / 1000000).toFixed(2)} M`);
  }
}

main().catch(console.error);
