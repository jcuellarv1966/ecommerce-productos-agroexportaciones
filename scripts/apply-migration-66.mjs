// ============================================================
// scripts/apply-migration-66.mjs
// Migration 66: Actualiza sector_highlights con datos 2026
// Ejecutar: node scripts/apply-migration-66.mjs
// ============================================================

import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function loadEnv() {
  const envPath = path.join(__dirname, '..', '.env');
  const envContent = fs.readFileSync(envPath, 'utf-8');
  const vars = {};
  envContent.split('\n').forEach(line => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) return;
    vars[trimmed.slice(0, eqIdx).trim()] = trimmed.slice(eqIdx + 1).trim();
  });
  return vars;
}

const env = loadEnv();
const SUPABASE_URL = env.VITE_SUPABASE_URL || 'http://ecommerceproductosagropecuarios-supabase-85e154-62-72-8-25.sslip.io';
const ANON_KEY = env.VITE_SUPABASE_ANON_KEY;

async function main() {
  if (!ANON_KEY) {
    console.error('❌ VITE_SUPABASE_ANON_KEY no definida en .env');
    process.exit(1);
  }

  const supabase = createClient(SUPABASE_URL, ANON_KEY);

  console.log('\n============================================================');
  console.log('  MIGRACION 66: Actualizar indicadores sectoriales 2026');
  console.log('============================================================\n');

  // 1. Eliminar filas corruptas (year=2026 con value null)
  const { error: e1 } = await supabase
    .from('sector_highlights')
    .delete()
    .eq('year', 2026)
    .is('value', 'null');
  if (e1 && !e1.message?.includes('0 rows')) {
    console.log('  ⚠️  No se pudo eliminar filas corruptas:', e1.message);
  } else {
    console.log('  ✅ Filas corruptas eliminadas');
  }

  // 2. Desactivar highlights < 2025
  const { error: e2 } = await supabase
    .from('sector_highlights')
    .update({ is_active: false, updated_at: new Date().toISOString() })
    .eq('is_active', true)
    .lt('year', 2025);
  if (e2) {
    console.log('  ⚠️  No se pudo desactivar registros antiguos:', e2.message);
  } else {
    console.log('  ✅ Highlights < 2025 desactivados');
  }

  // 3. Verificar estado actual
  console.log('\n  --- Estado actual (con anon key) ---');
  const { data, error: e3 } = await supabase
    .from('sector_highlights')
    .select('id, year, title, value, unit, growth, is_active')
    .eq('is_active', true)
    .order('year', { ascending: false });
  if (e3) {
    console.log('  Error al verificar:', e3.message);
  } else if (data) {
    data.forEach(r => console.log(`  ${r.year} | ${String(r.value ?? 'null').padStart(8)} ${r.unit ?? ''} | ${(r.title ?? '?').slice(0, 65)}`));
  }

  console.log('\n  ⚠️  Los INSERT requieren service_role_key o SQL Editor.');
  console.log('  Para completar la migracion, ejecuta el SQL en Supabase Studio:\n');
  console.log('  > db/migrations/66_update_sector_highlights_2026.sql\n');
  console.log('  O via psql:\n');
  console.log('  > psql "$DATABASE_URL" -f db/migrations/66_update_sector_highlights_2026.sql\n');
  console.log('  Mientras tanto, el frontend ya no mostrara nulls gracias al filtro .not("value", "is", null)');
  console.log('  y mostrara el highlight de 2025 como fallback.\n');
}

main().catch(e => { console.error('Fatal:', e); process.exit(1); });
