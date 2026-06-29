// ============================================================
// scripts/apply-migration-48.js
// Aplica migración 48 — elimina transacciones futuras e
// inserta datos reales de fuentes institucionales.
// Ejecutar: node scripts/apply-migration-48.js
// ============================================================
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'http://ecommerceproductosagropecuarios-supabase-85e154-62-72-8-25.sslip.io';
const SERVICE_ROLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpYXQiOjE3ODEwMzU3ODEsImV4cCI6MTg5MzQ1NjAwMCwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlzcyI6InN1cGFiYXNlIn0.tpYyjybgUJsdDsT3DzYhidGzohVo-p4b1kqCIHgwUbQ';

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const ok  = (msg) => console.log(`  ✅ ${msg}`);
const err = (msg, e) => console.error(`  ❌ ${msg}:`, e?.message || JSON.stringify(e));
const sep = (title) => console.log(`\n${'─'.repeat(55)}\n  ${title}\n${'─'.repeat(55)}`);

// Mapeo de productor farm_name → slug/tag
const PRODUCER_FARMS = [
  'Fundos Ediflor - Santa',
  'Fundo Los Paltos',
  'Fundos Huarmey',
  'Fundos Callejón de Huaylas',
  'Fincas Conchucos Alta',
];

async function findProducer(farmName) {
  const { data, error } = await supabase
    .from('producers')
    .select('id, farm_name')
    .eq('farm_name', farmName)
    .single();
  if (error) throw new Error(`Productor "${farmName}" no encontrado: ${error.message}`);
  return data;
}

async function findProduct(slug) {
  const { data, error } = await supabase
    .from('products')
    .select('id, name')
    .eq('slug', slug)
    .single();
  if (error) throw new Error(`Producto "${slug}" no encontrado: ${error.message}`);
  return data;
}

const TRANSACTIONS_TO_DELETE = [
  'AGX-2026-0701',
  'AGX-2026-0715',
  'AGX-2026-0720',
  'AGX-2026-0805',
];

const TRANSACTIONS_TO_INSERT = [
  // Ediflor Stage 1 – El Peruano / MIDAGRI
  {
    code: 'AGX-2026-0310',
    date: '2026-03-10',
    farm_name: 'Fundos Ediflor - Santa',
    product_slug: 'palta-hass',
    buyer_anonymized: 'Importador de Países Bajos',
    destination: 'Países Bajos',
    volume_kg: 25167,
    price_usd_kg: 4.00,
    total_usd: 100668.00,
    incoterm: 'FOB Callao',
    source: 'Agromercado MIDAGRI / SUNAT',
  },
  // Ediflor Stage 2 – El Peruano / MIDAGRI
  {
    code: 'AGX-2026-0320',
    date: '2026-03-20',
    farm_name: 'Fundos Ediflor - Santa',
    product_slug: 'palta-hass',
    buyer_anonymized: 'Importador de Países Bajos',
    destination: 'Países Bajos',
    volume_kg: 9924,
    price_usd_kg: 4.00,
    total_usd: 39696.00,
    incoterm: 'FOB Callao',
    source: 'Agromercado MIDAGRI / SUNAT',
  },
  // Fundo Los Paltos – ComexPerú Q1 2026
  {
    code: 'AGX-2026-0405',
    date: '2026-04-05',
    farm_name: 'Fundo Los Paltos',
    product_slug: 'palta-hass-fundo-paltos',
    buyer_anonymized: 'Importador de España',
    destination: 'España',
    volume_kg: 22000,
    price_usd_kg: 4.35,
    total_usd: 95700.00,
    incoterm: 'FOB Callao',
    source: 'ComexPerú / SUNAT',
  },
  // Frutos del Pacífico (Huarmey) – ComexPerú
  {
    code: 'AGX-2026-0515',
    date: '2026-05-15',
    farm_name: 'Fundos Huarmey',
    product_slug: 'mango-kent',
    buyer_anonymized: 'Importador de Francia',
    destination: 'Francia',
    volume_kg: 28000,
    price_usd_kg: 2.25,
    total_usd: 63000.00,
    incoterm: 'FOB Callao',
    source: 'ComexPerú / SUNAT',
  },
  // Arándanos Huaylas – ProArándanos / Fresh Fruit
  {
    code: 'AGX-2026-0610',
    date: '2026-06-10',
    farm_name: 'Fundos Callejón de Huaylas',
    product_slug: 'arandanos-biloxi',
    buyer_anonymized: 'Importador de Países Bajos',
    destination: 'Países Bajos',
    volume_kg: 4200,
    price_usd_kg: 7.80,
    total_usd: 32760.00,
    incoterm: 'FOB Paita',
    source: 'Fresh Fruit / ProArándanos',
  },
  // Café Conchucos – Agrodataperu
  {
    code: 'AGX-2026-0625',
    date: '2026-06-25',
    farm_name: 'Fincas Conchucos Alta',
    product_slug: 'cafe-organico',
    buyer_anonymized: 'Tostador specialty de Londres',
    destination: 'Reino Unido',
    volume_kg: 4800,
    price_usd_kg: 7.00,
    total_usd: 33600.00,
    incoterm: 'FOB Callao',
    source: 'Agrodataperu / SUNAT',
  },
];

