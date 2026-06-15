// ============================================================
// scripts/seed.js — Seed de datos en Supabase self-hosted
// Ejecutar desde la raíz del proyecto:
//   node scripts/seed.js
// ============================================================
import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

// ── Carga manual de .env (sin necesitar dotenv) ───────────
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

// ============================================================
// DEFINICIÓN DE PRODUCTORES
// 8 productores del mockData, mapeados al schema de Supabase
// ============================================================
const PRODUCER_DEFS = [
  {
    key: 'p1',
    email: 'purifor@agroancash.pe',
    full_name: 'Gerencia Cooperativa PURIFOR',
    company_name: 'Cooperativa Agraria PURIFOR',
    farm_name: 'Fundos Valle Fortaleza',
    zone: 'recuay',
    address: 'Valle Fortaleza, Bolognesi, Ancash, Perú',
    hectares: 220,
    founded_year: 2014,
    export_since: 2019,
    bio: 'Cooperativa ancashina con 48 productores y 15 sectores del Valle Fortaleza. Proyecta exportar 350 toneladas de palta Hass en 2026 (+170% vs 2025). Alianza estratégica con Antamina, Talsa, Ayni y Cedepas Norte.',
    is_verified: true,
    country: 'Perú',
    phone: '+51 943 111 001',
  },
  {
    key: 'p2',
    email: 'casma@agroancash.pe',
    full_name: 'Gerencia Asociación Valle de Casma',
    company_name: 'Asociación Valle de Casma',
    farm_name: 'Irrigación Casma - Sechín',
    zone: 'casma',
    address: 'Casma, Ancash, Perú',
    hectares: 5000,
    founded_year: 2012,
    export_since: 2015,
    bio: 'Agrupa a productores del valle de Casma, principal zona agroexportadora de mango Kent de Áncash. Fijó precio mínimo de S/ 120/java para la campaña 2026.',
    is_verified: true,
    country: 'Perú',
    phone: '+51 943 111 002',
  },
  {
    key: 'p3',
    email: 'huaylas@agroancash.pe',
    full_name: 'Gerencia Coop. Huaylas Premium',
    company_name: 'Coop. Huaylas Premium',
    farm_name: 'Fundos Callejón de Huaylas',
    zone: 'callejon_de_huaylas',
    address: 'Callejón de Huaylas, Ancash, Perú',
    hectares: 180,
    founded_year: 2016,
    export_since: 2018,
    bio: 'Cooperativa especializada en berries finos del Callejón de Huaylas. 56 productores con certificaciones Global GAP, BRC y Orgánico.',
    is_verified: true,
    country: 'Perú',
    phone: '+51 943 111 003',
  },
  {
    key: 'p4',
    email: 'coffee@agroancash.pe',
    full_name: 'Gerencia Ancash Coffee Growers',
    company_name: 'Ancash Coffee Growers',
    farm_name: 'Fincas Conchucos Alta',
    zone: 'marañon',
    address: 'Conchucos, Selva Central de Ancash, Perú',
    hectares: 320,
    founded_year: 2010,
    export_since: 2013,
    bio: 'Productores de café arábigo y cacao fino de aroma en la zona cafetalera de Conchucos a más de 1,800 msnm. Puntuación SCA 84-86. 124 socios.',
    is_verified: true,
    country: 'Perú',
    phone: '+51 943 111 004',
  },
  {
    key: 'p5',
    email: 'sierra@agroancash.pe',
    full_name: 'Gerencia Sierra Exportadora Ancash',
    company_name: 'Sierra Exportadora Ancash',
    farm_name: 'Parcelas Andinas Conchucos',
    zone: 'marañon',
    address: 'Conchucos, Ancash, Perú',
    hectares: 850,
    founded_year: 2014,
    export_since: 2016,
    bio: 'Mayor productor de granos andinos de Ancash. 210 socios y 850 ha de quinua, kiwicha, cañihua y chía orgánica certificadas EU/USDA.',
    is_verified: true,
    country: 'Perú',
    phone: '+51 943 111 005',
  },
  {
    key: 'p6',
    email: 'pacifico@agroancash.pe',
    full_name: 'Gerencia Frutos del Pacífico',
    company_name: 'Frutos del Pacífico',
    farm_name: 'Fundos Huarmey',
    zone: 'huarmey',
    address: 'Huarmey, Ancash, Perú',
    hectares: 186,
    founded_year: 2018,
    export_since: 2026,
    bio: 'Productores de mango Kent y palta Hass de Huarmey. En febrero 2026 concretaron su primera exportación de 19.6 t a Francia, España, Rusia y Países Bajos. 98 socios.',
    is_verified: false,
    country: 'Perú',
    phone: '+51 943 111 006',
  },
  {
    key: 'p7',
    email: 'allmay@agroancash.pe',
    full_name: 'Gerencia Asociación Río Allmay',
    company_name: 'Asociación Río Allmay',
    farm_name: 'Parcelas Marco - Pamparomás',
    zone: 'callejon_de_huaylas',
    address: 'Marco, Pamparomás, Huaylas, Ancash, Perú',
    hectares: 45,
    founded_year: 2024,
    export_since: 2026,
    bio: 'Pequeña organización de productores de palta Hass de Marco. En marzo 2026 realizó su primera venta directa de 5,034 kg a Añay Peruvian Fruits sin intermediarios. 38 socios.',
    is_verified: false,
    country: 'Perú',
    phone: '+51 943 111 007',
  },
  {
    key: 'p8',
    email: 'ediflor@agroancash.pe',
    full_name: 'Gerencia Asociación Ediflor',
    company_name: 'Asociación Ediflor',
    farm_name: 'Fundos Provincia del Santa',
    zone: 'santa',
    address: 'Provincia del Santa, Ancash, Perú',
    hectares: 12,
    founded_year: 2025,
    export_since: 2026,
    bio: 'Asociación de Agricultores Innovadores de Áncash con 13 productores y 12 ha de palta Hass. En 2026 realizó su primera exportación formal de 35 t a Países Bajos respaldada por SUNAT.',
    is_verified: false,
    country: 'Perú',
    phone: '+51 943 111 008',
  },
];

