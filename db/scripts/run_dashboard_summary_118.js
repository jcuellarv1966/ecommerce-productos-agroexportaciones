import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';
config();
const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY, { auth: { persistSession: false } });

(async () => {
  const { data: tx, error } = await sb
    .from('market_transactions')
    .select('producer_id, product_id, date, volume_kg, total_usd, destination')
    .order('date', { ascending: true });
  if (error) { console.error(error.message); process.exit(1); }

  const { data: prod } = await sb.from('producers').select('id, farm_name, zone, export_volume_tons').eq('is_active', true);
  const pmap = {};
  for (const p of (prod || [])) pmap[p.id] = p;

  const years = ['2022','2023','2024','2025','2026'];
  const trend = {}; // year -> {tons, usd}
  const byProd = {}; // producer -> {tons, usd}
  const byDest = {}; // dest -> tons

  for (const r of (tx || [])) {
    const y = r.date.slice(0, 4);
    const t = (r.volume_kg || 0) / 1000;
    const u = r.total_usd || 0;
    trend[y] = trend[y] || { tons: 0, usd: 0 };
    trend[y].tons += t; trend[y].usd += u;
    const p = pmap[r.producer_id];
    const key = p ? p.farm_name : 'Desconocido';
    byProd[key] = byProd[key] || { tons: 0, usd: 0 };
    byProd[key].tons += t; byProd[key].usd += u;
    byDest[r.destination] = (byDest[r.destination] || 0) + t;
  }

  console.log('\n=== TENDENCIA ANUAL (Áncash export) ===');
  console.log('año | volumen_total_t | valor_FOB_USD | vs_KPI_check');
  for (const y of years) {
    const tr = trend[y] || { tons: 0, usd: 0 };
    console.log(`${y} | ${Math.round(tr.tons).toLocaleString('en-US')} | $${Math.round(tr.usd).toLocaleString('en-US')}`);
  }

  console.log('\n=== TOP 10 PRODUCTORES POR VOLUMEN TOTAL (t) ===');
  const top = Object.entries(byProd).sort((a, b) => b[1].tons - a[1].tons).slice(0, 10);
  for (const [name, v] of top) {
    console.log(`${name} | ${Math.round(v.tons).toLocaleString('en-US')} t | $${Math.round(v.usd).toLocaleString('en-US')}`);
  }

  console.log('\n=== TOP 8 DESTINOS POR VOLUMEN ===');
  const dest = Object.entries(byDest).sort((a, b) => b[1] - a[1]).slice(0, 8);
  for (const [d, t] of dest) console.log(`${d} | ${Math.round(t).toLocaleString('en-US')} t`);

  console.log('\n=== COHERENCIA KPI: suma anual vs export_volume_tons ===');
  console.log('(cada año debería ≈ KPI * 1.08^k años desde 2022)');
  const pa = {};
  for (const r of (tx || [])) {
    const y = r.date.slice(0, 4);
    const k = r.producer_id + '|' + y;
    pa[k] = (pa[k] || 0) + (r.volume_kg || 0) / 1000;
  }
  let bad = 0;
  for (const p of (prod || [])) {
    for (let i = 0; i < years.length; i++) {
      const y = years[i];
      const exp = p.export_volume_tons * Math.pow(1.08, i);
      const got = pa[p.id + '|' + y] || 0;
      const diff = exp > 0 ? Math.abs(got - exp) / exp * 100 : 0;
      if (diff > 1) { bad++; console.log(`  ⚠️ ${p.farm_name} ${y}: ${Math.round(got)} vs ${Math.round(exp)} (${diff.toFixed(1)}%)`); }
    }
  }
  console.log(bad === 0 ? '\n🎉 100% coherente: toda suma anual = KPI × crecimiento.' : `\n⚠️ ${bad} discrepancias >1%.`);
})();
