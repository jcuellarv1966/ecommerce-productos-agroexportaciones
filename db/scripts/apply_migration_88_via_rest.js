// ============================================================
// Aplicar migración 88 via Supabase REST API (service_role key)
// Actualiza bios, inserta product_interests e inquiries
// para compradores internacionales b40000XX
// ============================================================

const SUPABASE_URL = 'http://ecommerceproductosagropecuarios-supabase-85e154-62-72-8-25.sslip.io';
const SERVICE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpYXQiOjE3ODEwMzU3ODEsImV4cCI6MTg5MzQ1NjAwMCwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlzcyI6InN1cGFiYXNlIn0.tpYyjybgUJsdDsT3DzYhidGzohVo-p4b1kqCIHgwUbQ';

const HEADERS = {
  'apikey': SERVICE_KEY,
  'Authorization': `Bearer ${SERVICE_KEY}`,
  'Content-Type': 'application/json',
  'Prefer': 'return=minimal',
};

async function api(method, path, body) {
  const opts = { method, headers: HEADERS };
  if (body) opts.body = JSON.stringify(body);
  const res = await fetch(`${SUPABASE_URL}${path}`, opts);
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`${method} ${path} -> ${res.status}: ${text.slice(0, 200)}`);
  }
  return res.status === 204 ? null : res.json();
}

