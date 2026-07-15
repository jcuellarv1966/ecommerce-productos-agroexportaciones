// ============================================================
// COPIA DE SEGURIDAD COMPLETA DE LA BD
// ------------------------------------------------------------
// Exporta todas las tablas a JSON + CSV + script SQL de restore.
// Creimestamped carpetas en backups/ (excluido de git).
//
// Uso:
//   node db/scripts/copia_seguridad.js              # backup completo
//   node db/scripts/copia_seguridad.js --sql        # incluye SQL de restore
//   node db/scripts/copia_seguridad.js --tables producers,products  # solo tablas específicas
// ============================================================
import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';
import fs from 'fs';
import path from 'path';
config();

const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY, { auth: { persistSession: false } });

const ALL_TABLES = [
  'producers', 'products', 'product_producers', 'market_transactions',
  'profiles', 'sector_highlights', 'events', 'news', 'producer_certifications',
  'product_images',
];

const DRY = process.argv.includes('--dry-run');
const GEN_SQL = process.argv.includes('--sql');
const tablesArg = process.argv.find((a) => a.startsWith('--tables='));
const TABLES = tablesArg ? tablesArg.split('=')[1].split(',') : ALL_TABLES;

function toCSV(rows) {
  if (!rows.length) return '';
  const cols = Object.keys(rows[0]);
  const esc = (v) => {
    if (v === null || v === undefined) return '';
    const s = typeof v === 'object' ? JSON.stringify(v) : String(v);
    return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  };
  return [cols.join(','), ...rows.map((r) => cols.map((c) => esc(r[c])).join(','))].join('\n');
}

function generateSQL(table, rows) {
  if (!rows.length) return `-- ${table}: sin datos\n`;
  const cols = Object.keys(rows[0]);
  const lines = [`-- Restore: ${table} (${rows.length} filas)`];
  lines.push(`TRUNCATE TABLE ${table} CASCADE;`);
  for (const r of rows) {
    const vals = cols.map((c) => {
      const v = r[c];
      if (v === null || v === undefined) return 'NULL';
      if (typeof v === 'number') return String(v);
      if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
      if (typeof v === 'object') return `'${JSON.stringify(v).replace(/'/g, "''")}'::jsonb`;
      return `'${String(v).replace(/'/g, "''")}'`;
    });
    lines.push(`INSERT INTO ${table} (${cols.join(', ')}) VALUES (${vals.join(', ')});`);
  }
  return lines.join('\n') + '\n';
}

async function fetchAll(table) {
  const rows = [];
  let from = 0;
  const PAGE = 1000;
  for (;;) {
    const { data, error } = await sb.from(table).select('*').range(from, from + PAGE - 1);
    if (error) throw new Error(`${table}: ${error.message}`);
    if (!data || data.length === 0) break;
    rows.push(...data);
    if (data.length < PAGE) break;
    from += PAGE;
  }
  return rows;
}

(async () => {
  console.log('\n╔══════════════════════════════════════════════════════════╗');
  console.log('║  COPIA DE SEGURIDAD COMPLETA DE LA BD                  ║');
  console.log('╚══════════════════════════════════════════════════════════╝\n');
  if (DRY) console.log('⚠️  MODO DRY-RUN: no se escribirá nada.\n');

  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const dir = path.join(process.cwd(), 'backups', `db_${stamp}`);

  if (!DRY) fs.mkdirSync(dir, { recursive: true });

  const manifest = {};
  let totalRows = 0;

  for (const t of TABLES) {
    process.stdout.write(`  📦 ${t} ... `);
    const rows = await fetchAll(t);
    manifest[t] = rows.length;
    totalRows += rows.length;

    if (!DRY) {
      fs.writeFileSync(path.join(dir, `${t}.json`), JSON.stringify(rows, null, 2));
      fs.writeFileSync(path.join(dir, `${t}.csv`), toCSV(rows));
      if (GEN_SQL) fs.writeFileSync(path.join(dir, `${t}.sql`), generateSQL(t, rows));
    }

    console.log(`${rows.length} filas${DRY ? ' (DRY)' : ''}`);
  }

  if (!DRY) {
    fs.writeFileSync(path.join(dir, 'MANIFEST.json'), JSON.stringify({
      generated_at: new Date().toISOString(),
      supabase_url: process.env.SUPABASE_URL,
      tables: manifest,
      total_rows: totalRows,
      includes_sql: GEN_SQL,
    }, null, 2));

    const restoreNotes = GEN_SQL
      ? `-- RESTORE: ejecutar cada archivo .sql en orden de dependencia:
-- 1. producers.sql, products.sql, product_producers.sql, profiles.sql
-- 2. market_transactions.sql, product_images.sql
-- 3. Resto de tablas
`
      : `-- Para restore, re-ejecutar con --sql para generar scripts SQL.
-- O importar CSV vía Supabase Dashboard > Table Editor > Import.
`;
    fs.writeFileSync(path.join(dir, 'RESTORE_NOTES.txt'), restoreNotes);
  }

  console.log(`\n${DRY ? '⚠️  DRY-RUN' : '✅ Respaldo'} completo: ${DRY ? '(simulación)' : dir}`);
  console.log(`   Total: ${totalRows} filas en ${TABLES.length} tablas`);
  if (GEN_SQL && !DRY) console.log('   SQL de restore incluido ✓');
})().catch((e) => { console.error('\n❌', e.message); process.exit(1); });
