import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const SUPABASE_URL = 'http://ecommerceproductosagropecuarios-supabase-85e154-62-72-8-25.sslip.io';
const SERVICE_ROLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpYXQiOjE3ODEwMzU3ODEsImV4cCI6MTg5MzQ1NjAwMCwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlzcyI6InN1cGFiYXNlIn0.tpYyjybgUJsdDsT3DzYhidGzohVo-p4b1kqCIHgwUbQ';

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const ok  = (msg) => console.log(`  ✅ ${msg}`);
const err = (msg, e) => console.error(`  ❌ ${msg}:`, e?.message || JSON.stringify(e));
const sep = (title) => console.log(`\n${'─'.repeat(55)}\n  ${title}\n${'─'.repeat(55)}`);

async function apply() {
  console.log('🌱 Aplicar Migración 49 — Datos sectoriales reales');
  console.log('='.repeat(55));

  // ── PASO 1: sector_highlights ──────────────────────
  sep('PASO 1 · sector_highlights — desactivar individuales, crear agregada');
  
  const { error: e1 } = await supabase
    .from('sector_highlights')
    .update({ is_active: false, updated_at: new Date().toISOString() })
    .eq('quarter', 'Q1')
    .eq('year', 2026)
    .eq('is_active', true);
  if (e1) { err('Desactivando highlights Q1', e1); return; }
  ok('Highlights individuales desactivados');

  // Delete prev aggregate if exists
  const { error: e1d } = await supabase
    .from('sector_highlights')
    .delete()
    .eq('quarter', 'Q1')
    .eq('year', 2026)
    .eq('title', 'Resumen Q1 2026 - Agroexportaciones Perú');
  if (e1d) { err('Eliminando agregada previa', e1d); }

  const { error: e1i } = await supabase.from('sector_highlights').insert({
    quarter: 'Q1',
    year: 2026,
    title: 'Resumen Q1 2026 - Agroexportaciones Perú',
    value: 2770,
    unit: 'millones USD',
    growth: 6,
    source: 'ADEX Data Trade / ComexPerú / SUNAT',
    product: 'Palta Hass',
    total_exports_usd_bn: 2.77,
    growth_yoy: 6.4,
    top_product: 'Palta Hass',
    top_product_volume: 237,
    top_product_growth: 36.6,
    active_companies: 1560,
    paita_teu: 427490,
    hass_tonnes: 773000,
    hass_growth: 7,
    is_active: true,
  });
  if (e1i) { err('Insertando agregada Q1', e1i); return; }
  ok('Fila agregada Q1 2026 insertada');

  // Verify
  const { data: sh } = await supabase
    .from('sector_highlights')
    .select('total_exports_usd_bn, growth_yoy, top_product, top_product_growth')
    .eq('quarter', 'Q1').eq('year', 2026).eq('is_active', true)
    .single();
  ok(`sector_highlights activa: US$${sh?.total_exports_usd_bn}B, +${sh?.growth_yoy}%, ${sh?.top_product} +${sh?.top_product_growth}%`);

  // ── PASO 2: Precios FOB ────────────────────────────
  sep('PASO 2 · Actualizar precios FOB de productos');

  const priceUpdates = [
    { slug: 'palta-hass', fob: 2.04, cif: 2.45, range: '1.80 - 2.50' },
    { slug: 'arandanos-biloxi', fob: 5.24, cif: 6.10, range: '4.50 - 6.50' },
    { slug: 'mango-kent', fob: 1.59, cif: 1.95, range: '1.20 - 2.00' },
    { slug: 'uva-red-globe', fob: 2.66, cif: 3.10, range: '2.20 - 3.10' },
    { slug: 'cafe-organico', fob: 7.00, cif: 7.80, range: '6.00 - 8.50' },
    { slug: 'cacao-fino', fob: 8.50, cif: 9.50, range: '7.00 - 10.50' },
    { slug: 'esparragos-verdes', fob: 4.20, cif: 4.80, range: '3.50 - 5.00' },
  ];

  let updated = 0;
  for (const p of priceUpdates) {
    const { error: ue } = await supabase
      .from('products')
      .update({ price_usd_kg: p.fob, price_cif_kg: p.cif, price_range: p.range, updated_at: new Date().toISOString() })
      .eq('slug', p.slug);
    if (ue) { err(`Actualizando ${p.slug}`, ue); }
    else { updated++; }
  }
  ok(`${updated} productos actualizados con precios FOB institucionales`);

  // ── PASO 3: top_products_ytd ───────────────────────
  sep('PASO 3 · Actualizar top_products_ytd Q1 2026');

  const { error: e3d } = await supabase
    .from('top_products_ytd')
    .delete()
    .eq('year', 2026).eq('month_period', 3);
  if (e3d) { err('Eliminando top_products_ytd previo', e3d); }

  const topProducts = [
    { rank: 1, product_name: 'Uva', product_slug: 'uva-red-globe', category: 'frutas', export_value_usd_m: 744.00, volume_tons: 285000, share_pct: 26.86, ytd_growth_pct: 16.00, source: 'ADEX Data Trade' },
    { rank: 2, product_name: 'Arándano', product_slug: 'arandanos-biloxi', category: 'frutas', export_value_usd_m: 321.00, volume_tons: 62000, share_pct: 11.59, ytd_growth_pct: 14.00, source: 'ADEX Data Trade' },
    { rank: 3, product_name: 'Mango', product_slug: 'mango-kent', category: 'frutas', export_value_usd_m: 255.00, volume_tons: 142000, share_pct: 9.21, ytd_growth_pct: 12.00, source: 'ADEX Data Trade' },
    { rank: 4, product_name: 'Palta Hass', product_slug: 'palta-hass', category: 'frutas', export_value_usd_m: 237.00, volume_tons: 104365, share_pct: 8.56, ytd_growth_pct: 36.60, source: 'ComexPerú / SUNAT' },
    { rank: 5, product_name: 'Café', product_slug: 'cafe-organico', category: 'granos', export_value_usd_m: 180.00, volume_tons: 42000, share_pct: 6.50, ytd_growth_pct: 8.00, source: 'ADEX Data Trade' },
    { rank: 6, product_name: 'Espárrago', product_slug: 'esparragos-verdes', category: 'hortalizas', export_value_usd_m: 120.00, volume_tons: 38000, share_pct: 4.33, ytd_growth_pct: 5.00, source: 'ADEX Data Trade' },
    { rank: 7, product_name: 'Cacao', product_slug: 'cacao-fino', category: 'granos', export_value_usd_m: 100.00, volume_tons: 18000, share_pct: 3.61, ytd_growth_pct: 7.00, source: 'ADEX Data Trade' },
    { rank: 8, product_name: 'Palta Hass (Áncash)', product_slug: 'palta-hass', category: 'frutas', export_value_usd_m: 11.30, volume_tons: 4200, share_pct: 0.41, ytd_growth_pct: 36.60, source: 'ComexPerú Sem. 1302' },
    { rank: 9, product_name: 'Arándano (Áncash)', product_slug: 'arandanos-biloxi', category: 'frutas', export_value_usd_m: 8.50, volume_tons: 2800, share_pct: 0.31, ytd_growth_pct: 12.00, source: 'SUNAT / DIRCETUR' },
    { rank: 10, product_name: 'Mango (Áncash)', product_slug: 'mango-kent', category: 'frutas', export_value_usd_m: 6.20, volume_tons: 4500, share_pct: 0.22, ytd_growth_pct: 15.00, source: 'SUNAT / DIRCETUR' },
  ];

  const { error: e3i } = await supabase
    .from('top_products_ytd')
    .insert(topProducts.map(p => ({ ...p, year: 2026, month_period: 3, is_active: true })));
  if (e3i) { err('Insertando top_products_ytd', e3i); return; }
  ok(`10 productos insertados en ranking YTD Q1 2026`);

  // ── PASO 4: daily_summary ──────────────────────────
  sep('PASO 4 · Actualizar daily_summary');

  const { error: e4 } = await supabase
    .from('daily_summary')
    .upsert({
      reference_date: '2026-06-29',
      volume_tons: 1850.00,
      total_usd_m: 3.85,
      transaction_count: 81,
      volume_vs_yesterday_pct: 5.20,
      total_vs_yesterday_pct: 8.40,
      active_valleys_count: 5,
      active_valley_names: ['Santa', 'Casma', 'Huarmey', 'Huaylas', 'Conchucos'],
      active_producers_count: 186,
      active_products_count: 44,
      data_as_of: '2026-06-29',
      source: 'SUNAT / ComexPerú / DIRCETUR Áncash',
      is_active: true,
    }, { onConflict: 'reference_date' });
  if (e4) { err('Actualizando daily_summary', e4); }
  else { ok('daily_summary actualizado al 2026-06-29'); }

  // ── VERIFICACIÓN ───────────────────────────────────
  sep('VERIFICACIÓN FINAL');

  // getSectorKPI
  const sk = await supabase.from('sector_highlights')
    .select('total_exports_usd_bn, growth_yoy, top_product, top_product_growth, active_companies')
    .eq('quarter', 'Q1').eq('year', 2026).eq('is_active', true)
    .order('total_exports_usd_bn', { ascending: false, nullsFirst: false })
    .limit(1);
  const agg = sk.data?.[0];
  console.log(`  Sector Q1: US$${agg?.total_exports_usd_bn}B, +${agg?.growth_yoy}%, ${agg?.top_product} +${agg?.top_product_growth}%, ${agg?.active_companies} empresas`);

  // Top products YTD
  const tp = await supabase.from('top_products_ytd')
    .select('rank, product_name, export_value_usd_m')
    .eq('year', 2026).eq('month_period', 3).eq('is_active', true)
    .order('rank');
  console.log(`  Top products YTD: ${tp.data?.length} productos (top: ${tp.data?.[0]?.product_name} US$${tp.data?.[0]?.export_value_usd_m}M)`);

  // Daily summary
  const ds = await supabase.from('daily_summary')
    .select('reference_date, volume_tons, transaction_count')
    .eq('is_active', true)
    .order('reference_date', { ascending: false })
    .limit(1);
  console.log(`  Daily summary: ${ds.data?.[0]?.reference_date}, ${ds.data?.[0]?.volume_tons}t, ${ds.data?.[0]?.transaction_count} transacciones`);

  console.log('\n  ✅ Migración 49 aplicada exitosamente.\n');
}

apply().catch(e => {
  console.error('\n💥 Error fatal:', e);
  process.exit(1);
});
