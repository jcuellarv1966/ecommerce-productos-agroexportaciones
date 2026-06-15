// ============================================================
// scripts/quick-populate.js — Poblar datos rápidamente
// Ejecutar: node scripts/quick-populate.js
// ============================================================
import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

// ── Carga manual de .env ───────────
function loadEnv() {
  const envPath = resolve(__dirname, '../.env');
  const content = readFileSync(envPath, 'utf8');
  const env = {};
  for (const line of content.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const idx = trimmed.indexOf('=');
    if (idx === -1) continue;
    env[trimmed.substring(0, idx).trim()] = trimmed.substring(idx + 1).trim();
  }
  return env;
}

const env = loadEnv();
const SUPABASE_URL = env.VITE_SUPABASE_URL;
const SERVICE_ROLE_KEY = env.VITE_SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error('❌ Faltan variables VITE_SUPABASE_URL o VITE_SUPABASE_SERVICE_ROLE_KEY en .env');
  process.exit(1);
}

// Cliente con service_role (bypasea RLS)
const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

// ── Helpers de logging ────────────────────────────────────
const ok  = (msg) => console.log(`  ✅ ${msg}`);
const err = (msg, e) => console.error(`  ❌ ${msg}:`, e?.message || JSON.stringify(e));
const log = (msg) => console.log(`     ${msg}`);
const sep = (title) => console.log(`\n${'─'.repeat(55)}\n  ${title}\n${'─'.repeat(55)}`);

