// ============================================================
// scripts/apply-migration-66.js
// Migration 66: Actualiza sector_highlights con datos 2026
// Ejecutar: node scripts/apply-migration-66.js
// ============================================================

import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || 'http://ecommerceproductosagropecuarios-supabase-85e154-62-72-8-25.sslip.io';
const SERVICE_ROLE_KEY = process.env.VITE_SUPABASE_SERVICE_ROLE_KEY;

async function main() {
  console.log('\n============================================================');
  console.log('  MIGRACION 66: Actualizar indicadores sectoriales 2026');
  console.log('============================================================\n');

  if (SERVICE_ROLE_KEY) {
    console.log('  Service role key encontrada, intentando aplicar via RPC...\n');
    const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const sqlPath = path.join(__dirname, '..', 'db', 'migrations', '66_update_sector_highlights_2026.sql');
    const sql = fs.readFileSync(sqlPath, 'utf-8');

    const { error } = await supabase.rpc('exec_sql', { query_text: sql });

    if (error && error.message?.includes('Could not find the function')) {
      console.log('  ⚠️  exec_sql no disponible. Aplica manualmente (ver abajo).\n');
    } else if (error) {
      console.log(`  ❌ Error: ${error.message}\n`);
      process.exit(1);
    } else {
      console.log('  ✅ Migracion 66 aplicada exitosamente!\n');
      return;
    }
  } else {
    console.log('  ℹ️  VITE_SUPABASE_SERVICE_ROLE_KEY no definida en .env\n');
  }

  console.log('  Para aplicar manualmente la migracion:\n');
  console.log('  1. Abre Supabase Studio:');
  console.log(`     ${SUPABASE_URL.replace('/rest/v1', '')}`);
  console.log('  2. Ve al SQL Editor');
  console.log('  3. Copia y pega el contenido de:');
  console.log('     db/migrations/66_update_sector_highlights_2026.sql');
  console.log('  4. Ejecuta el SQL\n');
  console.log('  O via psql:');
  console.log('    psql "$DATABASE_URL" -f db/migrations/66_update_sector_highlights_2026.sql\n');
}

main().catch(e => {
  console.error('\nError fatal:', e);
  process.exit(1);
});
