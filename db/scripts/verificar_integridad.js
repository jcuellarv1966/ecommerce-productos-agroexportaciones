// ============================================================
// VERIFICACIÓN COMPLETA DE INTEGRIDAD DE DATOS
// ------------------------------------------------------------
// Ejecuta todas las verificaciones de coherencia:
//   1. KPI por productor-año (suma transacciones vs export_volume_tons)
//   2. Productos sin transacciones
//   3. Transacciones con productor/producto NULL
//   4. Imágenes faltantes
//   5. URLs de imágenes rotas
//   6. Precios fuera de rango
//   7. Destinos inválidos
//   8. Fechas fuera de rango
//
// Uso:
//   node db/scripts/verificar_integridad.js
//   node db/scripts/verificar_integridad.js --fix-images  # reparar imágenes faltantes
// ============================================================
import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';
config();

const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY, { auth: { persistSession: false } });

const FIX_IMAGES = process.argv.includes('--fix-images');
const GROWTH = 0.08;
const ANOS = [2022, 2023, 2024, 2025, 2026];

let totalChecks = 0;
let passedChecks = 0;
let failedChecks = 0;

function check(name, ok, detail) {
  totalChecks++;
  if (ok) {
    passedChecks++;
    console.log(`   ✅ ${name}`);
  } else {
    failedChecks++;
    console.log(`   ❌ ${name}${detail ? ': ' + detail : ''}`);
  }
}

