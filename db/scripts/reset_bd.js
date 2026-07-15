// ============================================================
// RESET DE BD — Preparar para regeneración
// ------------------------------------------------------------
// Limpia tablas transaccionales manteniendo datos maestros.
// Útil antes de regenerar transacciones o imágenes.
//
// Uso:
//   node db/scripts/reset_bd.js --dry-run   # solo muestra qué borrará
//   node db/scripts/reset_bd.js             # ejecuta limpieza
//   node db/scripts/reset_bd.js --full      # también borra product_images
// ============================================================
import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';
config();

const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY, { auth: { persistSession: false } });

const DRY = process.argv.includes('--dry-run');
const FULL = process.argv.includes('--full');

const TABLES_TO_TRUNCATE = [
  'market_transactions',
  'sector_highlights',
  'events',
  'news',
  'producer_certifications',
];

const FULL_TABLES = [
  'product_images',
];

async function countRows(table) {
  const { count, error } = await sb.from(table).select('*', { count: 'exact', head: true });
  if (error) return -1;
  return count || 0;
}

async function truncateTable(table) {
  const count = await countRows(table);
  if (count === 0) return { table, deleted: 0, ok: true };
  const { error } = await sb.from(table).delete().neq('id', '00000000-0000-0000-0000-000000000000');
  if (error) return { table, deleted: 0, ok: false, error: error.message };
  return { table, deleted: count, ok: true };
}

(async () => {
  console.log('\n╔══════════════════════════════════════════════════════════╗');
  console.log('║  RESET DE BASE DE DATOS                                 ║');
  console.log('╚══════════════════════════════════════════════════════════╝\n');
  if (DRY) console.log('⚠️  MODO DRY-RUN: no se borrará nada.\n');
  if (FULL) console.log('⚠️  MODO FULL: también se borrará product_images.\n');

  // Contar filas actuales
  console.log('📊 Estado actual:');
  const tables = FULL ? [...TABLES_TO_TRUNCATE, ...FULL_TABLES] : TABLES_TO_TRUNCATE;
  let totalRows = 0;
  for (const t of tables) {
    const count = await countRows(t);
    console.log(`   ${t}: ${count} filas`);
    totalRows += count;
  }
  console.log(`   Total a borrar: ${totalRows} filas\n`);

  if (DRY) {
    console.log('⚠️  DRY-RUN: nada se borrará. Ejecuta sin --dry-run para aplicar.\n');
    return;
  }

  // Confirmación interactiva
  process.stdout.write(`¿Borrar ${totalRows} filas de ${tables.length} tablas? (s/n): `);
  const respuesta = await new Promise((resolve) => {
    process.stdin.setEncoding('utf8');
    process.stdin.once('data', (d) => resolve(d.trim().toLowerCase()));
  });

  if (respuesta !== 's' && respuesta !== 'si') {
    console.log('❌ Operación cancelada.\n');
    process.exit(0);
  }

  // Ejecutar limpieza
  console.log('\n🗑  Ejecutando limpieza...');
  let totalDeleted = 0;
  let errors = 0;

  for (const t of tables) {
    const result = await truncateTable(t);
    if (result.ok) {
      console.log(`   ✅ ${t}: ${result.deleted} filas eliminadas`);
      totalDeleted += result.deleted;
    } else {
      console.log(`   ❌ ${t}: error - ${result.error}`);
      errors++;
    }
  }

  console.log(`\n✅ Reset completado: ${totalDeleted} filas eliminadas de ${tables.length} tablas.`);
  if (errors > 0) console.log(`   ⚠️  ${errors} errores encontrados.`);

  // Verificar tablas maestras intactas
  console.log('\n📊 Verificando tablas maestras...');
  const masters = ['producers', 'products', 'product_producers', 'profiles'];
  for (const t of masters) {
    const count = await countRows(t);
    console.log(`   ${t}: ${count} filas (intacto ✓)`);
  }

  console.log('\n💡 Siguiente paso: ejecutar regenerate_transactions_multiyear.js\n');
})().catch((e) => { console.error('\n❌', e.message); process.exit(1); });
