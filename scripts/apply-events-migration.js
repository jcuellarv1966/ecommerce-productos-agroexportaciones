// ============================================================
// scripts/apply-events-migration.js
// Aplica las políticas RLS para que el admin pueda CRUD eventos.
// Ejecutar: node scripts/apply-events-migration.js
// ============================================================
import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || 'http://ecommerceproductosagropecuarios-supabase-85e154-62-72-8-25.sslip.io';
const SERVICE_ROLE_KEY = process.env.VITE_SUPABASE_SERVICE_ROLE_KEY;

if (!SERVICE_ROLE_KEY) {
  console.error('❌ Necesitas VITE_SUPABASE_SERVICE_ROLE_KEY en .env');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function applyMigration() {
  console.log('📦 Aplicando migración RLS para eventos...\n');

  const sqlPath = path.join(__dirname, '..', 'supabase', 'migrations', 'allow_admin_events_crud.sql');
  const sql = fs.readFileSync(sqlPath, 'utf-8');

  // Ejecutar la migración usando la función exec_sql o SQL directo
  const { error } = await supabase.rpc('exec_sql', { query_text: sql });

  if (error && error.message?.includes('Could not find the function')) {
    // Si no existe exec_sql, intentar via raw query (service_role bypass RLS)
    console.log('⚠️  No se encontró exec_sql. Intentando via REST API...\n');
    console.log('❌ No se puede aplicar DDL via REST API.');
    console.log('\nPara aplicar la migración manualmente:');
    console.log('───────────────────────────────────────────────────────');
    console.log('1. Accede al SQL Editor de Supabase Studio');
    console.log('2. Copia y pega el contenido de:');
    console.log('   supabase/migrations/allow_admin_events_crud.sql');
    console.log('3. Ejecuta el SQL\n');
    console.log('O usa psql:');
    console.log('  psql "$DATABASE_URL" -f supabase/migrations/allow_admin_events_crud.sql');
    return;
  }

  if (error) {
    console.error('❌ Error al aplicar migración:', error.message);
    return;
  }

  console.log('✅ Migración aplicada exitosamente');
  console.log('✅ Admin CRUD para eventos habilitado');
}

applyMigration().catch(e => console.error('💥 Error:', e));
