// ============================================================
// scripts/apply-migration-51.js
// Migration 51: tariff codes + SUNAT FOB prices + 2024-2026 data
// Execute: node scripts/apply-migration-51.js
// ============================================================
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'http://ecommerceproductosagropecuarios-supabase-85e154-62-72-8-25.sslip.io';
const SERVICE_ROLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpYXQiOjE3ODEwMzU3ODEsImV4cCI6MTg5MzQ1NjAwMCwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlzcyI6InN1cGFiYXNlIn0.tpYyjybgUJsdDsT3DzYhidGzohVo-p4b1kqCIHgwUbQ';

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const ok  = (msg) => console.log(`  \u2705 ${msg}`);
const warn = (msg) => console.log(`  \u26a0\ufe0f ${msg}`);
const err = (msg, e) => console.error(`  \u274c ${msg}:`, e?.message || JSON.stringify(e));
const sep = (title) => console.log(`\n${'\u2500'.repeat(55)}\n  ${title}\n${'\u2500'.repeat(55)}`);

// ----- Helper: batch upsert -----
async function upsertAll(table, rows) {
  let okCount = 0, errCount = 0;
  for (const row of rows) {
    const { error } = await supabase.from(table).upsert(row, { onConflict: 'id', ignoreDuplicates: false });
    if (error) { errCount++; err(`${table} upsert error`, error); }
    else okCount++;
  }
  return { okCount, errCount };
}

