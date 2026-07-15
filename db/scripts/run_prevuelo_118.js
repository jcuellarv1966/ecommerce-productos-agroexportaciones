// Script de SOLO LECTURA: ejecuta la query pre-vuelo de la migración 118
// usando SUPABASE_SERVICE_KEY del .env. No inserta/actualiza nada.
import pg from 'pg';
import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';

config();

const SUPABASE_URL = process.env.SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY;

if (!SUPABASE_URL || !SERVICE_KEY) {
  console.error('Faltan SUPABASE_URL o SUPABASE_SERVICE_KEY en .env');
  process.exit(1);
}

const SQL = `
SELECT
  pr.farm_name,
  p.export_volume_tons                              AS kpi_tons,
  ROUND(SUM(mt.volume_kg)/1000.0, 1)               AS historial_actual_tons,
  COUNT(mt.id)                                      AS n_tx,
  ROUND((p.export_volume_tons*1000.0)/SUM(mt.volume_kg), 2) AS factor_escala,
  ROUND((p.export_volume_tons*1000.0)/COUNT(mt.id)/1000.0, 1) AS tons_prom_por_tx_resultante
FROM public.producers p
JOIN public.profiles pr ON pr.id = p.profile_id
JOIN public.market_transactions mt ON mt.producer_id = p.id
WHERE p.is_active AND p.export_volume_tons > 0
GROUP BY p.id, p.farm_name, p.export_volume_tons
ORDER BY factor_escala DESC;
`;

const SQL_B = `
SELECT pr.farm_name, p.export_volume_tons
FROM public.producers p
JOIN public.profiles pr ON pr.id = p.profile_id
WHERE p.is_active AND p.export_volume_tons > 0
  AND NOT EXISTS (SELECT 1 FROM public.market_transactions mt WHERE mt.producer_id = p.id);
`;

async function viaPg() {
  const { Pool } = pg;
  const host = new URL(SUPABASE_URL).hostname;
  for (const port of [6543, 5432, 5433]) {
    const pool = new Pool({
      host, port, database: 'postgres',
      user: 'postgres', password: SERVICE_KEY,
      connectionTimeoutMillis: 6000, ssl: { rejectUnauthorized: false },
    });
    try {
      const c = await pool.connect();
      console.log(`✅ pg conectado en ${host}:${port}`);
      return c;
    } catch (e) {
      await pool.end().catch(() => {});
    }
  }
  throw new Error('pg: sin conexión en puertos 6543/5432/5433');
}

(async () => {
  let rows, rowsB;
  try {
    const c = await viaPg();
    const r = await c.query(SQL);
    const rb = await c.query(SQL_B);
    rows = r.rows; rowsB = rb.rows;
    c.release();
  } catch (e) {
    console.log('⚠️  pg falló (' + e.message + '), probando RPC exec_sql...');
    const sb = createClient(SUPABASE_URL, SERVICE_KEY);
    try {
      const { data, error } = await sb.rpc('exec_sql', { sql: SQL + '\n' + SQL_B });
      if (error) throw error;
      rows = data;
    } catch (e2) {
      console.error('❌ No se pudo ejecutar vía RPC:', e2.message);
      process.exit(1);
    }
  }

  console.log('\n=== PRE-VUELO 118: factor de escala por productor ===');
  console.log('farm_name | kpi_tons | historial_actual_tons | n_tx | factor_escala | tons_prom_por_tx_resultante');
  for (const r of rows) {
    console.log(
      `${r.farm_name} | ${r.kpi_tons} | ${r.historial_actual_tons} | ${r.n_tx} | ${r.factor_escala} | ${r.tons_prom_por_tx_resultante}`
    );
  }
  console.log('\n=== Productores activos CON volumen pero SIN transacciones (query B) ===');
  if (rowsB.length === 0) console.log('  (ninguno)');
  for (const r of rowsB) console.log(`  ${r.farm_name} | ${r.export_volume_tons} t`);
})();
