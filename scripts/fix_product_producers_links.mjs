import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);

// Escaneo completo: productores con productos vía columna producer_id pero SIN
// fila en product_producers. Esa es la causa de que /producers/:id no muestre
// productos en el front (la vista lee la tabla N:M).
const { data: producers, error } = await supabase.from('producers').select('id, farm_name').eq('is_active', true);
if (error) { console.error(error); process.exit(1); }

let fixed = 0, ok = 0, anomalies = 0;
for (const pr of producers) {
  const { data: prods } = await supabase
    .from('products').select('id, producer_id, name, slug').eq('producer_id', pr.id).eq('is_active', true);
  if (!prods || !prods.length) continue;

  const { data: links } = await supabase
    .from('product_producers').select('product_id, products(slug, producer_id)').eq('producer_id', pr.id);

  const linkedSet = new Set((links || []).map(l => l.product_id));
  // Detectar filas de unión que apuntan a productos de OTRO productor (anomalía).
  for (const l of (links || [])) {
    if (l.products && l.products.producer_id !== pr.id) {
      console.log(`⚠ Anomalía: ${pr.farm_name} enlazado a "${l.products.slug}" que pertenece a otro productor`);
      anomalies++;
    }
  }

  const missing = prods.filter(p => !linkedSet.has(p.id));
  if (!missing.length) { ok++; continue; }

  for (const p of missing) {
    const { error: insErr } = await supabase
      .from('product_producers').insert({ product_id: p.id, producer_id: p.producer_id });
    if (insErr) { console.error(`  ERROR link ${p.name}: ${insErr.message}`); continue; }
    console.log(`+ Enlazado: ${pr.farm_name} <- ${p.name} (${p.slug})`);
    fixed++;
  }
}
console.log(`\nResumen: productores con catálogo OK=${ok}, enlaces creados=${fixed}, anomalías detectadas=${anomalies}`);
