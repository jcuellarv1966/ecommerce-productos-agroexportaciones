#!/usr/bin/env node
/**
 * Script para ejecutar los SQL de actualización de market_transactions
 * Conecta directamente a PostgreSQL usando pg (ya en devDependencies)
 *
 * Uso: node db/scripts/run_update_sql.js
 */

import pg from 'pg';
import { readFileSync } from 'fs';
import { config } from 'dotenv';

config();

const { Pool } = pg;

// La URL de Supabase self-hosted: necesitamos la conexión directa a PostgreSQL
// Typical Dokploy Supabase: postgresql://postgres:your-password@db:5432/postgres
// But we need the external URL. Let's try to extract it.

const SUPABASE_URL = process.env.SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY;

if (!SUPABASE_URL || !SERVICE_KEY) {
  console.error('Faltan SUPABASE_URL o SUPABASE_SERVICE_KEY en .env');
  process.exit(1);
}

// Para Supabase self-hosted, intentamos la conexión via REST API
// usando la función exec_sql o directamente via pg

async function executeSQLViaREST(sql) {
  // Supabase self-hosted expone PostgreSQL en el puerto 5432 del contenedor
  // pero necesitamos la URL externa. Intentamos vía la API REST de PostgREST
  // que no soporta DDL. Usamos en su lugar la API de gestión de Supabase.
  
  // Para self-hosted, el SQL Editor usa internamente la conexión directa.
  // Vamos a intentar ejecutar via pg_isready y luego via connection string.
  
  // Intento 1: conexión directa via el dominio sslip.io con puerto expuesto
  const host = new URL(SUPABASE_URL).hostname;
  
  // El puerto de PostgreSQL típicamente es 5432 o 6543 (pooler)
  const possiblePorts = [5432, 6543, 5433];
  
  for (const port of possiblePorts) {
    try {
      const pool = new Pool({
        host: host,
        port: port,
        database: 'postgres',
        user: 'postgres',
        password: SERVICE_KEY, // En self-hosted, la service key puede ser la DB password
        connectionTimeoutMillis: 5000,
        ssl: false,
      });
      
      const client = await pool.connect();
      console.log(`✅ Conexión exitosa a PostgreSQL en ${host}:${port}`);
      const result = await client.query(sql);
      client.release();
      await pool.end();
      return result;
    } catch (err) {
      // Silently try next port
    }
  }
  
  throw new Error(`No se pudo conectar a PostgreSQL en ${host}. Puertos intentados: ${possiblePorts.join(', ')}`);
}

async function main() {
  console.log('🔧 Fase 1: Ejecutando migración 90 (vista v_market_transactions)...');
  
  const sql90 = readFileSync(
    new URL('../../supabase/migrations/90_refresh_v_market_transactions.sql', import.meta.url),
    'utf-8'
  );
  
  try {
    const result = await executeSQLViaREST(sql90);
    console.log('✅ Migración 90 ejecutada correctamente');
    if (result?.rows) {
      for (const row of result.rows) {
        console.log('  ', Object.values(row).join(' | '));
      }
    }
  } catch (err) {
    console.error('❌ Error en migración 90:', err.message);
    console.log('\n📋 Por favor ejecuta manualmente el SQL en el SQL Editor de Supabase:');
    console.log('   Archivo: supabase/migrations/90_refresh_v_market_transactions.sql');
    process.exit(1);
  }
  
  console.log('\n🔧 Fase 2: Ejecutando historical_seed_2022_2026.sql...');
  
  const sqlHistorical = readFileSync(
    new URL('../scripts/historical_seed_2022_2026.sql', import.meta.url),
    'utf-8'
  );
  
  try {
    const result = await executeSQLViaREST(sqlHistorical);
    console.log('✅ Datos históricos SUNAT insertados correctamente');
  } catch (err) {
    console.error('❌ Error en seed histórico:', err.message);
    console.log('\n📋 Por favor ejecuta manualmente:');
    console.log('   Archivo: db/scripts/historical_seed_2022_2026.sql');
    process.exit(1);
  }
  
  console.log('\n✅ Fases SQL completadas. Ahora ejecuta:');
  console.log('   npm run etl:transactions -- --year=2026');
}

main().catch(console.error);