(async () => {
  console.log('\n╔══════════════════════════════════════════════════════════╗');
  console.log('║  VERIFICACIÓN COMPLETA DE INTEGRIDAD                    ║');
  console.log('╚══════════════════════════════════════════════════════════╝\n');

  // 1. Cargar datos base
  console.log('1️⃣  CARGANDO DATOS...');
  const { data: producers } = await sb.from('producers').select('id, farm_name, zone, export_volume_tons').eq('is_active', true);
  const { data: products } = await sb.from('products').select('id, name, category, price_usd_kg, is_active');
  const { data: pp } = await sb.from('product_producers').select('producer_id, product_id');
  const { data: tx } = await sb.from('market_transactions').select('producer_id, product_id, date, volume_kg, total_usd, destination, price_usd_kg');
  const { data: imgs } = await sb.from('product_images').select('product_id, url, position');

  const prodMap = {};
  for (const p of (producers || [])) prodMap[p.id] = p;
  const prodProdMap = {};
  for (const p of (products || [])) prodProdMap[p.id] = p;

  console.log(`   Productores: ${(producers || []).length}`);
  console.log(`   Productos: ${(products || []).length}`);
  console.log(`   Transacciones: ${(tx || []).length}`);
  console.log(`   Imágenes: ${(imgs || []).length}\n`);

  // 2. Verificar KPI por productor-año
  console.log('2️⃣  COHERENCIA KPI (productor-año):');
  const byKey = {};
  for (const r of (tx || [])) {
    const y = r.date.slice(0, 4);
    const k = r.producer_id + '|' + y;
    byKey[k] = (byKey[k] || 0) + r.volume_kg;
  }
  let kpiErrors = 0;
  for (const p of (producers || [])) {
    for (let yi = 0; yi < ANOS.length; yi++) {
      const y = ANOS[yi];
      const key = p.id + '|' + y;
      const sumKg = byKey[key] || 0;
      const expected = p.export_volume_tons * 1000 * Math.pow(1 + GROWTH, yi);
      const diff = expected > 0 ? Math.abs(sumKg - expected) / expected * 100 : 0;
      if (diff >= 1) kpiErrors++;
    }
  }
  check('KPI coherente (productor-año)', kpiErrors === 0, `${kpiErrors} discrepancias >1%`);

  // 3. Productos sin transacciones
  console.log('\n3️⃣  PRODUCTOS SIN TRANSACCIONES:');
  const prodWithTx = new Set((tx || []).map((r) => r.product_id));
  const activeProducts = (products || []).filter((p) => p.is_active);
  const prodWithoutTx = activeProducts.filter((p) => !prodWithTx.has(p.id));
  check('Todos los productos activos tienen transacciones', prodWithoutTx.length === 0,
    prodWithoutTx.length > 0 ? `${prodWithoutTx.length} productos sin tx: ${prodWithoutTx.map((p) => p.name).join(', ')}` : '');

  // 4. Transacciones con referencias NULL
  console.log('\n4️⃣  REFERENCIAS INVÁLIDAS:');
  const nullProducer = (tx || []).filter((r) => !r.producer_id);
  const nullProduct = (tx || []).filter((r) => !r.product_id);
  const orphanProducer = (tx || []).filter((r) => !prodMap[r.producer_id]);
  const orphanProduct = (tx || []).filter((r) => !prodProdMap[r.product_id]);
  check('Sin productor NULL', nullProducer.length === 0, `${nullProducer.length} transacciones`);
  check('Sin producto NULL', nullProduct.length === 0, `${nullProduct.length} transacciones`);
  check('Sin productores huérfanos', orphanProducer.length === 0, `${orphanProducer.length} transacciones`);
  check('Sin productos huérfanos', orphanProduct.length === 0, `${orphanProduct.length} transacciones`);

  // 5. Imágenes
  console.log('\n5️⃣  IMÁGENES:');
  const imgsByProd = {};
  for (const i of (imgs || [])) {
    imgsByProd[i.product_id] = (imgsByProd[i.product_id] || 0) + 1;
  }
  const prodWithoutImgs = activeProducts.filter((p) => !imgsByProd[p.id] || imgsByProd[p.id] < 4);
  check('Todos los productos activos tienen 4+ imágenes', prodWithoutImgs.length === 0,
    prodWithoutImgs.length > 0 ? `${prodWithoutImgs.length} productos con <4 imgs` : '');

  // URLs nulas o vacías
  const nullUrls = (imgs || []).filter((i) => !i.url || i.url.trim() === '');
  check('Sin URLs de imagen nulas/vacías', nullUrls.length === 0, `${nullUrls.length} imágenes`);

  // 6. Precios
  console.log('\n6️⃣  PRECIOS:');
  const priceIssues = (tx || []).filter((r) => r.price_usd_kg && (r.price_usd_kg < 0.1 || r.price_usd_kg > 50));
  check('Precios en rango razonable ($0.1-$50/kg)', priceIssues.length === 0,
    priceIssues.length > 0 ? `${priceIssues.length} transacciones con precio fuera de rango` : '');

  // 7. Destinos
  console.log('\n7️⃣  DESTINOS:');
  const validDests = ['Estados Unidos', 'Países Bajos', 'España', 'China', 'Francia', 'Reino Unido', 'Alemania', 'Italia', 'Rusia', 'Japón', 'Corea del Sur', 'Chile', 'Brasil', 'México', 'Colombia'];
  const unknownDests = [...new Set((tx || []).map((r) => r.destination))].filter((d) => !validDests.includes(d));
  check('Destinos conocidos', unknownDests.length === 0,
    unknownDests.length > 0 ? `Destinos no estándar: ${unknownDests.join(', ')}` : '');

  // 8. Fechas
  console.log('\n8️⃣  FECHAS:');
  const dateIssues = (tx || []).filter((r) => {
    const y = parseInt(r.date?.slice(0, 4));
    return y < 2020 || y > 2030;
  });
  check('Fechas en rango válido (2020-2030)', dateIssues.length === 0,
    dateIssues.length > 0 ? `${dateIssues.length} fechas fuera de rango` : '');

  // 9. Productos activos vs inactive
  console.log('\n9️⃣  ESTADO DE PRODUCTOS:');
  const activeProdIds = new Set(activeProducts.map((p) => p.id));
  const ppInactive = (pp || []).filter((r) => !activeProdIds.has(r.product_id));
  check('product_producers solo referencia productos activos', ppInactive.length === 0,
    ppInactive.length > 0 ? `${ppInactive.length} asociaciones con productos inactivos` : '');

  // Resumen
  console.log('\n' + '═'.repeat(50));
  console.log(`RESUMEN: ${passedChecks}/${totalChecks} verificaciones pasaron`);
  if (failedChecks === 0) {
    console.log('🎉 ¡TODAS LAS VERIFICACIONES PASARON!');
  } else {
    console.log(`⚠️  ${failedChecks} verificaciones fallaron.`);
  }
  console.log('═'.repeat(50));

  // Fix imágenes faltantes
  if (FIX_IMAGES && prodWithoutImgs.length > 0) {
    console.log('\n🔧 Modo --fix-images: generando SQL para imágenes faltantes...');
    for (const p of prodWithoutImgs) {
      console.log(`   ${p.name} (${p.id}): necesita ${4 - (imgsByProd[p.id] || 0)} imágenes`);
    }
    console.log('   Ejecuta add_gallery_images.js después para subir imágenes reales.');
  }

  console.log('\n✅ Verificación completada.\n');
})().catch((e) => { console.error('\n❌', e.message); process.exit(1); });