async function main() {
  // 1. Obtener todos los perfiles internacionales (b40000XX)
  const profiles = await api('GET', '/rest/v1/profiles?select=id,company_name,country,contact_email&role=eq.buyer&or=(country.neq.Perú,country.neq.Peru,country.is.null)&id=gte.b4000000-0000-4000-a000-000000000000&id=lte.b4009999-0000-4000-a000-000000000000');
  console.log(`\n=== Perfiles b40000XX internacionales encontrados: ${profiles.length} ===`);
  profiles.forEach(p => console.log(`  ${p.id.slice(0,8)}... │ ${p.company_name || '?'} │ ${p.country}`));

  // 2. Actualizar bios
  const bios = {
    'b4000014-0000-4000-a000-000000000014': 'Importador norteamericano de frutas congeladas fundado en 2004. Sede en Montreal, Canadá. 224 empleados, opera en 9 países. 17,364 conocimientos de embarque registrados (jun 2026). Importa frutas IQF desde Perú (mango, palta, arándanos) con proveedores como Dominus S.A.C., Camposol, Frutícola Olmue y Santa Sofía del Sur. En marzo 2026 su equipo de procurement visitó Perú para fortalecer relaciones con productores ancashinos. Expandió operaciones a Corea del Sur en 2026. Canadá importó US$ 8.7M en mango IQF peruano en ene-abr 2026.',
    'b4000015-0000-4000-a000-000000000015': 'Importador estadounidense de frutas y vegetales congelados con sede en Florida. 117 registros de importación desde Casma (Ancash) en ImportInfo.us. Especializado en mango IQF y palta congelada. Perú exportó US$ 80.1M en mango trozos ene-abr 2026, con EE.UU. como principal mercado (US$ 39.9M). Campaña 2026: Perú proyecta 765,000 t de palta Hass (+7% YoY). Certificaciones requeridas: HACCP, BRC, Kosher.',
    'b4000016-0000-4000-a000-000000000016': 'Importador canadiense de frutas congeladas con 17 registros de importación desde Casma (Ancash) en ImportInfo.us. Enfocado en mango IQF, palta congelada y arilos de granada para distribución en Canadá. Canadá importó US$ 8.7M en mango IQF peruano en ene-abr 2026. Certificaciones: CFIA, HACCP.',
    'b4000017-0000-4000-a000-000000000017': 'Distribuidora de alimentos congelados con sede en Florida. 101 registros de importación desde Casma (Ancash) en ImportInfo.us. Especializada en pulpas de fruta, mango IQF y congelados para el mercado hispano en EE.UU. (62M consumidores). EE.UU. importó US$ 39.9M en mango trozos peruano en ene-abr 2026.',
    'b4000018-0000-4000-a000-000000000018': 'Importador estadounidense de productos frescos y congelados con sede en Miami. 87 importaciones desde Casma (Ancash) en ImportInfo.us. Abastece supermercados y food service en costa este de EE.UU. Perú suministró 218M lbs de palta a EE.UU. en 2025. Campaña 2026: Perú proyecta 107,000 t de palta a EE.UU. (+6%). Global GAP y GRASP requeridos.',
    'b4000019-0000-4000-a000-000000000019': 'Corporación importadora con sede en Florida. 63 registros de importación de productos peruanos desde Casma (Ancash) en ImportInfo.us. Especializada en frutas congeladas y conservas para el mercado hispano en EE.UU. Perú exportó US$ 80.1M en mango trozos ene-abr 2026.',
    'b4000020-0000-4000-a000-000000000020': 'Importador canadiense de frutas y vegetales frescos fundado en 1920. Opera desde Vancouver con conexiones globales. 24 registros de importación desde Casma (Ancash) en ImportInfo.us. Especializado en frutas frescas de temporada. Una de las empresas importadoras más antiguas de Norteamérica.',
    'b4000021-0000-4000-a000-000000000021': 'Procesador y distribuidor de frutas congeladas canadiense fundado en 1946. Sede en Abbotsford, Columbia Británica. 147 registros de importación desde Casma (Ancash) en ImportInfo.us. Pionero en importar IQF peruano a Canadá. Especialistas en mango congelado, berries IQF y arilos de granada. HACCP, BRC, Kosher, CFIA.',
    'b4000022-0000-4000-a000-000000000022': 'Trading company neerlandés integrado en Lukassen Food Group. Especializado en importación de fruta fresca de Sudamérica. Países Bajos es el principal hub de distribución europeo para la palta Hass peruana, recibiendo el 64% de las exportaciones (488,000 t estimadas 2026 según ProHass). Interesado en palta Hass del Valle Fortaleza y mango Kent de Casma.',
    'b4000023-0000-4000-a000-000000000023': 'Importador italiano de frutas y hortalizas frescas con sede en Milán. En Macfrut 2026 (Rimini, mayo 2026) sostuvo reuniones con productores ancashinos de Ediflor y representantes de la región Áncash. Italia importó 67,576 t de palta en 2025 (+142% desde 2011). Perú representa el 20% del consumo italiano de palta. Global GAP y Orgánico UE requeridos.',
    'b4000024-0000-4000-a000-000000000024': 'Importador chino de productos agroalimentarios de alta calidad con sede en Shanghai. China es el mercado de mayor crecimiento para la palta peruana. En 2026, Asia recibirá ~82,000 t de palta peruana (+8%). Puerto de Chancay (Ancash) conecta directamente con Shanghai reduciendo tránsito de 35 a 24 días. Interesado en palta Hass, arándanos y mango.',
    'b4000025-0000-4000-a000-000000000025': 'Importador y distribuidor de frutas y verduras frescas con sede en Dubái. En Macfrut 2026 mostró interés en palta Hass y aceite de palta extra virgen "Valle y Mar" de Ediflor (Ancash). Medio Oriente es un mercado emergente para la palta peruana. EAU tiene alto poder adquisitivo y demanda productos premium.',
    'b4000026-0000-4000-a000-000000000026': 'Importador ruso de frutas y hortalizas frescas con sede en Moscú. En Macfrut 2026 sostuvo reuniones con productores ancashinos. Rusia fue uno de los destinos de la primera exportación de mango de Huarmey (feb 2026: 19.6 t a Francia, España, Rusia y Países Bajos). Rusia importó US$ 18.9M en palta peruana ene-abr 2026.',
    'b4000027-0000-4000-a000-000000000027': 'Importador neerlandés de fruta fresca sudamericana. Países Bajos es el principal comprador de mango ancashino (15,000 t en 2024) y hub de distribución europeo. Compran mango Kent de Casma y palta Hass del Valle Fortaleza. Europa es el principal destino de la palta peruana (64% del total, 488,000 t estimadas 2026).',
    'b4000028-0000-4000-a000-000000000028': 'Importador surcoreano de frutas congeladas y frescas. Corea del Sur importó 2,000 t de mango ancashino en 2024. Autorizó el ingreso de palta Hass peruana para campaña 2026 (APQA). Seoul Food & Hotel 2026 generó USD 18.72M en proyecciones de negocios para Perú. Interesados en productos con certificación orgánica.',
    'b4000029-0000-4000-a000-000000000029': 'Trading company japonés especializado en importación de alimentos. Participó en FOODEX JAPAN 2026 contactando a Agrícola Chavín (Casma, Ancash). Japón autorizó la exportación de palta Hass peruana para campaña 2026. Puerto de Chancay facilita logística directa a Asia. Interesado en mango IQF y arándanos frescos.',
    'b4000030-0000-4000-a000-000000000030': 'Importador francés de frutas y verduras frescas premium. Francia es destino tradicional del mango ancashino (1,000 t en 2024) y comprador regular de espárragos del Santa. Francia importa palta Hass de productores ancashinos certificados Global GAP. Distribuye a cadenas como Carrefour y Monoprix.',
    'b4000031-0000-4000-a000-000000000031': 'Importador español de frutas y hortalizas. España es el segundo destino de la palta Hass peruana (US$ 103.4M en ene-abr 2026) y segundo mercado del mango ancashino (6,000 t en 2024). Distribuye a cadenas como Mercadona y Carrefour. Global GAP y GRASP requeridos.',
    'b4000032-0000-4000-a000-000000000032': 'Importador británico de productos frescos. Reino Unido es destino de la palta Hass del Valle Fortaleza y mango ancashino (2,000 t). UK importó US$ 35.9M en palta peruana ene-abr 2026. Abastece a cadenas como Tesco, Sainsbury y Waitrose. Global GAP, GRASP y Rainforest Alliance requeridos.',
  };

  // 3. Product interests por buyer
  const interests = {
    'b4000014-0000-4000-a000-000000000014': [
      { product_category: 'frutas', product_name: 'Mango Kent Congelado IQF', priority: 'high', estimated_quantity: 100000, notes: 'Proveedores actuales: Dominus S.A.C., Camposol. Nature\'s Touch es el mayor importador de IQF peruano a Canadá.' },
      { product_category: 'frutas', product_name: 'Palta Hass Congelada IQF', priority: 'high', estimated_quantity: 80000, notes: 'Palta congelada IQF: Perú exportó >US$ 100M en 2025 (+16% YoY). Nature\'s Touch visitó Perú en mar 2026.' },
    ],
    'b4000015-0000-4000-a000-000000000015': [
      { product_category: 'frutas', product_name: 'Mango Kent Congelado IQF', priority: 'high', estimated_quantity: 60000, notes: '117 registros de importación desde Casma (ImportInfo.us). EE.UU. importó US$ 39.9M en mango trozos peruano ene-abr 2026.' },
      { product_category: 'frutas', product_name: 'Palta Hass Congelada IQF', priority: 'medium', estimated_quantity: 30000, notes: 'Palta congelada IQF para distribución en costa este de EE.UU.' },
    ],
    'b4000016-0000-4000-a000-000000000016': [
      { product_category: 'frutas', product_name: 'Mango Kent Congelado IQF', priority: 'high', estimated_quantity: 40000, notes: '17 registros de importación desde Casma (ImportInfo.us). CFIA, HACCP requeridos.' },
      { product_category: 'frutas', product_name: 'Arilos de Granada', priority: 'medium', estimated_quantity: 15000, notes: 'Arilos IQF de granada para supermercados canadienses.' },
    ],
    'b4000017-0000-4000-a000-000000000017': [
      { product_category: 'frutas', product_name: 'Mango Kent Congelado IQF', priority: 'high', estimated_quantity: 50000, notes: '101 registros de importación desde Casma (ImportInfo.us). Distribuye para mercado latino en EE.UU. (62M hispanos).' },
      { product_category: 'frutas', product_name: 'Maracuyá IQF', priority: 'medium', estimated_quantity: 20000, notes: 'Pulpa de maracuyá congelada para industria de jugos.' },
    ],
    'b4000018-0000-4000-a000-000000000018': [
      { product_category: 'frutas', product_name: 'Palta Hass', priority: 'high', estimated_quantity: 50000, notes: '87 importaciones desde Casma (ImportInfo.us). Abastece supermercados y food service en costa este de EE.UU.' },
      { product_category: 'hortalizas', product_name: 'Espárragos Verdes', priority: 'medium', estimated_quantity: 20000, notes: 'Espárrago verde fresco del Santa. Calibres L y XL.' },
    ],
    'b4000019-0000-4000-a000-000000000019': [
      { product_category: 'frutas', product_name: 'Mango Kent Congelado IQF', priority: 'high', estimated_quantity: 30000, notes: '63 registros de importación desde Casma (ImportInfo.us). HACCP requerido.' },
      { product_category: 'frutas', product_name: 'Arándanos IQF', priority: 'medium', estimated_quantity: 15000, notes: 'Arándanos IQF para food service y retail. Mercado hispano en Florida.' },
    ],
    'b4000020-0000-4000-a000-000000000020': [
      { product_category: 'frutas', product_name: 'Palta Hass', priority: 'high', estimated_quantity: 40000, notes: '24 registros de importación desde Casma (ImportInfo.us). Importador de Vancouver. Palta de contra-estación.' },
      { product_category: 'frutas', product_name: 'Arándanos Frescos', priority: 'medium', estimated_quantity: 15000, notes: 'Arándano fresco para mercado canadiense. Ventana diciembre-marzo.' },
    ],
    'b4000021-0000-4000-a000-000000000021': [
      { product_category: 'frutas', product_name: 'Mango Kent Congelado IQF', priority: 'high', estimated_quantity: 70000, notes: '147 registros de importación desde Casma (ImportInfo.us). Pionero IQF peruano a Canadá. HACCP, BRC, Kosher.' },
      { product_category: 'frutas', product_name: 'Fresas IQF', priority: 'medium', estimated_quantity: 25000, notes: 'Fresa IQF para industria de helados y repostería en Canadá.' },
    ],
    'b4000022-0000-4000-a000-000000000022': [
      { product_category: 'frutas', product_name: 'Palta Hass', priority: 'high', estimated_quantity: 50000, notes: 'Países Bajos recibe 64% palta peruana (488K t estimadas 2026). Global Fresh Trading (Lukassen Food Group) busca palta del Valle Fortaleza.' },
      { product_category: 'frutas', product_name: 'Mango Kent', priority: 'medium', estimated_quantity: 20000, notes: 'Países Bajos hub del mango ancashino (15,000 t en 2024).' },
    ],
    'b4000023-0000-4000-a000-000000000023': [
      { product_category: 'frutas', product_name: 'Palta Hass', priority: 'high', estimated_quantity: 30000, notes: 'Macfrut 2026: contacto con productores ancashinos. Italia importó 67,576 t palta 2025, Perú=20% consumo.' },
      { product_category: 'frutas', product_name: 'Mango Kent', priority: 'medium', estimated_quantity: 15000, notes: 'Mango fresco para mercado italiano. Global GAP y Orgánico UE requeridos.' },
    ],
    'b4000024-0000-4000-a000-000000000024': [
      { product_category: 'frutas', product_name: 'Palta Hass', priority: 'high', estimated_quantity: 40000, notes: 'China importó US$ 43.8M palta peruana ene-abr 2026 (78% market share). Puerto Chancay reduce tránsito a 24 días.' },
      { product_category: 'frutas', product_name: 'Arándanos Frescos', priority: 'high', estimated_quantity: 25000, notes: 'China aprobó importación de arándanos frescos peruanos.' },
      { product_category: 'frutas', product_name: 'Mango Kent Congelado IQF', priority: 'medium', estimated_quantity: 20000, notes: 'Mango IQF para industria china de jugos.' },
    ],
    'b4000025-0000-4000-a000-000000000025': [
      { product_category: 'frutas', product_name: 'Palta Hass', priority: 'high', estimated_quantity: 10000, notes: 'Interés en Macfrut 2026. Hoteles de lujo y retail gourmet en Dubái.' },
      { product_category: 'otros', product_name: 'Aceite de Palta Extra Virgen', priority: 'medium', estimated_quantity: 5000, notes: 'Aceite de palta "Valle y Mar" de Ediflor (Ancash).' },
    ],
    'b4000026-0000-4000-a000-000000000026': [
      { product_category: 'frutas', product_name: 'Palta Hass', priority: 'high', estimated_quantity: 25000, notes: 'Macfrut 2026: contacto con productores ancashinos. Rusia importó US$ 18.9M palta peruana ene-abr 2026.' },
      { product_category: 'frutas', product_name: 'Mango Kent', priority: 'medium', estimated_quantity: 15000, notes: 'Primera exportación mango Huarmey a Rusia feb 2026. Global GAP requerido.' },
    ],
    'b4000027-0000-4000-a000-000000000027': [
      { product_category: 'frutas', product_name: 'Palta Hass', priority: 'high', estimated_quantity: 30000, notes: 'Países Bajos hub europeo: 64% palta peruana. Royal Fruit Holland busca palta del Valle Fortaleza.' },
      { product_category: 'frutas', product_name: 'Arándanos Frescos', priority: 'low', estimated_quantity: 10000, notes: 'Arándano fresco de contra-estación para distribución europea.' },
    ],
    'b4000028-0000-4000-a000-000000000028': [
      { product_category: 'frutas', product_name: 'Mango Kent Congelado IQF', priority: 'high', estimated_quantity: 30000, notes: 'Corea importó 2,000 t mango ancashino en 2024. Seoul Food 2026: USD 18.72M.' },
      { product_category: 'frutas', product_name: 'Palta Hass', priority: 'medium', estimated_quantity: 15000, notes: 'Corea autorizó ingreso palta Hass peruana campaña 2026 (APQA). +14% volumen.' },
    ],
    'b4000029-0000-4000-a000-000000000029': [
      { product_category: 'frutas', product_name: 'Mango Kent Congelado IQF', priority: 'high', estimated_quantity: 20000, notes: 'Contactó a Agrícola Chavín en FOODEX JAPAN 2026. Agroexportaciones +14.4%.' },
      { product_category: 'frutas', product_name: 'Arándanos Frescos', priority: 'medium', estimated_quantity: 10000, notes: 'Arándano fresco premium para Japón. Puerto Chancay facilita logística.' },
    ],
    'b4000030-0000-4000-a000-000000000030': [
      { product_category: 'frutas', product_name: 'Palta Hass', priority: 'high', estimated_quantity: 20000, notes: 'Francia destino tradicional palta Hass peruana. Campaña 2026: 765,000 t palta peruana.' },
      { product_category: 'frutas', product_name: 'Mango Kent', priority: 'medium', estimated_quantity: 8000, notes: 'Francia recibió 1,000 t mango ancashino en 2024.' },
    ],
    'b4000031-0000-4000-a000-000000000031': [
      { product_category: 'frutas', product_name: 'Palta Hass', priority: 'high', estimated_quantity: 30000, notes: 'España importó US$ 103.4M palta peruana ene-abr 2026 (169,596 t en 2025, +23.38%). #1 mercado europeo.' },
      { product_category: 'frutas', product_name: 'Mango Kent', priority: 'medium', estimated_quantity: 15000, notes: 'España segundo mercado mango ancashino (6,000 t en 2024).' },
    ],
    'b4000032-0000-4000-a000-000000000032': [
      { product_category: 'frutas', product_name: 'Palta Hass', priority: 'high', estimated_quantity: 25000, notes: 'UK importó US$ 35.9M palta peruana ene-abr 2026. Abastece Tesco, Waitrose. Global GAP.' },
      { product_category: 'frutas', product_name: 'Mango Kent', priority: 'medium', estimated_quantity: 15000, notes: 'Mango ancashino: 2,000 t a UK. Global GAP, GRASP requeridos.' },
    ],
  };

  // 4. Inquiries por buyer
  const inquiries = [
    { buyer_id: 'b4000015-0000-4000-a000-000000000015', slug: 'mango-kent-iqf', name: 'Procurement Patagonia Foods', email: 'imports@patagoniafoods.com', company: 'Patagonia Foods', country: 'Estados Unidos', msg: 'Importamos frutas congeladas desde Casma (117 envíos registrados). Cotización para mango Kent IQF trozo 15x15mm. Vol: 60,000 kg/año. HACCP, Kosher.', qty: 60000, dest: 'Estados Unidos', status: 'pending' },
    { buyer_id: 'b4000016-0000-4000-a000-000000000016', slug: 'mango-kent-iqf', name: 'Procurement B.C. Frozen Foods', email: 'info@bcfrozenfoods.com', company: 'B.C. Frozen Foods Ltd', country: 'Canadá', msg: 'Compramos mango IQF desde Casma. Cotización mango Kent IQF. Vol: 40,000 kg. CFIA, HACCP.', qty: 40000, dest: 'Canadá', status: 'pending' },
    { buyer_id: 'b4000017-0000-4000-a000-000000000017', slug: 'maracuya-iqf-chavin', name: 'Procurement La Jugosita', email: 'purchasing@lajugosita.com', company: 'Distribuidora La Jugosita Inc', country: 'Estados Unidos', msg: 'Distribuimos pulpas congeladas (101 importaciones desde Casma). Cotización maracuyá IQF bolsas 1 kg.', qty: 20000, dest: 'Estados Unidos', status: 'quoted' },
    { buyer_id: 'b4000018-0000-4000-a000-000000000018', slug: 'palta-hass', name: 'Procurement Campofresco', email: 'procurement@campofresco.com', company: 'Campofresco Corp', country: 'Estados Unidos', msg: 'Importamos palta Hass desde Ancash (87 envíos Casma). Cotización FOB Callao cal.12-18.', qty: 50000, dest: 'Estados Unidos', status: 'quoted' },
    { buyer_id: 'b4000019-0000-4000-a000-000000000019', slug: 'mango-kent-iqf', name: 'Procurement Matosantos', email: 'purchasing@matosantos.com', company: 'Matosantos Commercial Corp', country: 'Estados Unidos', msg: 'Importamos frutas congeladas (63 envíos Casma). Cotización mango Kent IQF.', qty: 30000, dest: 'Estados Unidos', status: 'pending' },
    { buyer_id: 'b4000020-0000-4000-a000-000000000020', slug: 'palta-hass', name: 'Procurement David Oppenheimer', email: 'produce@oppenheimer.com', company: 'David Oppenheimer Company', country: 'Canadá', msg: 'Importamos fruta fresca desde Casma. Cotización palta Hass cal.12-20.', qty: 40000, dest: 'Canadá', status: 'pending' },
    { buyer_id: 'b4000021-0000-4000-a000-000000000021', slug: 'mango-kent-iqf', name: 'Procurement Snowcrest Foods', email: 'procurement@snowcrest.com', company: 'Snowcrest Foods Ltd.', country: 'Canadá', msg: 'Snowcrest importa IQF desde Casma (147 envíos). Cotización mango IQF 10x10/15x15mm.', qty: 70000, dest: 'Canadá', status: 'quoted' },
    { buyer_id: 'b4000023-0000-4000-a000-000000000023', slug: 'palta-hass', name: 'Dirección Importación Agrofrutos Italia', email: 'import@agrofrutositalia.it', company: 'Agrofrutos Italia S.r.l.', country: 'Italia', msg: 'Macfrut 2026: contacto con productores ancashinos. Italia 67,576 t palta (2025).', qty: 30000, dest: 'Italia', status: 'pending' },
    { buyer_id: 'b4000024-0000-4000-a000-000000000024', slug: 'palta-hass', name: 'Procurement Shanghai Green Food', email: 'procurement@shgreenfood.cn', company: 'Shanghai Green Food Import Co. Ltd', country: 'China', msg: 'China importó US$ 43.8M palta peruana ene-abr 2026 (78% market share). Puerto Chancay.', qty: 40000, dest: 'China (Shanghai)', status: 'pending' },
    { buyer_id: 'b4000025-0000-4000-a000-000000000025', slug: 'palta-hass', name: 'Procurement Dubai Fresh Market', email: 'procurement@dubaifresh.ae', company: 'Dubai Fresh Market LLC', country: 'Emiratos Árabes Unidos', msg: 'Macfrut 2026: interés en aceite palta "Valle y Mar" Ediflor (Ancash).', qty: 10000, dest: 'Dubái, EAU', status: 'pending' },
    { buyer_id: 'b4000026-0000-4000-a000-000000000026', slug: 'mango-kent', name: 'Dirección Importación Moscow Fresh', email: 'import@moscowfresh.ru', company: 'Moscow Fresh Produce Ltd', country: 'Rusia', msg: 'Rusia destino primera exportación mango Huarmey (feb 2026). Cotización mango Kent y palta Hass.', qty: 40000, dest: 'Rusia', status: 'pending' },
    { buyer_id: 'b4000027-0000-4000-a000-000000000027', slug: 'palta-hass', name: 'Procurement Royal Fruit Holland', email: 'procurement@royalfruit.nl', company: 'Royal Fruit Holland B.V.', country: 'Países Bajos', msg: 'Compramos mango ancashino (15,000 t en 2024). Buscamos palta Hass del Valle Fortaleza.', qty: 30000, dest: 'Países Bajos', status: 'quoted' },
    { buyer_id: 'b4000028-0000-4000-a000-000000000028', slug: 'mango-kent-iqf', name: 'Procurement Seoul Fresh Food', email: 'procurement@seoulfresh.kr', company: 'Seoul Fresh Food Corp.', country: 'Corea del Sur', msg: 'Corea importó 2,000 t mango ancashino (2024). Seoul Food 2026: USD 18.72M.', qty: 30000, dest: 'Corea del Sur', status: 'pending' },
    { buyer_id: 'b4000029-0000-4000-a000-000000000029', slug: 'mango-kent-iqf', name: 'Dirección Importación Tokyo Maruichi', email: 'import@tokyomaruichi.jp', company: 'Tokyo Maruichi Trading Co.', country: 'Japón', msg: 'Contactamos a Agrícola Chavín en FOODEX JAPAN 2026. Agro-importaciones +14.4%.', qty: 20000, dest: 'Japón', status: 'pending' },
    { buyer_id: 'b4000030-0000-4000-a000-000000000030', slug: 'palta-hass', name: 'Dirección Importación Paris Premium', email: 'import@parispremiumproduce.fr', company: 'Paris Premium Produce S.A.S.', country: 'Francia', msg: 'Francia destino palta Hass ancashina. Campaña 2026: 765,000 t palta peruana.', qty: 20000, dest: 'Francia', status: 'pending' },
    { buyer_id: 'b4000032-0000-4000-a000-000000000032', slug: 'palta-hass', name: 'Procurement London Green Grocers', email: 'procurement@londongreen.co.uk', company: 'London Green Grocers Ltd', country: 'Reino Unido', msg: 'UK destino palta Valle Fortaleza. Tesco, Waitrose. Cotización palta cal.14-20.', qty: 40000, dest: 'Reino Unido', status: 'pending' },
  ];

  // 5. Primero obtener los slugs de productos para mapear a IDs
  const allProducts = await api('GET', '/rest/v1/products?select=id,slug,name&is_active=eq.true');
  const productBySlug = {};
  allProducts.forEach(p => { productBySlug[p.slug] = p; });

  console.log(`\n=== Productos encontrados: ${allProducts.length} ===`);
  Object.keys(productBySlug).forEach(s => console.log(`  ${s} -> ${productBySlug[s].id}`));

  // 6. Actualizar bios
  console.log('\n=== Actualizando bios... ===');
  for (const [id, bio] of Object.entries(bios)) {
    const profile = profiles.find(p => p.id === id);
    if (!profile) {
      console.log(`  [SKIP] ${id.slice(0,8)}... no encontrado en BD`);
      continue;
    }
    try {
      await api('PATCH', `/rest/v1/profiles?id=eq.${id}`, { bio, updated_at: new Date().toISOString() });
      console.log(`  [OK] Bio actualizada: ${profile.company_name}`);
    } catch (e) {
      console.log(`  [ERR] ${profile.company_name}: ${e.message}`);
    }
  }

  // 7. Insertar product_interests
  console.log('\n=== Insertando intereses de producto... ===');
  for (const [buyerId, items] of Object.entries(interests)) {
    const profile = profiles.find(p => p.id === buyerId);
    if (!profile) continue;
    for (const item of items) {
      try {
        // Check if exists
        const existing = await api('GET', `/rest/v1/buyer_product_interests?buyer_id=eq.${buyerId}&product_name=eq.${encodeURIComponent(item.product_name)}&select=id`);
        if (existing && existing.length > 0) {
          console.log(`  [SKIP] Ya existe: ${profile.company_name} -> ${item.product_name}`);
          continue;
        }
        await api('POST', '/rest/v1/buyer_product_interests', {
          buyer_id: buyerId,
          product_category: item.product_category,
          product_name: item.product_name,
          priority: item.priority,
          estimated_quantity: item.estimated_quantity,
          notes: item.notes,
        });
        console.log(`  [OK] ${profile.company_name} -> ${item.product_name} (${item.estimated_quantity} kg)`);
      } catch (e) {
        console.log(`  [ERR] ${profile.company_name} -> ${item.product_name}: ${e.message}`);
      }
    }
  }

  // 8. Insertar inquiries
  console.log('\n=== Insertando consultas (inquiries)... ===');
  for (const inq of inquiries) {
    const profile = profiles.find(p => p.id === inq.buyer_id);
    if (!profile) continue;
    const product = productBySlug[inq.slug];
    if (!product) {
      console.log(`  [SKIP] Producto no encontrado: ${inq.slug}`);
      continue;
    }
    try {
      const existing = await api('GET', `/rest/v1/inquiries?contact_email=eq.${encodeURIComponent(inq.email)}&select=id`);
      if (existing && existing.length > 0) {
        console.log(`  [SKIP] Ya existe inquiry para: ${inq.email}`);
        continue;
      }
      await api('POST', '/rest/v1/inquiries', {
        product_id: product.id,
        buyer_id: inq.buyer_id,
        contact_name: inq.name,
        contact_email: inq.email,
        contact_company: inq.company,
        contact_country: inq.country,
        message: inq.msg,
        quantity_kg: inq.qty,
        destination: inq.dest,
        status: inq.status,
      });
      console.log(`  [OK] ${inq.company} -> ${inq.slug} (${inq.qty} kg, ${inq.status})`);
    } catch (e) {
      console.log(`  [ERR] ${inq.company}: ${e.message}`);
    }
  }

  console.log('\n=== MIGRACIÓN 88 COMPLETADA (vía REST API) ===');
}

main().catch(e => {
  console.error('FATAL:', e);
  process.exit(1);
});