// ============================================================
// DEFINICIÓN DE 20 PRODUCTOS
// 8 del mockData + 12 adicionales relevantes para Ancash
// Certificaciones usan los nombres exactos del schema SQL:
//   'Global GAP' | 'SENASA' | 'Orgánico (USDA)' |
//   'Orgánico (EU)' | 'Fair Trade' | 'HACCP'
// ============================================================
const PRODUCTS_DATA = [
  // ── Productos 1-8: basados en mockData.js ────────────────

  {
    producerKey: 'p1',
    name: 'Palta Hass',
    slug: 'palta-hass',
    category: 'frutas',
    variety: 'Hass Orgánica',
    description: 'Palta Hass de calidad exportación cultivada en el Valle Fortaleza. Calibre 12-14, materia seca 24-28%, ideal para mercado europeo y asiático.',
    caliber: '12-14-16-18',
    packaging: 'Cajas cartón corrugado 4 kg neto',
    min_order_kg: 20000,
    price_usd_kg: 3.85,
    season_start: 3,
    season_end: 7,
    storage_temp_c: 6.0,
    shelf_life_days: 35,
    is_featured: true,
    certifications: ['Global GAP', 'Orgánico (USDA)', 'SENASA'],
    images: [
      { url: 'https://images.unsplash.com/photo-1601039641847-7857b994d704?auto=format&fit=crop&w=1200&q=80', alt_text: 'Palta Hass fresca exportación', position: 0 },
      { url: 'https://images.unsplash.com/photo-1519162808019-7de1683fa2ad?auto=format&fit=crop&w=1200&q=80', alt_text: 'Palta Hass cortada mitad', position: 1 },
      { url: 'https://images.unsplash.com/photo-1611080626919-7cf5a9dbab5b?auto=format&fit=crop&w=1200&q=80', alt_text: 'Palta Hass en campo', position: 2 },
    ],
  },
  {
    producerKey: 'p2',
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
    certifications: ['Global GAP', 'SENASA', 'HACCP'],
    images: [
      { url: 'https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=1200&q=80', alt_text: 'Mango Kent fruta entera', position: 0 },
      { url: 'https://images.unsplash.com/photo-1591073113125-e46713c829ed?auto=format&fit=crop&w=1200&q=80', alt_text: 'Mango Kent en árbol', position: 1 },
      { url: 'https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?auto=format&fit=crop&w=1200&q=80', alt_text: 'Mango Kent seleccionado', position: 2 },
    ],
  },
  {
    producerKey: 'p3',
    name: 'Arándanos Biloxi',
    slug: 'arandanos-biloxi',
    category: 'frutas',
    variety: 'Biloxi',
    description: 'Arándanos frescos calibre jumbo (18mm+). Firmeza >200 g/mm, 12-14° Brix, cadena de frío continua desde el Callejón de Huaylas hasta puerto.',
    caliber: 'Jumbo 18mm+',
    packaging: 'Clamshells 125g x 8 en caja 1 kg',
    min_order_kg: 500,
    price_usd_kg: 7.40,
    season_start: 8,
    season_end: 12,
    storage_temp_c: 0.5,
    shelf_life_days: 45,
    is_featured: true,
    certifications: ['SENASA', 'Global GAP', 'Orgánico (EU)'],
    images: [
      { url: 'https://images.unsplash.com/photo-1498557850523-fd3d118b962e?auto=format&fit=crop&w=1200&q=80', alt_text: 'Arándanos Biloxi frescos', position: 0 },
      { url: 'https://images.unsplash.com/photo-1502741338009-cac2772e18bc?auto=format&fit=crop&w=1200&q=80', alt_text: 'Arándanos en clamshell exportación', position: 1 },
    ],
  },
  {
    producerKey: 'p6',
    name: 'Espárragos Verdes',
    slug: 'esparragos-verdes',
    category: 'hortalizas',
    variety: 'UC-157',
    description: 'Espárrago verde variedad UC-157, calibres L (12-16mm) y XL (16mm+). Corte fresco, manojos de 1 lb, cadena de frío a 2°C para mercado norteamericano.',
    caliber: 'L 12-16mm · XL 16mm+',
    packaging: 'Manojos 1 lb · Caja 5 kg',
    min_order_kg: 10000,
    price_usd_kg: 4.10,
    season_start: null,
    season_end: null,
    storage_temp_c: 3.0,
    shelf_life_days: 21,
    is_featured: false,
    certifications: ['Global GAP', 'HACCP'],
    images: [
      { url: 'https://images.unsplash.com/photo-1515471209610-dae1c92d8777?auto=format&fit=crop&w=1200&q=80', alt_text: 'Espárragos verdes frescos', position: 0 },
      { url: 'https://images.unsplash.com/photo-1597362925123-77861d3fbac7?auto=format&fit=crop&w=1200&q=80', alt_text: 'Espárragos verdes en manojo', position: 1 },
    ],
  },
  {
    producerKey: 'p5',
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
    certifications: ['Orgánico (USDA)', 'Fair Trade', 'Global GAP'],
    images: [
      { url: 'https://images.unsplash.com/photo-1623428187969-5da2dcea5ebf?auto=format&fit=crop&w=1200&q=80', alt_text: 'Quinua blanca orgánica a granel', position: 0 },
      { url: 'https://images.unsplash.com/photo-1599058917212-d750089bc07e?auto=format&fit=crop&w=1200&q=80', alt_text: 'Quinua blanca cocida en bowl', position: 1 },
    ],
  },
  {
    producerKey: 'p4',
    name: 'Café Orgánico',
    slug: 'cafe-organico',
    category: 'otros',
    variety: 'Típica y Caturra',
    description: 'Café arábigo bajo sombra a 1,800 msnm. Tueste medio, notas a chocolate, caramelo y nuez. Puntuación SCA 84-86. Disponible en verde, grano o molido.',
    caliber: 'Grano 14-18 screen',
    packaging: 'Sacos GrainPro 60 kg',
    min_order_kg: 1000,
    price_usd_kg: 6.80,
    season_start: null,
    season_end: null,
    storage_temp_c: null,
    shelf_life_days: 365,
    is_featured: false,
    certifications: ['Orgánico (USDA)', 'Fair Trade'],
    images: [
      { url: 'https://images.unsplash.com/photo-1497515114629-f71d768fd07c?auto=format&fit=crop&w=1200&q=80', alt_text: 'Café orgánico en grano', position: 0 },
      { url: 'https://images.unsplash.com/photo-1497935586351-b67a49e012bf?auto=format&fit=crop&w=1200&q=80', alt_text: 'Planta de café arábigo Ancash', position: 1 },
    ],
  },
  {
    producerKey: 'p4',
    name: 'Cacao Fino de Aroma',
    slug: 'cacao-fino',
    category: 'otros',
    variety: 'Criollo y Trinitario',
    description: 'Cacao fino Criollo/Trinitario, fermentado 6 días en madera, secado al sol hasta 7% humedad. Perfil floral y frutal. Ideal para bean-to-bar premium.',
    caliber: 'Grano entero, >100 beans/100g',
    packaging: 'Sacos GrainPro 50 kg',
    min_order_kg: 500,
    price_usd_kg: 8.90,
    season_start: 3,
    season_end: 7,
    storage_temp_c: null,
    shelf_life_days: 730,
    is_featured: false,
    certifications: ['Orgánico (USDA)', 'Fair Trade'],
    images: [
      { url: 'https://images.unsplash.com/photo-1606312619070-d48b4c652a52?auto=format&fit=crop&w=1200&q=80', alt_text: 'Cacao fino de aroma Criollo', position: 0 },
      { url: 'https://images.unsplash.com/photo-1481391319762-47dff72954d9?auto=format&fit=crop&w=1200&q=80', alt_text: 'Mazorcas de cacao Ancash', position: 1 },
    ],
  },
  {
    producerKey: 'p5',
    name: 'Chía Orgánica',
    slug: 'chia-organica',
    category: 'otros',
    variety: 'Negra - Salvia hispanica',
    description: 'Chía negra orgánica de Conchucos a 3,000 msnm. Pureza 92%, Omega-3 ALA >18g/100g, humedad <8%. Certificada EU/USDA.',
    caliber: 'Malla 16-20',
    packaging: 'Sacos de papel 25 kg',
    min_order_kg: 1000,
    price_usd_kg: 5.20,
    season_start: 6,
    season_end: 10,
    storage_temp_c: null,
    shelf_life_days: 730,
    is_featured: false,
    certifications: ['Orgánico (USDA)', 'Fair Trade', 'Global GAP'],
    images: [
      { url: 'https://images.unsplash.com/photo-1623428187969-5da2dcea5ebf?auto=format&fit=crop&w=1200&q=80', alt_text: 'Semillas de chía negra orgánica', position: 0 },
    ],
  },

  // ── Productos 9-20: adicionales ──────────────────────────

  {
    producerKey: 'p1',
    name: 'Palta Fuerte',
    slug: 'palta-fuerte',
    category: 'frutas',
    variety: 'Fuerte - Green Gold',
    description: 'Palta Fuerte de piel lisa verde brillante. Alta demanda en Europa por sabor cremoso y bajo contenido de fibra. Valle Fortaleza, Bolognesi.',
    caliber: '16-18-20',
    packaging: 'Caja cartón corrugado 4 kg neto',
    min_order_kg: 10000,
    price_usd_kg: 3.40,
    season_start: 6,
    season_end: 9,
    storage_temp_c: 6.0,
    shelf_life_days: 28,
    is_featured: false,
    certifications: ['Global GAP', 'SENASA'],
    images: [
      { url: 'https://images.unsplash.com/photo-1519162808019-7de1683fa2ad?auto=format&fit=crop&w=1200&q=80', alt_text: 'Palta Fuerte verde brillante', position: 0 },
      { url: 'https://images.unsplash.com/photo-1601039641847-7857b994d704?auto=format&fit=crop&w=1200&q=80', alt_text: 'Palta Fuerte en caja exportación', position: 1 },
    ],
  },
  {
    producerKey: 'p8',
    name: 'Palta Hass Santa',
    slug: 'palta-hass-santa',
    category: 'frutas',
    variety: 'Hass Certificada',
    description: 'Palta Hass de la Provincia del Santa. Primera exportación formal de Ediflor: 35 t a Países Bajos, transacción documentada ante SUNAT con Peruvian Organic Farms.',
    caliber: '12-14-16',
    packaging: 'Cajas cartón corrugado 4 kg neto',
    min_order_kg: 5000,
    price_usd_kg: 3.95,
    season_start: 4,
    season_end: 8,
    storage_temp_c: 6.0,
    shelf_life_days: 35,
    is_featured: true,
    certifications: ['SENASA', 'Global GAP'],
    images: [
      { url: 'https://images.unsplash.com/photo-1611080626919-7cf5a9dbab5b?auto=format&fit=crop&w=1200&q=80', alt_text: 'Palta Hass Ediflor Santa', position: 0 },
      { url: 'https://images.unsplash.com/photo-1601039641847-7857b994d704?auto=format&fit=crop&w=1200&q=80', alt_text: 'Palta Hass Santa en caja', position: 1 },
    ],
  },
  {
    producerKey: 'p7',
    name: 'Palta Hass Allmay',
    slug: 'palta-hass-allmay',
    category: 'frutas',
    variety: 'Hass Artesanal',
    description: 'Palta Hass de la comunidad de Marco, Huaylas. Venta directa de 5,034 kg a Añay Peruvian Fruits eliminando intermediarios, articulada por Agromercado MIDAGRI.',
    caliber: '14-16-18',
    packaging: 'Cajas cartón corrugado 4 kg neto',
    min_order_kg: 1000,
    price_usd_kg: 4.10,
    season_start: 3,
    season_end: 6,
    storage_temp_c: 6.0,
    shelf_life_days: 35,
    is_featured: false,
    certifications: ['SENASA'],
    images: [
      { url: 'https://images.unsplash.com/photo-1519162808019-7de1683fa2ad?auto=format&fit=crop&w=1200&q=80', alt_text: 'Palta Hass cosecha artesanal Marco', position: 0 },
    ],
  },
  {
    producerKey: 'p2',
    name: 'Limón Tahití',
    slug: 'limon-tahiti',
    category: 'frutas',
    variety: 'Citrus latifolia',
    description: 'Limón Tahití sin semillas, piel suave verde intenso, alto rendimiento de jugo (42-48%). Producido en el valle de Casma, disponible todo el año.',
    caliber: '54-63-72 mm',
    packaging: 'Caja malla 15 kg',
    min_order_kg: 5000,
    price_usd_kg: 1.80,
    season_start: null,
    season_end: null,
    storage_temp_c: 10.0,
    shelf_life_days: 42,
    is_featured: false,
    certifications: ['SENASA', 'Global GAP'],
    images: [
      { url: 'https://images.unsplash.com/photo-1587486913049-53fc88980cfc?auto=format&fit=crop&w=1200&q=80', alt_text: 'Limón Tahití verde fresco', position: 0 },
      { url: 'https://images.unsplash.com/photo-1590868309235-ea34bed7bd7f?auto=format&fit=crop&w=1200&q=80', alt_text: 'Corte de limón Tahití jugoso', position: 1 },
    ],
  },
  {
    producerKey: 'p2',
    name: 'Pimiento Rojo California',
    slug: 'pimiento-rojo-california',
    category: 'hortalizas',
    variety: 'California Wonder',
    description: 'Pimiento rojo tipo California, paredes gruesas, color intenso. Exportación a Europa y Canadá desde el valle de Casma. Cosecha todo el año.',
    caliber: '70-80 mm diámetro ecuatorial',
    packaging: 'Caja cartón 5 kg con absorbente',
    min_order_kg: 3000,
    price_usd_kg: 2.95,
    season_start: 4,
    season_end: 10,
    storage_temp_c: 8.0,
    shelf_life_days: 21,
    is_featured: false,
    certifications: ['Global GAP', 'HACCP'],
    images: [
      { url: 'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?auto=format&fit=crop&w=1200&q=80', alt_text: 'Pimientos rojos California frescos', position: 0 },
      { url: 'https://images.unsplash.com/photo-1518977822534-7049a61ee0c2?auto=format&fit=crop&w=1200&q=80', alt_text: 'Campo de pimientos Casma', position: 1 },
    ],
  },
  {
    producerKey: 'p3',
    name: 'Fresas Festival',
    slug: 'fresas-festival',
    category: 'frutas',
    variety: 'Festival · San Andreas',
    description: 'Fresas frescas del Callejón de Huaylas con firmeza excepcional y aroma intenso. Calibre Jumbo 35mm+. Vida de anaquel superior para envíos aéreos.',
    caliber: 'Jumbo 35mm+ · Extra 30-35mm',
    packaging: 'Clamshells 250g x 8 en caja 2 kg',
    min_order_kg: 500,
    price_usd_kg: 5.80,
    season_start: 9,
    season_end: 3,
    storage_temp_c: 1.0,
    shelf_life_days: 14,
    is_featured: false,
    certifications: ['Global GAP', 'SENASA'],
    images: [
      { url: 'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?auto=format&fit=crop&w=1200&q=80', alt_text: 'Fresas Festival frescas', position: 0 },
      { url: 'https://images.unsplash.com/photo-1543528176-61b239494933?auto=format&fit=crop&w=1200&q=80', alt_text: 'Fresas en clamshell exportación', position: 1 },
    ],
  },
  {
    producerKey: 'p3',
    name: 'Frambuesas Heritage',
    slug: 'frambuesas-heritage',
    category: 'frutas',
    variety: 'Heritage · Autumn Bliss',
    description: 'Frambuesa roja del Callejón de Huaylas, color brillante, sabor dulce-ácido equilibrado. Alta demanda en Asia. Envíos aéreos a Europa y EE.UU.',
    caliber: '15-18 mm',
    packaging: 'Clamshells 125g x 8 en caja 1 kg',
    min_order_kg: 300,
    price_usd_kg: 9.20,
    season_start: 7,
    season_end: 11,
    storage_temp_c: 0.5,
    shelf_life_days: 10,
    is_featured: false,
    certifications: ['Global GAP', 'Orgánico (EU)', 'SENASA'],
    images: [
      { url: 'https://images.unsplash.com/photo-1600423115367-87ea7661688f?auto=format&fit=crop&w=1200&q=80', alt_text: 'Frambuesas Heritage rojas frescas', position: 0 },
      { url: 'https://images.unsplash.com/photo-1495570689269-d883b1224443?auto=format&fit=crop&w=1200&q=80', alt_text: 'Frambuesas en clamshell', position: 1 },
    ],
  },
  {
    producerKey: 'p5',
    name: 'Kiwicha Peruana',
    slug: 'kiwicha-oscar-blanco',
    category: 'granos',
    variety: 'Oscar Blanco - Amaranthus caudatus',
    description: 'Kiwicha blanca orgánica de Ancash. Alto contenido de lisina y proteínas completas (14-18%). Superfood andino con creciente demanda en Europa y Norteamérica.',
    caliber: '1.0 - 1.2 mm',
    packaging: 'Sacos de papel kraft 25 kg',
    min_order_kg: 2000,
    price_usd_kg: 5.60,
    season_start: 4,
    season_end: 8,
    storage_temp_c: null,
    shelf_life_days: 720,
    is_featured: false,
    certifications: ['Orgánico (USDA)', 'Orgánico (EU)', 'Fair Trade'],
    images: [
      { url: 'https://images.unsplash.com/photo-1599058917212-d750089bc07e?auto=format&fit=crop&w=1200&q=80', alt_text: 'Kiwicha granos dorados orgánicos', position: 0 },
    ],
  },
  {
    producerKey: 'p5',
    name: 'Cañihua Andina',
    slug: 'canihua-andina',
    category: 'granos',
    variety: 'Cupi - Chenopodium pallidicaule',
    description: 'Cañihua oscura orgánica de los Andes de Ancash. Mayor contenido proteico que la quinua (15-19%), tolerante a heladas. Alta demanda en Europa como superalimento.',
    caliber: '1.2 - 1.5 mm',
    packaging: 'Sacos de papel kraft 25 kg',
    min_order_kg: 1000,
    price_usd_kg: 6.20,
    season_start: 5,
    season_end: 9,
    storage_temp_c: null,
    shelf_life_days: 720,
    is_featured: false,
    certifications: ['Orgánico (USDA)', 'Fair Trade'],
    images: [
      { url: 'https://images.unsplash.com/photo-1623428187969-5da2dcea5ebf?auto=format&fit=crop&w=1200&q=80', alt_text: 'Cañihua andina granos oscuros', position: 0 },
    ],
  },
  {
    producerKey: 'p5',
    name: 'Papa Nativa Surtida',
    slug: 'papa-nativa-surtida',
    category: 'tuberculos',
    variety: 'Amarilla, Huamantanga, Peruanita, Tomasa',
    description: 'Mix de papas nativas de altura (3,500+ msnm): Amarilla, Huamantanga, Peruanita y Tomasa. Perfectas para gastronomía gourmet internacional y restaurantes Michelin.',
    caliber: '40-70 mm (Mix 4 variedades)',
    packaging: 'Bolsa malla 5 kg · Caja madera 10 kg gourmet',
    min_order_kg: 2000,
    price_usd_kg: 3.20,
    season_start: 4,
    season_end: 7,
    storage_temp_c: 8.0,
    shelf_life_days: 90,
    is_featured: false,
    certifications: ['Orgánico (EU)', 'SENASA'],
    images: [
      { url: 'https://images.unsplash.com/photo-1508313880080-c4bef0730395?auto=format&fit=crop&w=1200&q=80', alt_text: 'Mix de papas nativas andinas coloridas', position: 0 },
      { url: 'https://images.unsplash.com/photo-1518977956812-cd3dbadaaf31?auto=format&fit=crop&w=1200&q=80', alt_text: 'Variedad de papas nativas peruanas', position: 1 },
    ],
  },
  {
    producerKey: 'p5',
    name: 'Olluco Andino',
    slug: 'olluco-andino',
    category: 'tuberculos',
    variety: 'Ullucus tuberosus - Amarillo',
    description: 'Olluco amarillo andino de Ancash. Alto contenido de proteína vegetal y vitamina C. Creciente demanda gourmet en Japón, Europa y EE.UU. como tubérculo exótico.',
    caliber: '30-50 mm',
    packaging: 'Caja cartón 5 kg refrigerada',
    min_order_kg: 1000,
    price_usd_kg: 4.50,
    season_start: 5,
    season_end: 8,
    storage_temp_c: 7.0,
    shelf_life_days: 60,
    is_featured: false,
    certifications: ['Orgánico (EU)', 'SENASA'],
    images: [
      { url: 'https://images.unsplash.com/photo-1574316071802-0d684efa7bf5?auto=format&fit=crop&w=1200&q=80', alt_text: 'Ollucos amarillos andinos frescos', position: 0 },
    ],
  },
  {
    producerKey: 'p6',
    name: 'Mango Edward',
    slug: 'mango-edward-huarmey',
    category: 'frutas',
    variety: 'Edward Exportación',
    description: 'Mango Edward de Huarmey. Fruto grande (550-800g), pulpa sin fibra, sabor dulce tropical. Primera exportación exitosa de Frutos del Pacífico a Europa, febrero 2026.',
    caliber: '4-6 unidades/caja',
    packaging: 'Caja cartón 4 kg con almohadilla',
    min_order_kg: 10000,
    price_usd_kg: 2.40,
    season_start: 12,
    season_end: 3,
    storage_temp_c: 9.0,
    shelf_life_days: 25,
    is_featured: false,
    certifications: ['SENASA', 'HACCP'],
    images: [
      { url: 'https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?auto=format&fit=crop&w=1200&q=80', alt_text: 'Mango Edward fruta grande', position: 0 },
      { url: 'https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=1200&q=80', alt_text: 'Mango Edward en campo Huarmey', position: 1 },
    ],
  },
];