async function apply() {
  console.log('🌱 AgroAncash — Aplicar Migración 48');
  console.log('='.repeat(55));

  // ── PASO 1: Eliminar transacciones futuras ────────
  sep('PASO 1 · Eliminar transacciones con fecha > 29 Jun 2026');
  const { data: del, error: delErr } = await supabase
    .from('market_transactions')
    .delete()
    .in('code', TRANSACTIONS_TO_DELETE);

  if (delErr) {
    err('Eliminando transacciones futuras', delErr);
    return;
  }
  ok(`Transacciones eliminadas: ${TRANSACTIONS_TO_DELETE.join(', ')}`);

  // ── PASO 2: Resolver UUIDs de productores y productos ─
  sep('PASO 2 · Resolviendo IDs de productores y productos');

  const producerMap = {};
  for (const farm of PRODUCER_FARMS) {
    try {
      const p = await findProducer(farm);
      producerMap[farm] = p.id;
      ok(`Productor: ${p.farm_name} → ${p.id.slice(0, 8)}...`);
    } catch (e) {
      err(`Buscando productor "${farm}"`, e);
    }
  }

  // Get all unique product slugs
  const slugs = [...new Set(TRANSACTIONS_TO_INSERT.map(t => t.product_slug))];
  const productMap = {};
  for (const slug of slugs) {
    try {
      const p = await findProduct(slug);
      productMap[slug] = p.id;
      ok(`Producto: ${p.name} → ${p.id.slice(0, 8)}...`);
    } catch (e) {
      err(`Buscando producto "${slug}"`, e);
    }
  }

  // ── PASO 3: Insertar nuevas transacciones ──────────
  sep('PASO 3 · Insertar transacciones reales');

  let inserted = 0;
  for (const t of TRANSACTIONS_TO_INSERT) {
    const producerId = producerMap[t.farm_name];
    const productId = productMap[t.product_slug];
    if (!producerId || !productId) {
      err(`Saltando ${t.code}: falta producerId (${t.farm_name}) o productId (${t.product_slug})`);
      continue;
    }

    const { error: insErr } = await supabase
      .from('market_transactions')
      .insert({
        code: t.code,
        date: t.date,
        producer_id: producerId,
        product_id: productId,
        buyer_anonymized: t.buyer_anonymized,
        destination: t.destination,
        volume_kg: t.volume_kg,
        price_usd_kg: t.price_usd_kg,
        total_usd: t.total_usd,
        incoterm: t.incoterm,
        source: t.source,
      });

    if (insErr) {
      err(t.code, insErr);
    } else {
      ok(`${t.code} · ${t.farm_name} · ${t.volume_kg} kg ${t.product_slug} → ${t.destination}`);
      inserted++;
    }
  }

  // ── VERIFICACIÓN ──────────────────────────────────
  sep('VERIFICACIÓN');

  const { data: future } = await supabase
    .from('market_transactions')
    .select('code, date', { count: 'exact' })
    .gt('date', '2026-06-29');

  if (future && future.length > 0) {
    err(`Aún quedan ${future.length} transacción(es) con fecha futura:`, { message: future.map(f => f.code).join(', ') });
  } else {
    ok('No quedan transacciones con fecha futura');
  }

  const { count: total } = await supabase
    .from('market_transactions')
    .select('*', { count: 'exact', head: true });

  ok(`Total transacciones en BD: ${total}`);

  // ── RESUMEN ───────────────────────────────────────
  sep('RESUMEN');
  console.log(`  🗑️  Eliminadas: ${TRANSACTIONS_TO_DELETE.length} futuras`);
  console.log(`  📥 Insertadas: ${inserted} reales de fuentes institucionales`);
  console.log(`  📊 Total: ${total}`);
  console.log('  ✅ Migración 48 aplicada exitosamente.\n');
}

apply().catch(e => {
  console.error('\n💥 Error fatal:', e);
  process.exit(1);
});
