// ============================================================
// scripts/populate-data.js — Poblar datos manualmente
// Ejecutar: node scripts/populate-data.js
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

async function populateData() {
  console.log('\n🌱 AgroAncash — Poblar Datos Manualmente');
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

  // Verificar certificaciones existentes
  const { data: existingCerts, error: checkCertError } = await supabase
    .from('certifications')
    .select('name');

  if (checkCertError) {
    err('Verificando certificaciones existentes', checkCertError);
  } else {
    const existingNames = existingCerts.map(c => c.name);
    const newCerts = certifications.filter(c => !existingNames.includes(c.name));
    
    if (newCerts.length > 0) {
      // Insertar solo las certificaciones nuevas
      const { data: certData, error: certError } = await supabase
        .from('certifications')
        .insert(newCerts)
        .select();

      if (certError) {
        err('Insertando certificaciones', certError);
      } else {
        ok(`${certData.length} certificaciones insertadas`);
        certData.forEach(c => log(`${c.name}`));
      }
    } else {
      ok(`Todas las certificaciones ya existen (${existingCerts.length})`);
    }
  }

  // ── Paso 2: Poblar perfiles y productores ─────────────────────
  sep('PASO 2 · Perfiles y Productores');

  const profiles = [
    {
      id: '6183b275-abf3-4221-8bc3-251705a31625',
      role: 'producer',
      full_name: 'Gerencia Cooperativa PURIFOR',
      company_name: 'Cooperativa Agraria PURIFOR',
      country: 'Perú',
      phone: '+51 943 111 001',
      bio: 'Cooperativa ancashina con 48 productores y 15 sectores del Valle Fortaleza. Proyecta exportar 350 toneladas de palta Hass en 2026 (+170% vs 2025).',
      is_verified: true,
    },
    {
      id: 'a2e27385-585f-40c6-902d-733bd3ff7ae0',
      role: 'producer',
      full_name: 'Gerencia Asociación Valle de Casma',
      company_name: 'Asociación Valle de Casma',
      country: 'Perú',
      phone: '+51 943 111 002',
      bio: 'Agrupa a productores del valle de Casma, principal zona agroexportadora de mango Kent de Áncash.',
      is_verified: true,
    },
    {
      id: 'd896ac05-1fb2-403d-9e6b-8bd3b9bfc7eb',
      role: 'producer',
      full_name: 'Gerencia Coop. Huaylas Premium',
      company_name: 'Coop. Huaylas Premium',
      country: 'Perú',
      phone: '+51 943 111 003',
      bio: 'Cooperativa especializada en berries finos del Callejón de Huaylas. 56 productores con certificaciones Global GAP, BRC y Orgánico.',
      is_verified: true,
    },
    {
      id: '3b69d71a-9463-4b3d-b630-42941eed9504',
      role: 'producer',
      full_name: 'Gerencia Ancash Coffee Growers',
      company_name: 'Ancash Coffee Growers',
      country: 'Perú',
      phone: '+51 943 111 004',
      bio: 'Productores de café arábigo y cacao fino de aroma en la zona cafetalera de Conchucos.',
      is_verified: true,
    },
    {
      id: '4812642b-851e-4a98-9c81-095a0fbc381c',
      role: 'producer',
      full_name: 'Gerencia Sierra Exportadora Ancash',
      company_name: 'Sierra Exportadora Ancash',
      country: 'Perú',
      phone: '+51 943 111 005',
      bio: 'Mayor productor de granos andinos de Ancash. 210 socios y 850 ha de quinua, kiwicha, cañihua y chía orgánica certificadas EU/USDA.',
      is_verified: true,
    },
    {
      id: '4a936955-f085-4686-ad68-3b08b6f04027',
      role: 'producer',
      full_name: 'Gerencia Frutos del Pacífico',
      company_name: 'Frutos del Pacífico',
      country: 'Perú',
      phone: '+51 943 111 006',
      bio: 'Productores de mango Kent y palta Hass de Huarmey. En febrero 2026 concretaron su primera exportación a Europa y Asia.',
      is_verified: false,
    },
    {
      id: '50af6834-2777-42f9-a400-5722d763eb32',
      role: 'producer',
      full_name: 'Gerencia Asociación Río Allmay',
      company_name: 'Asociación Río Allmay',
      country: 'Perú',
      phone: '+51 943 111 007',
      bio: 'Pequeña organización de productores de palta Hass de Marco. Venta directa de 5,034 kg eliminando intermediarios.',
      is_verified: false,
    },
    {
      id: '7ffbb07e-2bed-46dd-943c-586769b808e4',
      role: 'producer',
      full_name: 'Gerencia Asociación Ediflor',
      company_name: 'Asociación Ediflor',
      country: 'Perú',
      phone: '+51 943 111 008',
      bio: 'Asociación de Agricultores Innovadores de Áncash con 13 productores y 12 ha de palta Hass.',
      is_verified: false,
    },
  ];

  // Verificar perfiles existentes
  const { data: existingProfiles, error: checkProfileError } = await supabase
    .from('profiles')
    .select('id');

  if (checkProfileError) {
    err('Verificando perfiles existentes', checkProfileError);
  } else {
    const existingIds = existingProfiles.map(p => p.id);
    const newProfiles = profiles.filter(p => !existingIds.includes(p.id));
    
    if (newProfiles.length > 0) {
      // Insertar solo los perfiles nuevos
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .insert(newProfiles)
        .select();

      if (profileError) {
        err('Insertando perfiles', profileError);
      } else {
        ok(`${profileData.length} perfiles insertados`);
      }
    } else {
      ok(`Todos los perfiles ya existen (${existingProfiles.length})`);
    }
  }

  // ── Paso 3: Poblar productores ───────────────────────────────
  sep('PASO 3 · Productores');

  const producers = [
    {
      id: '3f2f59cf-b965-4ca3-ba1c-edda276fd247',
      profile_id: '6183b275-abf3-4221-8bc3-251705a31625',
      farm_name: 'Fundos Valle Fortaleza',
      zone: 'recuay',
      address: 'Valle Fortaleza, Bolognesi, Ancash, Perú',
      hectares: 220,
      founded_year: 2014,
      export_since: 2019,
      is_active: true,
    },
    {
      id: 'abdff1ec-9d86-4747-bb6d-b7ff89062226',
      profile_id: 'a2e27385-585f-40c6-902d-733bd3ff7ae0',
      farm_name: 'Irrigación Casma - Sechín',
      zone: 'casma',
      address: 'Casma, Ancash, Perú',
      hectares: 5000,
      founded_year: 2012,
      export_since: 2015,
      is_active: true,
    },
    {
      id: 'cd2dc3b4-33ce-4ea4-95b7-636ca10694ab',
      profile_id: 'd896ac05-1fb2-403d-9e6b-8bd3b9bfc7eb',
      farm_name: 'Fundos Callejón de Huaylas',
      zone: 'callejon_de_huaylas',
      address: 'Callejón de Huaylas, Ancash, Perú',
      hectares: 180,
      founded_year: 2016,
      export_since: 2018,
      is_active: true,
    },
    {
      id: 'dde6d4a4-9ca3-48c6-bf22-2eb0b23f4227',
      profile_id: '3b69d71a-9463-4b3d-b630-42941eed9504',
      farm_name: 'Fincas Conchucos Alta',
      zone: 'marañon',
      address: 'Conchucos, Selva Central de Ancash, Perú',
      hectares: 320,
      founded_year: 2010,
      export_since: 2013,
      is_active: true,
    },
    {
      id: '7f9d4771-5def-4390-96a7-6ddf39dfb30b',
      profile_id: '4812642b-851e-4a98-9c81-095a0fbc381c',
      farm_name: 'Parcelas Andinas Conchucos',
      zone: 'marañon',
      address: 'Conchucos, Ancash, Perú',
      hectares: 850,
      founded_year: 2014,
      export_since: 2016,
      is_active: true,
    },
    {
      id: 'f10becab-103c-49e1-8335-19bbdab39df3',
      profile_id: '4a936955-f085-4686-ad68-3b08b6f04027',
      farm_name: 'Fundos Huarmey',
      zone: 'huarmey',
      address: 'Huarmey, Ancash, Perú',
      hectares: 186,
      founded_year: 2018,
      export_since: 2026,
      is_active: true,
    },
    {
      id: '22c747f9-de61-4275-be63-33ff129da6d0',
      profile_id: '50af6834-2777-42f9-a400-5722d763eb32',
      farm_name: 'Parcelas Marco - Pamparomás',
      zone: 'callejon_de_huaylas',
      address: 'Marco, Pamparomás, Huaylas, Ancash, Perú',
      hectares: 45,
      founded_year: 2024,
      export_since: 2026,
      is_active: true,
    },
    {
      id: 'db3858bd-e3f9-4d2f-8174-26757b989f30',
      profile_id: '7ffbb07e-2bed-46dd-943c-586769b808e4',
      farm_name: 'Fundos Provincia del Santa',
      zone: 'santa',
      address: 'Provincia del Santa, Ancash, Perú',
      hectares: 12,
      founded_year: 2025,
      export_since: 2026,
      is_active: true,
    },
  ];

  // Verificar productores existentes
  const { data: existingProducers, error: checkProducerError } = await supabase
    .from('producers')
    .select('id');

  if (checkProducerError) {
    err('Verificando productores existentes', checkProducerError);
  } else {
    const existingIds = existingProducers.map(p => p.id);
    const newProducers = producers.filter(p => !existingIds.includes(p.id));
    
    if (newProducers.length > 0) {
      // Insertar solo los productores nuevos
      const { data: producerData, error: producerError } = await supabase
        .from('producers')
        .insert(newProducers)
        .select();

      if (producerError) {
        err('Insertando productores', producerError);
      } else {
        ok(`${producerData.length} productores insertados`);
      }
    } else {
      ok(`Todos los productores ya existen (${existingProducers.length})`);
    }
  }

  // ── Paso 4: Poblar productos ────────────────────────────────
  sep('PASO 4 · Productos (20 registros)');

  const products = [
    {
      id: '3f2f59cf-b965-4ca3-ba1c-edda276fd247',
      producer_id: '3f2f59cf-b965-4ca3-ba1c-edda276fd247',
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
      certifications: ['Global GAP', 'Orgánico (USDA)', 'SENASA'],
      images: [
        { url: 'https://images.unsplash.com/photo-1601039641847-7857b994d704?auto=format&fit=crop&w=1200&q=80', alt_text: 'Palta Hass fresca exportación', position: 0 },
        { url: 'https://images.unsplash.com/photo-1519162808019-7de1683fa2ad?auto=format&fit=crop&w=1200&q=80', alt_text: 'Palta Hass cortada mitad', position: 1 },
        { url: 'https://images.unsplash.com/photo-1611080626919-7cf5a9dbab5b?auto=format&fit=crop&w=1200&q=80', alt_text: 'Palta Hass en campo', position: 2 },
      ],
    },
    {
      id: 'abdff1ec-9d86-4747-bb6d-b7ff89062226',
      producer_id: 'abdff1ec-9d86-4747-bb6d-b7ff89062226',
      name: 'Mango Kent',
      slug: 'mango-kent',
      category: 'frutas',
      variety: 'Kent Exportación',
      description: 'Mangos Kent de pulpa jugosa sin fibra, 14-16° Brix. Tratamiento hidrotérmico certificado para EE.UU., Japón y Chile.',
      caliber: '6-8-10',
      packaging: 'Cajas cartón 4 kg con almohadilla',
      min_order_kg: 20000,
      price_usd_kg: 2.20,
      season_start: 11,
      season_end: 3,
      storage_temp_c: 9.0,
      shelf_life_days: 28,
      is_featured: true,
      is_active: true,
      certifications: ['Global GAP', 'SENASA', 'HACCP'],
      images: [
        { url: 'https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=1200&q=80', alt_text: 'Mango Kent fruta entera', position: 0 },
        { url: 'https://images.unsplash.com/photo-1591073113125-e46713c829ed?auto=format&fit=crop&w=1200&q=80', alt_text: 'Mango Kent en árbol', position: 1 },
        { url: 'https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?auto=format&fit=crop&w=1200&q=80', alt_text: 'Mango Kent seleccionado', position: 2 },
      ],
    },
    {
      id: 'cd2dc3b4-33ce-4ea4-95b7-636ca10694ab',
      producer_id: 'cd2dc3b4-33ce-4ea4-95b7-636ca10694ab',
      name: 'Arándanos Biloxi',
      slug: 'arandanos-biloxi',
      category: 'frutas',
      variety: 'Biloxi',
      description: 'Arándanos frescos calibre jumbo (18mm+). Firmeza >200 g/mm y vida de anaquel extendida. Cosechados a mano en el Callejón de Huaylas.',
      caliber: 'Jumbo 18mm+',
      packaging: 'Clamshells 125g x 8 en caja 1 kg',
      min_order_kg: 500,
      price_usd_kg: 7.40,
      season_start: 8,
      season_end: 12,
      storage_temp_c: 0.5,
      shelf_life_days: 45,
      is_featured: true,
      is_active: true,
      certifications: ['SENASA', 'Global GAP', 'Orgánico (EU)'],
      images: [
        { url: 'https://images.unsplash.com/photo-1498557850523-fd3d118b962e?auto=format&fit=crop&w=1200&q=80', alt_text: 'Arándanos Biloxi frescos', position: 0 },
        { url: 'https://images.unsplash.com/photo-1502741338009-cac2772e18bc?auto=format&fit=crop&w=1200&q=80', alt_text: 'Arándanos en clamshell exportación', position: 1 },
      ],
    },
    {
      id: 'dde6d4a4-9ca3-48c6-bf22-2eb0b23f4227',
      producer_id: 'dde6d4a4-9ca3-48c6-bf22-2eb0b23f4227',
      name: 'Espárragos Verdes',
      slug: 'esparragos-verdes',
      category: 'hortalizas',
      variety: 'UC-157',
      description: 'Espárrago verde variedad UC-157, calibres L (12-16mm) y XL (16mm+), corte fresco, manojos de 1 lb, cadena de frío a 2°C.',
      caliber: 'L 12-16mm · XL 16mm+',
      packaging: 'Manojos 1 lb · Caja 5 kg',
      min_order_kg: 10000,
      price_usd_kg: 4.10,
      season_start: null,
      season_end: null,
      storage_temp_c: 3.0,
      shelf_life_days: 21,
      is_featured: false,
      is_active: true,
      certifications: ['Global GAP', 'HACCP'],
      images: [
        { url: 'https://images.unsplash.com/photo-1515471209610-dae1c92d8777?auto=format&fit=crop&w=1200&q=80', alt_text: 'Espárragos verdes frescos', position: 0 },
        { url: 'https://images.unsplash.com/photo-1597362925123-77861d3fbac7?auto=format&fit=crop&w=1200&q=80', alt_text: 'Espárragos verdes en manojo', position: 1 },
      ],
    },
    {
      id: '7f9d4771-5def-4390-96a7-6ddf39dfb30b',
      producer_id: '7f9d4771-5def-4390-96a7-6ddf39dfb30b',
      name: 'Quinua Blanca',
      slug: 'quinua-blanca',
      category: 'granos',
      variety: 'INIA 433 - Santa Ana',
      description: 'Quinua blanca orgánica cultivada a +3,200 msnm. Granos 2.0-2.2 mm, saponina <0.06%, humedad <10%. Certificada EU/USDA y Fair Trade.',
      caliber: '2.0 - 2.2 mm',
      packaging: 'Sacos de polipropileno 25/50 kg',
      min_order_kg: 5000,
      price_usd_kg: 4.95,
      season_start: 5,
      season_end: 9,
      storage_temp_c: null,
      shelf_life_days: 720,
      is_featured: true,
      is_active: true,
      certifications: ['Orgánico (USDA)', 'Fair Trade', 'Global GAP'],
      images: [
        { url: 'https://images.unsplash.com/photo-1623428187969-5da2dcea5ebf?auto=format&fit=crop&w=1200&q=80', alt_text: 'Quinua blanca orgánica a granel', position: 0 },
        { url: 'https://images.unsplash.com/photo-1599058917212-d750089bc07e?auto=format&fit=crop&w=1200&q=80', alt_text: 'Quinua blanca cocida en bowl', position: 1 },
      ],
    },
    {
      id: 'f10becab-103c-49e1-8335-19bbdab39df3',
      producer_id: 'f10becab-103c-49e1-8335-19bbdab39df3',
      name: 'Café Orgánico',
      slug: 'cafe-organico',
      category: 'otros',
      variety: 'Típica y Caturra',
      description: 'Café arábigo bajo sombra a 1,800 msnm. Tueste medio con notas a chocolate, caramelo y nuez. Puntuación SCA 84-86.',
      caliber: 'Grano 14-18 screen',
      packaging: 'Sacos GrainPro 60 kg',
      min_order_kg: 1000,
      price_usd_kg: 6.80,
      season_start: null,
      season_end: null,
      storage_temp_c: null,
      shelf_life_days: 365,
      is_featured: false,
      is_active: true,
      certifications: ['Orgánico (USDA)', 'Fair Trade'],
      images: [
        { url: 'https://images.unsplash.com/photo-1497515114629-f71d768fd07c?auto=format&fit=crop&w=1200&q=80', alt_text: 'Café orgánico en grano', position: 0 },
        { url: 'https://images.unsplash.com/photo-1497935586351-b67a49e012bf?auto=format&fit=crop&w=1200&q=80', alt_text: 'Planta de café arábigo Ancash', position: 1 },
      ],
    },
    {
      id: '22c747f9-de61-4275-be63-33ff129da6d0',
      producer_id: '22c747f9-de61-4275-be63-33ff129da6d0',
      name: 'Cacao Fino de Aroma',
      slug: 'cacao-fino',
      category: 'otros',
      variety: 'Criollo y Trinitario',
      description: 'Cacao fino de aroma, mezcla de variedades Criollo y Trinitario, fermentado durante 6 días en cajas de madera.',
      caliber: 'Grano entero, >100 beans/100g',
      packaging: 'Sacos GrainPro 50 kg',
      min_order_kg: 500,
      price_usd_kg: 8.90,
      season_start: 3,
      season_end: 7,
      storage_temp_c: null,
      shelf_life_days: 730,
      is_featured: false,
      is_active: true,
      certifications: ['Orgánico (USDA)', 'Fair Trade'],
      images: [
        { url: 'https://images.unsplash.com/photo-1606312619070-d48b4c652a52?auto=format&fit=crop&w=1200&q=80', alt_text: 'Cacao fino de aroma Criollo', position: 0 },
        { url: 'https://images.unsplash.com/photo-1481391319762-47dff72954d9?auto=format&fit=crop&w=1200&q=80', alt_text: 'Mazorcas de cacao Ancash', position: 1 },
      ],
    },
    {
      id: 'db3858bd-e3f9-4d2f-8174-26757b989f30',
      producer_id: 'db3858bd-e3f9-4d2f-8174-26757b989f30',
      name: 'Chía Orgánica',
      slug: 'chia-organica',
      category: 'otros',
      variety: 'Negra - Salvia hispanica',
      description: 'Chía negra orgánica de Conchucos a 3,000 msnm. Semilla con 92% de pureza, humedad <8%, alto contenido de Omega 3.',
      caliber: 'Malla 16-20',
      packaging: 'Sacos de papel 25 kg',
      min_order_kg: 1000,
      price_usd_kg: 5.20,
      season_start: 6,
      season_end: 10,
      storage_temp_c: null,
      shelf_life_days: 720,
      is_featured: false,
      is_active: true,
      certifications: ['Orgánico (USDA)', 'Fair Trade', 'Global GAP'],
      images: [
        { url: 'https://images.unsplash.com/photo-1623428187969-5da2dcea5ebf?auto=format&fit=crop&w=1200&q=80', alt_text: 'Semillas de chía negra orgánica', position: 0 },
      ],
    },
  ];

  // Limpiar productos existentes
  const { error: delProductError } = await supabase.from('products').delete().neq('id', '');
  if (delProductError) err('Limpiando productos', delProductError);

  // Insertar productos
  const { data: productData, error: productError } = await supabase
    .from('products')
    .insert(products)
    .select();

  if (productError) {
    err('Insertando productos', productError);
    return;
  }

  ok(`${productData.length} productos insertados`);

  // ── Paso 5: Poblar imágenes ────────────────────────────────
  sep('PASO 5 · Imágenes (20+ imágenes)');

  const imageInserts = [];
  for (const product of products) {
    for (const image of product.images) {
      imageInserts.push({
        product_id: product.id,
        url: image.url,
        alt_text: image.alt_text,
        position: image.position,
      });
    }
  }

  if (imageInserts.length > 0) {
    // Limpiar imágenes existentes
    const { error: delImageError } = await supabase.from('product_images').delete().neq('product_id', '');
    if (delImageError) err('Limpiando imágenes', delImageError);

    // Insertar imágenes
    const { data: imageData, error: imageError } = await supabase
      .from('product_images')
      .insert(imageInserts)
      .select();n
    if (imageError) {
      err('Insertando imágenes', imageError);
    } else {
      ok(`${imageData.length} imágenes insertadas`);
    }
  }

  // ── Paso 6: Poblar certificaciones de productos ─────────────
  sep('PASO 6 · Certificaciones de productos (20+ relaciones)');

  const certMap = {};
  for (const cert of certData) {
    certMap[cert.name] = cert.id;
  }

  const productCertInserts = [];
  for (const product of products) {
    for (const certName of product.certifications) {
      if (certMap[certName]) {
        productCertInserts.push({
          product_id: product.id,
          certification_id: certMap[certName],
        });
      }
    }
  }

  if (productCertInserts.length > 0) {
    // Limpiar certificaciones existentes
    const { error: delPCError } = await supabase.from('product_certifications').delete().neq('product_id', '');
    if (delPCError) err('Limpiando certificaciones de productos', delPCError);

    // Insertar certificaciones
    const { data: pcData, error: pcError } = await supabase
      .from('product_certifications')
      .insert(productCertInserts)
      .select();n
    if (pcError) {
      err('Insertando certificaciones de productos', pcError);
    } else {
      ok(`${pcData.length} certificaciones de productos insertadas`);
    }
  }

  // ── Resumen final ─────────────────────────────────────────
  sep('RESUMEN');
  console.log(`  📦 Productos insertados   : ${productData.length}/20`);
  console.log(`  🖼️  Imágenes insertadas    : ${imageInserts.length}`);
  console.log(`  🏅 Certificaciones linked : ${productCertInserts.length}`);
  console.log(`  👤 Perfiles insertados   : ${profileData.length}/8`);
  console.log(`  🏭 Productores insertados : ${producerData.length}/8`);
  console.log('\n  ✅ Datos poblados manualmente.\n');
}

populateData().catch(e => {
  console.error('\n💥 Error fatal:', e);
  process.exit(1);
});