// ============================================================
// FUNCIÓN PRINCIPAL DE SEED
// ============================================================
async function seed() {
  console.log('\n🌱 AgroAncash — Script de Seed de Base de Datos');
  console.log('='.repeat(55));
  console.log(`   URL: ${SUPABASE_URL}`);
  console.log('='.repeat(55));

  // ── Paso 1: Obtener certificaciones del catálogo ─────────
  sep('PASO 1 · Certificaciones');
  const { data: certs, error: certsError } = await supabase
    .from('certifications')
    .select('id, name');

  if (certsError) {
    err('Error obteniendo certificaciones', certsError);
    process.exit(1);
  }

  const certMap = Object.fromEntries(certs.map(c => [c.name, c.id]));
  ok(`${certs.length} certificaciones en catálogo:`);
  certs.forEach(c => log(`${c.name}`));

  // ── Paso 2: Crear usuarios auth + perfiles + productores ─
  sep('PASO 2 · Usuarios, Perfiles y Productores');
  const producerMap = {}; // key → { profile_id, producer_id }

  for (const def of PRODUCER_DEFS) {
    log(`\n→ ${def.company_name} (${def.email})`);

    // 2a. Crear usuario auth con service_role
    const { data: userData, error: userError } = await supabase.auth.admin.createUser({
      email: def.email,
      password: 'AgroAncash2026!',
      email_confirm: true,
      user_metadata: {
        full_name: def.full_name,
        role: 'producer',
      },
    });

    let profileId;

    if (userError) {
      const isExisting =
        userError.message?.toLowerCase().includes('already') ||
        userError.code === 'email_exists';

      if (isExisting) {
        log('  Usuario ya existe, buscando...');
        const { data: allUsers } = await supabase.auth.admin.listUsers({ perPage: 200 });
        const existing = allUsers?.users?.find(u => u.email === def.email);
        if (!existing) {
          err(`No se encontró el usuario ${def.email}`, userError);
          continue;
        }
        profileId = existing.id;

        // Verificar si ya tiene productor
        const { data: existProd } = await supabase
          .from('producers')
          .select('id')
          .eq('profile_id', profileId)
          .maybeSingle();

        producerMap[def.key] = {
          profile_id: profileId,
          producer_id: existProd?.id || null,
        };
        ok(`Ya existe → producer_id: ${existProd?.id || 'sin productor aún'}`);
        continue;
      } else {
        err(`Error creando usuario ${def.email}`, userError);
        continue;
      }
    }

    profileId = userData.user.id;

    // 2b. Actualizar perfil (el trigger handle_new_user ya creó el registro base)
    const { error: profileError } = await supabase
      .from('profiles')
      .update({
        company_name: def.company_name,
        country: def.country,
        phone: def.phone,
        bio: def.bio,
        is_verified: def.is_verified,
      })
      .eq('id', profileId);

    if (profileError) err(`Actualizando perfil ${def.email}`, profileError);

    // 2c. Insertar productor
    const { data: producer, error: prodError } = await supabase
      .from('producers')
      .insert({
        profile_id: profileId,
        farm_name: def.farm_name,
        zone: def.zone,
        address: def.address,
        hectares: def.hectares,
        founded_year: def.founded_year,
        export_since: def.export_since,
        is_active: true,
      })
      .select('id')
      .single();

    if (prodError) {
      err(`Insertando productor ${def.company_name}`, prodError);
      continue;
    }

    producerMap[def.key] = { profile_id: profileId, producer_id: producer.id };
    ok(`Creado → profile: ${profileId.slice(0, 8)}... | producer: ${producer.id.slice(0, 8)}...`);
  }

  // ── Paso 3: Insertar 20 productos ───────────────────────
  sep('PASO 3 · Productos (20 registros)');

  let insertedProducts = 0;
  let insertedImages = 0;
  let insertedCerts = 0;

  for (const [index, prod] of PRODUCTS_DATA.entries()) {
    const producerInfo = producerMap[prod.producerKey];
    const producerId = producerInfo?.producer_id;

    if (!producerId) {
      err(`[${index + 1}/20] Sin producer_id para clave '${prod.producerKey}' — ${prod.name}`);
      continue;
    }

    log(`[${String(index + 1).padStart(2, '0')}/20] ${prod.name} (${prod.variety})`);

    // 3a. Insertar producto
    const { data: product, error: productError } = await supabase
      .from('products')
      .insert({
        producer_id: producerId,
        name: prod.name,
        slug: prod.slug,
        category: prod.category,
        variety: prod.variety,
        description: prod.description,
        caliber: prod.caliber,
        packaging: prod.packaging,
        min_order_kg: prod.min_order_kg,
        price_usd_kg: prod.price_usd_kg,
        season_start: prod.season_start,
        season_end: prod.season_end,
        storage_temp_c: prod.storage_temp_c,
        shelf_life_days: prod.shelf_life_days,
        is_featured: prod.is_featured,
        is_active: true,
      })
      .select('id')
      .single();

    if (productError) {
      err(`Producto ${prod.name}`, productError);
      continue;
    }

    const productId = product.id;
    insertedProducts++;

    // 3b. Insertar imágenes
    if (prod.images?.length > 0) {
      const { error: imgError } = await supabase
        .from('product_images')
        .insert(
          prod.images.map(img => ({
            product_id: productId,
            url: img.url,
            alt_text: img.alt_text,
            position: img.position,
          }))
        );
      if (imgError) {
        err(`Imágenes de ${prod.name}`, imgError);
      } else {
        insertedImages += prod.images.length;
      }
    }

    // 3c. Insertar certificaciones (solo las que existen en certMap)
    if (prod.certifications?.length > 0) {
      const certInserts = prod.certifications
        .filter(name => {
          if (!certMap[name]) {
            log(`  ⚠️  Certificación '${name}' no encontrada en catálogo, omitiendo`);
            return false;
          }
          return true;
        })
        .map(name => ({
          product_id: productId,
          certification_id: certMap[name],
        }));

      if (certInserts.length > 0) {
        const { error: certError } = await supabase
          .from('product_certifications')
          .insert(certInserts);
        if (certError) {
          err(`Certificaciones de ${prod.name}`, certError);
        } else {
          insertedCerts += certInserts.length;
        }
      }
    }

    ok(`${prod.name} · id: ${productId.slice(0, 8)}... · imgs: ${prod.images?.length || 0} · certs: ${prod.certifications?.length || 0}`);
  }

  // ── Resumen final ─────────────────────────────────────────
  sep('RESUMEN');
  console.log(`  📦 Productos insertados   : ${insertedProducts}/20`);
  console.log(`  🖼️  Imágenes insertadas    : ${insertedImages}`);
  console.log(`  🏅 Certificaciones linked : ${insertedCerts}`);
  console.log(`  👤 Productores procesados : ${Object.keys(producerMap).length}/8`);
  console.log('\n  ✅ Seed completado.\n');
}

seed().catch(e => {
  console.error('\n💥 Error fatal en seed:', e);
  process.exit(1);
});
