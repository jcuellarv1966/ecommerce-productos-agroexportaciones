import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';
import fs from 'fs';
import path from 'path';
config();

const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY, { auth: { persistSession: false } });

const TABLES = [
  'producers', 'products', 'product_producers', 'market_transactions',
  'profiles', 'sector_highlights', 'events', 'news', 'producer_certifications',
];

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
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const dir = path.join(process.cwd(), 'backups', `db_${stamp}`);
  fs.mkdirSync(dir, { recursive: true });

  const manifest = {};
  for (const t of TABLES) {
    process.stdout.write(`  exportando ${t} ... `);
    const rows = await fetchAll(t);
    fs.writeFileSync(path.join(dir, `${t}.json`), JSON.stringify(rows, null, 2));
    fs.writeFileSync(path.join(dir, `${t}.csv`), toCSV(rows));
    manifest[t] = rows.length;
    console.log(`${rows.length} filas`);
  }

  fs.writeFileSync(path.join(dir, 'MANIFEST.json'), JSON.stringify({
    generated_at: new Date().toISOString(),
    supabase_url: process.env.SUPABASE_URL,
    tables: manifest,
    total_rows: Object.values(manifest).reduce((a, b) => a + b, 0),
  }, null, 2));

  // SQL de carga mínima (referencia) para restore rápido vía psql
  const restore = `-- RESTORE (ejemplo, requiere psql + conección):
-- psql "$DATABASE_URL" -c "\\copy market_transactions FROM '${dir}/market_transactions.csv' WITH CSV HEADER"
-- (importar primero tablas maestras: producers, products, product_producers, profiles)
`;
  fs.writeFileSync(path.join(dir, 'RESTORE_NOTES.txt'), restore);

  console.log(`\n✅ Respaldo completo en: ${dir}`);
  console.log(`   Total filas: ${Object.values(manifest).reduce((a, b) => a + b, 0)}`);
})().catch((e) => { console.error('\n❌', e.message); process.exit(1); });
