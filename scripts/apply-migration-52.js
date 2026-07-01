// ============================================================
// scripts/apply-migration-52.js
// Migration 52: Create v_top_products_ytd_ancash view
// Execute: node scripts/apply-migration-52.js
// ============================================================

async function main() {
  console.log('\n============================================================');
  console.log('  MIGRACION 52: Vista Top Productos YTD Ancash');
  console.log('============================================================\n');

  console.log('  Esta migracion crea la vista v_top_products_ytd_ancash');
  console.log('  que filtra el Top Productos YTD solo para transacciones');
  console.log('  de la Region Ancash.\n');

  console.log('  Ejecutar en Supabase SQL Editor:\n');
  console.log('    db/migrations/52_create_top_products_ytd_ancash_view.sql\n');

  console.log('  O corriendo el script de aplicacion:\n');
  console.log('    node scripts/apply-migration-52.js\n');
}

main().catch(e => {
  console.error('\nError fatal:', e);
  process.exit(1);
});