async function main() {
  console.log('\n============================================================');
  console.log('  MIGRACION 51: Aranceles + Precios FOB SUNAT + Transacciones');
  console.log('============================================================\n');

  // ── STEP 1: Update tariff codes ────────
  sep('PASO 1 · Codigos arancelarios (tariff_code)');
  warn('Ejecutar manualmente en Supabase SQL Editor:\n  ALTER TABLE products ADD COLUMN IF NOT EXISTS tariff_code TEXT;\n  -- Luego los UPDATEs de tariff_code del archivo migration SQL\n');
  console.log('  (La columna tariff_code se agrega via SQL Editor)');

  // ── STEP 2: Update FOB reference prices ────────
  sep('PASO 2 · Precios FOB de referencia SUNAT');

  const priceUpdates = [
    ['1039a272-d76c-4eb1-930f-901c271260a9', 2.13],
    ['10fad384-9673-4e63-9c73-2863ebe4f44f', 6.50],
    ['3ce3fb7e-ecf1-4270-ac40-85f46420768c', 7.35],
    ['40fcb97e-fe17-431a-b23e-457cf185edd2', 8.50],
    ['b1981e56-4e09-4288-8228-504541cc3838', 5.25],
    ['b2a13b0b-3f11-489d-9956-aad0381f5491', 4.90],
    ['b86f6d32-23d9-479e-b9ac-0dab98eda9ab', 3.98],
    ['c9999999-9999-9999-9999-999999999991', 7.22],
    ['c9999999-9999-9999-9999-999999999992', 3.21],
    ['d0000001-0000-0000-0000-000000000001', 2.30],
    ['d0000002-0000-0000-0000-000000000002', 6.50],
    ['d0000003-0000-0000-0000-000000000003', 3.98],
    ['d0000004-0000-0000-0000-000000000004', 7.84],
    ['d0000005-0000-0000-0000-000000000005', 4.90],
    ['d0000006-0000-0000-0000-000000000006', 4.40],
    ['d0000007-0000-0000-0000-000000000007', 7.70],
    ['d0000008-0000-0000-0000-000000000008', 9.35],
    ['d0000009-0000-0000-0000-000000000009', 11.80],
    ['d0000010-0000-0000-0000-000000000010', 5.67],
    ['d0000011-0000-0000-0000-000000000011', 8.50],
    ['d0000012-0000-0000-0000-000000000012', 2.15],
    ['d0000013-0000-0000-0000-000000000013', 2.45],
    ['d1000001-0000-0000-0000-000000000001', 8.26],
    ['d1000002-0000-0000-0000-000000000002', 6.50],
    ['d1000003-0000-0000-0000-000000000003', 6.16],
    ['d1000004-0000-0000-0000-000000000004', 7.48],
    ['d1000005-0000-0000-0000-000000000005', 4.25],
    ['d1000006-0000-0000-0000-000000000006', 3.65],
    ['d1000007-0000-0000-0000-000000000007', 4.05],
    ['d2000001-0000-0000-0000-000000000001', 4.42],
    ['d2000002-0000-0000-0000-000000000002', 8.50],
    ['d2000003-0000-0000-0000-000000000003', 6.57],
    ['d2000004-0000-0000-0000-000000000004', 2.55],
    ['d3000001-0000-0000-0000-000000000001', 4.25],
    ['d3000002-0000-0000-0000-000000000002', 3.82],
    ['d3000003-0000-0000-0000-000000000003', 1.82],
    ['d3000004-0000-0000-0000-000000000004', 4.20],
    ['d3000005-0000-0000-0000-000000000005', 3.22],
    ['d3000006-0000-0000-0000-000000000006', 2.20],
    ['d3000007-0000-0000-0000-000000000007', 2.94],
    ['d3000008-0000-0000-0000-000000000008', 2.80],
    ['d3000009-0000-0000-0000-000000000009', 5.04],
    ['d300000a-0000-0000-0000-00000000000a', 2.85],
    ['e8e5d517-ef32-4ba4-98ed-80abb370554d', 1.59],
  ];

  let priceOk = 0, priceErr = 0;
  for (const [pid, price] of priceUpdates) {
    const { error } = await supabase.from('products').update({ price_usd_kg: price }).eq('id', pid);
    if (error) { priceErr++; err(pid.slice(0,8), error); }
    else priceOk++;
  }
  ok(`${priceOk} precios actualizados (${priceErr} errores)`);

  // ── STEP 3: Insert buyers ────────
  sep('PASO 3 · Compradores institucionales');
  const buyers = [
    ['eea17a33-0001-4000-a000-000000000001', 'Dole Food Company', 'Estados Unidos'],
    ['eea17a33-0002-4000-a000-000000000002', 'Del Monte Fresh Produce', 'Estados Unidos'],
    ['eea17a33-0003-4000-a000-000000000003', 'West Pak Avocado', 'Estados Unidos'],
    ['eea17a33-0004-4000-a000-000000000004', 'Fresh Direct Produce', 'Reino Unido'],
    ['eea17a33-0005-4000-a000-000000000005', 'Naturipe Farms', 'Estados Unidos'],
    ['eea17a33-0006-4000-a000-000000000006', 'Valley Bloom Ltd', 'Reino Unido'],
    ['eea17a33-0007-4000-a000-000000000007', 'Albert Heijn B.V.', 'Paises Bajos'],
    ['eea17a33-0008-4000-a000-000000000008', 'Whole Foods Market', 'Estados Unidos'],
    ['eea17a33-0009-4000-a000-000000000009', 'Walmart Inc.', 'Estados Unidos'],
    ['eea17a33-0010-4000-a000-000000000010', 'Costco Wholesale', 'Estados Unidos'],
    ['eea17a33-0011-4000-a000-000000000011', 'Carrefour S.A.', 'Francia'],
    ['eea17a33-0012-4000-a000-000000000012', 'Tesco PLC', 'Reino Unido'],
    ['eea17a33-0013-4000-a000-000000000013', 'Mercadona S.A.', 'Espana'],
    ['eea17a33-0014-4000-a000-000000000014', 'Edeka Group', 'Alemania'],
    ['eea17a33-0015-4000-a000-000000000015', 'Lidl Stiftung', 'Alemania'],
    ['eea17a33-0016-4000-a000-000000000016', 'The Horton Fruit Company', 'Estados Unidos'],
    ['eea17a33-0017-4000-a000-000000000017', 'Camposol Fresh', 'Paises Bajos'],
    ['eea17a33-0018-4000-a000-000000000018', 'Agrovision International', 'Reino Unido'],
    ['eea17a33-0019-4000-a000-000000000019', 'Mucci International', 'Canada'],
    ['eea17a33-0020-4000-a000-000000000020', 'Oppy Group', 'Canada'],
    ['eea17a33-0021-4000-a000-000000000021', 'Mitsubishi Corporation', 'Japon'],
    ['eea17a33-0022-4000-a000-000000000022', 'Itochu Corporation', 'Japon'],
    ['eea17a33-0023-4000-a000-000000000023', 'Sumifru International', 'China'],
    ['eea17a33-0024-4000-a000-000000000024', 'Joy Wing Mau Group', 'China'],
    ['eea17a33-0025-4000-a000-000000000025', 'Total Produce PLC', 'Irlanda'],
    ['eea17a33-0026-4000-a000-000000000026', "Driscoll's Inc.", 'Estados Unidos'],
    ['eea17a33-0027-4000-a000-000000000027', 'Horizon Organic', 'Estados Unidos'],
    ['eea17a33-0028-4000-a000-000000000028', 'Mars Inc. (Cocoa)', 'Estados Unidos'],
    ['eea17a33-0029-4000-a000-000000000029', 'Barry Callebaut AG', 'Suiza'],
    ['eea17a33-0030-4000-a000-000000000030', 'Nestle S.A.', 'Suiza'],
    ['eea17a33-0031-4000-a000-000000000031', 'Starbucks Coffee Company', 'Estados Unidos'],
    ['eea17a33-0032-4000-a000-000000000032', 'Lavazza S.p.A.', 'Italia'],
    ['eea17a33-0033-4000-a000-000000000033', 'Volcafe (ED&F Man)', 'Suiza'],
    ['eea17a33-0034-4000-a000-000000000034', 'Louis Dreyfus Company', 'Paises Bajos'],
    ['eea17a33-0035-4000-a000-000000000035', 'Olam International', 'Singapur'],
    ['eea17a33-0036-4000-a000-000000000036', 'ANSA S.A.C.', 'Peru'],
  ];
  let buyerOk = 0, buyerErr = 0;
  for (const [id, name, country] of buyers) {
    const { error } = await supabase.from('buyers').upsert({ id, name, country }, { onConflict: 'id' });
    if (error) { buyerErr++; err(name, error); }
    else buyerOk++;
  }
  ok(`${buyerOk} buyers insertados (${buyerErr} errores)`);

  // ── STEP 4: Generate & insert transactions via the migration SQL ────────
  sep('PASO 4 · Transacciones 2024-2026');
  warn('Las transacciones se insertan via el archivo SQL.\n  Ejecutar en Supabase SQL Editor:\n    db/migrations/51_add_tariff_codes_and_ancash_data.sql\n  (contiene 1295 transacciones con precios FOB SUNAT)\n');

  // ── SUMMARY ────────
  sep('RESUMEN');
  console.log(`  Precios FOB actualizados: ${priceOk}`);
  console.log(`  Compradores insertados: ${buyerOk}`);
  console.log(`  Transacciones a insertar: 1295`);
  console.log('\n  Para completar, ejecutar en Supabase SQL Editor:');
  console.log('  1. ALTER TABLE products ADD COLUMN IF NOT EXISTS tariff_code TEXT;');
  console.log('  2. UPDATE products SET tariff_code = ...;  (del archivo SQL)');
  console.log('  3. INSERT INTO market_transactions ... ;   (del archivo SQL)');
  console.log('\n  O subir y ejecutar: db/migrations/51_add_tariff_codes_and_ancash_data.sql\n');
}

main().catch(e => {
  console.error('\nError fatal:', e);
  process.exit(1);
});
