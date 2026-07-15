import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';
config();
const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY, { auth: { persistSession: false } });

(async () => {
  // Cargar KPI por productor
  const { data: prod, error } = await sb
    .from('producers')
    .select('id, farm_name, export_volume_tons')
    .eq('is_active', true)
    .gt('export_volume_tons', 0);
  if (error) { console.error(error.message); process.exit(1); }

  // Suma por productor y año
  const { data: tx, error: te } = await sb
    .from('market_transactions')
    .select('producer_id, date, volume_kg');
  if (te) { console.error(te.message); process.exit(1); }

  const kpi = {};
  for (const p of prod) kpi[p.id] = { name: p.farm_name, kpi: p.export_volume_tons };

  const byKey = {};
  for (const r of (tx || [])) {
    const y = r.date.slice(0, 4);
    const k = r.producer_id + '|' + y;
    byKey[k] = (byKey[k] || 0) + r.volume_kg;
  }

  let totalOk = 0, totalBad = 0;
  console.log('productor | año | suma_t | esperado_t (KPI*crec) | diff%');
  const years = ['2022','2023','2024','2025','2026'];
  const G = 0.08;
  for (const p of prod) {
    for (let yi = 0; yi < years.length; yi++) {
      const y = years[yi];
      const key = p.id + '|' + y;
      const sumKg = byKey[key] || 0;
      const expected = p.export_volume_tons * 1000 * Math.pow(1 + G, yi);
      const diffPct = expected > 0 ? ((sumKg - expected) / expected * 100) : 0;
      const ok = Math.abs(diffPct) < 1.0; // tolerancia 1% (ruido de redondeo/guard)
      if (ok) totalOk++; else totalBad++;
      if (Math.abs(diffPct) > 5) { // solo muestra discrepancias grandes
        console.log(`${p.farm_name} | ${y} | ${(sumKg/1000).toFixed(0)} | ${(expected/1000).toFixed(0)} | ${diffPct.toFixed(1)}%`);
      }
    }
  }
  console.log(`\n✅ Coherentes (<1% diff): ${totalOk}  |  ⚠️  Fuera de tolerancia: ${totalBad}`);
  if (totalBad === 0) console.log('🎉 TODAS las sumas anuales coinciden con el KPI de cada productor.');
})();
