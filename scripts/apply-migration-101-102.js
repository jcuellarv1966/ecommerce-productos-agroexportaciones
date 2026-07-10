#!/usr/bin/env node
/**
 * Aplicar Migraciones 101 y 102
 * ─────────────────────────────────
 * Crea las tablas modernas de órdenes, pagos, documentos, notificaciones
 * y los triggers de notificación automática.
 *
 * Uso:
 *   node scripts/apply-migration-101-102.js
 *
 * Requiere:
 *   - Variables de entorno: SUPABASE_URL, SUPABASE_SERVICE_KEY
 *   - Conexión directa a PostgreSQL (opcional: psql o pg module)
 *
 * Estrategia:
 *   1. Intenta conectar vía pg (PostgreSQL directo)
 *   2. Si falla, muestra el SQL para ejecutar manualmente en Supabase SQL Editor
 */

import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { config } from 'dotenv';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');

// Cargar .env
config({ path: resolve(root, '.env') });

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY;

const ok  = (msg) => console.log(`  ✅ ${msg}`);
const warn = (msg) => console.log(`  ⚠️  ${msg}`);
const err  = (msg, e) => console.log(`  ❌ ${msg}: ${e?.message || e}`);
const sep  = (title) => console.log(`\n${'─'.repeat(60)}\n  ${title}\n${'─'.repeat(60)}`);

const MIGRATIONS = [
  { number: 101, file: 'db/migrations/101_create_orders_modern.sql', name: 'Tablas modernas de Órdenes y Exportación' },
  { number: 102, file: 'db/migrations/102_create_notification_triggers.sql', name: 'Triggers de Notificaciones Automáticas' },
];

async function tryDirectPg(sql, migrationNumber) {
  try {
    const { default: pg } = await import('pg');
    // Extraer host del SUPABASE_URL
    const url = new URL(SUPABASE_URL);
    const host = url.hostname;

    const pool = new pg.Pool({
      host,
      port: 5432,
      user: 'postgres',
      password: SERVICE_KEY,
      database: 'postgres',
      connectionTimeoutMillis: 5000,
    });

    await pool.query(sql);
    await pool.end();
    return true;
  } catch (e) {
    if (e.message?.includes('Tenant or user not found') || e.code === 'ECONNREFUSED') {
      return false;
    }
    throw e;
  }
}

async function tryExecSql(sql) {
  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/exec_sql`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': SERVICE_KEY,
        'Authorization': `Bearer ${SERVICE_KEY}`,
      },
      body: JSON.stringify({ sql }),
    });
    return response.ok;
  } catch {
    return false;
  }
}

async function main() {
  console.log('🌱 Migraciones 101-102: Módulo de Pedidos y Exportación');
  console.log('='.repeat(60));

  let connectionMethod = null;

  // Intentar conexión directa a PostgreSQL
  sep('PROBANDO CONEXIÓN A BASE DE DATOS');
  try {
    const { default: pg } = await import('pg');
    const url = new URL(SUPABASE_URL);
    const host = url.hostname;

    const pool = new pg.Pool({
      host,
      port: 5432,
      user: 'postgres',
      password: SERVICE_KEY,
      database: 'postgres',
      connectionTimeoutMillis: 5000,
    });

    await pool.query('SELECT 1');
    await pool.end();
    connectionMethod = 'pg';
    ok('Conexión directa a PostgreSQL establecida');
  } catch (e) {
    warn(`Conexión directa no disponible: ${e.message}`);
    warn('Se mostrará el SQL para ejecución manual.');
  }

  for (const migration of MIGRATIONS) {
    sep(`MIGRACIÓN ${migration.number}: ${migration.name}`);
    const filePath = resolve(root, migration.file);
    const sql = readFileSync(filePath, 'utf-8');

    if (connectionMethod === 'pg') {
      try {
        const { default: pg } = await import('pg');
        const url = new URL(SUPABASE_URL);
        const host = url.hostname;

        const pool = new pg.Pool({
          host,
          port: 5432,
          user: 'postgres',
          password: SERVICE_KEY,
          database: 'postgres',
          connectionTimeoutMillis: 10000,
        });

        await pool.query(sql);
        await pool.end();
        ok(`Migración ${migration.number} aplicada exitosamente`);
      } catch (e) {
        err(`Error al aplicar migración ${migration.number}`, e);
        warn('Ejecuta el SQL manualmente (ver abajo).');
        connectionMethod = null;
      }
    }

    if (!connectionMethod) {
      warn(`\nPara aplicar la migración ${migration.number} manualmente:`);
      warn(`1. Abre el SQL Editor en ${SUPABASE_URL}:3000`);
      warn(`2. Copia y pega el contenido de:`);
      warn(`   ${migration.file}`);
      warn(`3. Ejecuta el script completo.`);
      console.log('');
      console.log('O ejecuta via psql (si tienes acceso):');
      console.log(`  psql -h <host> -U postgres -d postgres -f ${migration.file}`);
    }
  }

  // Instrucciones finales
  sep('POST-INSTALACIÓN');
  console.log('\nDespués de aplicar las migraciones, ejecuta en el SQL Editor:');
  console.log('');
  console.log('  ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;');
  console.log('  ALTER PUBLICATION supabase_realtime ADD TABLE public.orders;');
  console.log('');
  console.log('Esto habilita Supabase Realtime para notificaciones en vivo.');

  console.log('\n✓ Proceso completado.\n');
}

main().catch(e => {
  console.error('\n💥 Error fatal:', e);
  process.exit(1);
});