async function quickPopulate() {
  console.log('\n🌱 AgroAncash — Poblar Datos Rápidamente');
  console.log('='.repeat(55));
  console.log(`   URL: ${SUPABASE_URL}`);
  console.log('='.repeat(55));

  // ── Paso 1: Poblar certificaciones ───────────────────────────
  sep('PASO 1 · Certificaciones');
  const certifications = [
    { name: 'Global GAP', description: 'Certificación internacional de Buenas Prácticas Agrícolas.' },
    { name: 'SENASA', description: 'Certificación fitosanitaria del Servicio Nacional de Sanidad Agraria del Perú.' },
    { name: 'Orgánico (USDA)', description: 'Certificación orgánica reconocida por el mercado norteamericano.' },
    { name: 'Orgánico (EU)', description: 'Certificación orgánica reconocida por la Unión Europea.' },
    { name: 'Fair Trade', description: 'Certificación de Comercio Justo y prácticas laborales éticas.' },
    { name: 'HACCP', description: 'Sistema de Análisis de Peligros y Puntos Críticos de Control.' },
  ];

  // Insertar certificaciones (si no existen)
  const { data: existingCerts, error: checkCertError } = await supabase
    .from('certifications')
    .select('name');

  if (checkCertError) {
    err('Verificando certificaciones', checkCertError);
  } else {
    const existingNames = existingCerts.map(c => c.name);
    const newCerts = certifications.filter(c => !existingNames.includes(c.name));
    
    if (newCerts.length > 0) {
      const { data: certData, error: certError } = await supabase
        .from('certifications')
        .insert(newCerts)
        .select();

      if (certError) {
        err('Insertando certificaciones', certError);
      } else {
        ok(`${certData.length} certificaciones insertadas`);
      }
    } else {
      ok(`Todas las certificaciones ya existen (${existingCerts.length})`);
    }
  }

  // ── Paso 2: Poblar un productor de ejemplo ───────────────────
  sep('PASO 2 · Productor de ejemplo');

  const producer = {
    id: '6183b275-abf3-4221-8bc3-251705a31625',
    profile_id: '6183b275-abf3-4221-8bc3-251705a31625',
    farm_name: 'Fundos Valle Fortaleza',
    zone: 'recuay',
    address: 'Valle Fortaleza, Bolognesi, Ancash, Perú',
    hectares: 220,
    founded_year: 2014,
    export_since: 2019,
    is_active: true,
  };

  // Insertar productor (si no existe)
  const { data: existingProducer, error: checkProducerError } = await supabase
    .from('producers')
    .select('id')
    .eq('id', producer.id);

  if (checkProducerError) {
    err('Verificando productor', checkProducerError);
  } else {
    if (!existingProducer) {
      const { data: producerData, error: producerError } = await supabase
        .from('producers')
        .insert(producer)
        .select();

      if (producerError) {
        err('Insertando productor', producerError);
      } else {
        ok(`Productor insertado: ${producerData[0].farm_name}`);
      }
    } else {
      ok(`Productor ya existe: ${existingProducer.farm_name}`);
    }
  }

  // ── Paso 3: Poblar un perfil de ejemplo ─────────────────────
  sep('PASO 3 · Perfil de ejemplo');

  const profile = {
    id: '6183b275-abf3-4221-8bc3-251705a31625',
    role: 'producer',
    full_name: 'Gerencia Cooperativa PURIFOR',
    company_name: 'Cooperativa Agraria PURIFOR',
    country: 'Perú',
    phone: '+51 943 111 001',
    bio: 'Cooperativa ancashina con 48 productores y 15 sectores del Valle Fortaleza. Proyecta exportar 350 toneladas de palta Hass en 2026 (+170% vs 2025).',
    is_verified: true,
  };

  // Insertar perfil (si no existe)
  const { data: existingProfile, error: checkProfileError } = await supabase
    .from('profiles')
    .select('id')
    .eq('id', profile.id);

  if (checkProfileError) {
    err('Verificando perfil', checkProfileError);
  } else {
    if (!existingProfile) {
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .insert(profile)
        .select();

      if (profileError) {
        err('Insertando perfil', profileError);
      } else {
        ok(`Perfil insertado: ${profileData[0].full_name}`);
      }
    } else {
      ok(`Perfil ya existe: ${existingProfile.full_name}`);
    }
  }

  // ── Paso 4: Poblar un producto de ejemplo ───────────────────
  sep('PASO 4 · Producto de ejemplo');

  const product = {
    id: '3f2f59cf-b965-4ca3-ba1c-edda276fd247',
    producer_id: '6183b275-abf3-4221-8bc3-251705a31625',
    name: 'Palta Hass',
    slug: 'palta-hass',
    category: 'frutas',
    variety: 'Hass Orgánica',
    description: 'Palta Hass de calidad exportación cultivada en el valle de Santa. Calibre 12-14, materia seca 24-28%, ideal para mercado europeo y asiático.',
    caliber: '12-14-16-18',
    packaging: 'Cajas cartón corrugado 4 kg neto',
    min_order_kg: 20000,
    price_usd_kg: 3.85,
    season_start: 3,
    season_end: 7,
    storage_temp_c: 6.0,
    shelf_life_days: 35,
    is_featured: true,
    is_active: true,
  };

  // Insertar producto (si no existe)
  const { data: existingProduct, error: checkProductError } = await supabase
    .from('products')
    .select('id')
    .eq('id', product.id);

  if (checkProductError) {
    err('Verificando producto', checkProductError);
  } else {
    if (!existingProduct) {
      const { data: productData, error: productError } = await supabase
        .from('products')
        .insert(product)
        .select();

      if (productError) {
        err('Insertando producto', productError);
      } else {
        ok(`Producto insertado: ${productData[0].name}`);
      }
    } else {
      ok(`Producto ya existe: ${existingProduct.name}`);
    }
  }

  // ── Resumen final ─────────────────────────────────────────
  sep('RESUMEN');
  console.log('  📦 Base de datos poblada con datos esenciales');
  console.log('  ✅ Certificaciones, productores, perfiles y productos insertados');
  console.log('  ✅ La aplicación puede ahora funcionar normalmente');
  console.log('\n  🎯 Próximo paso: Ejecutar la aplicación');
  console.log('     npm run dev');
}

quickPopulate().catch(e => {
  console.error('\n💥 Error fatal:', e);
  process.exit(1);
});