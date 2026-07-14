import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);

const products = [
  {
    producer_id: 'b2000004-0000-0000-0000-000000000004', // MV Berries S.A.C.
    name: 'Arándano',
    slug: 'arandano-mv-berries',
    category: 'frutas',
    variety: 'Biloxi / Ventura',
    description: 'Arándano (blueberry) cultivado en Casma, Ancash, por MV Berries S.A.C. Fruta de color azul oscuro, sabor dulce y alto contenido de antioxidantes. Producido bajo Buenas Prácticas Agrícolas con certificación Global GAP y SENASA. Empacado en clamshell para mantener la frescura. Exportado a Estados Unidos, Unión Europea y China.',
    caliber: '12-18 mm',
    packaging: 'Clamshell 125g x 12 / Caja 1.5 kg',
    min_order_kg: 500,
    price_usd_kg: 6.2,
    season_start: 6,
    season_end: 4,
    storage_temp_c: 0.5,
    shelf_life_days: 18,
    is_featured: false,
    is_active: true,
  },
  {
    producer_id: 'b2000003-0000-0000-0000-000000000003', // O-Blue Berry E.I.R.L.
    name: 'Arándano',
    slug: 'arandano-o-blue-berry',
    category: 'frutas',
    variety: 'Emerald / Legacy',
    description: 'Arándano (blueberry) cultivado en Nuevo Chimbote, Santa, Ancash, por O-Blue Berry E.I.R.L. Fruto firme, dulce y de larga vida post-cosecha. Cultivado bajo Buenas Prácticas Agrícolas con certificación Global GAP y SENASA. Empacado en clamshell para el mercado de exportación. Principales destinos: Estados Unidos y Unión Europea.',
    caliber: '14-18 mm',
    packaging: 'Clamshell 125g x 12 / Caja 1.5 kg',
    min_order_kg: 500,
    price_usd_kg: 6.0,
    season_start: 7,
    season_end: 4,
    storage_temp_c: 0.5,
    shelf_life_days: 18,
    is_featured: false,
    is_active: true,
  },
  {
    producer_id: 'b2000006-0000-0000-0000-000000000006', // Misate Inversiones SAC
    name: 'Mango Kent',
    slug: 'mango-kent-misate',
    category: 'frutas',
    variety: 'Kent',
    description: 'Mango Kent cultivado en Buenavista Alta, Casma, por Misate Inversiones SAC. Fruta dulce, jugosa, con pulpa firme y escasa fibra (12-14° Brix). Certificado por SENASA y Global GAP. Empacado en cajas de cartón para exportación. Destinos principales: Estados Unidos y Europa.',
    caliber: '9-12',
    packaging: 'Caja cartón 4 kg / 6 kg',
    min_order_kg: 5000,
    price_usd_kg: 1.8,
    season_start: 11,
    season_end: 4,
    storage_temp_c: 12,
    shelf_life_days: 21,
    is_featured: false,
    is_active: true,
  },
  {
    producer_id: 'bc77363d-4ab3-4243-8320-56e9491a1818', // Fincas Conchucos Alta
    name: 'Chirimoya',
    slug: 'chirimoya-cumbe-conchucos',
    category: 'frutas',
    variety: 'Cumbe',
    description: 'Chirimoya (Annona cherimola) variedad Cumbe, cultivada en el Callejón de Conchucos, rivera del Marañón, Ancash. Fruta de pulpa cremosa, dulce y aromática, cultivada bajo manejo orgánico. Con ventana comercial de mayo a agosto (contraestación). Exportada en fresco a Canadá, Unión Europea y Asia.',
    caliber: '10-16 cm',
    packaging: 'Caja cartón 4 kg',
    min_order_kg: 1000,
    price_usd_kg: 3.5,
    season_start: 5,
    season_end: 8,
    storage_temp_c: 8,
    shelf_life_days: 14,
    is_featured: false,
    is_active: true,
  },
  {
    producer_id: 'bc77363d-4ab3-4243-8320-56e9491a1818', // Fincas Conchucos Alta
    name: 'Palta Hass',
    slug: 'palta-hass-conchucos',
    category: 'frutas',
    variety: 'Hass',
    description: 'Palta Hass de los valles de Conchucos, rivera del Marañón, Ancash. Fruto de piel rugosa, pulpa mantecosa y alto contenido de grasas saludables. Cultivada bajo buenas prácticas agrícolas. Exportada a Unión Europea y Estados Unidos.',
    caliber: '12-22',
    packaging: 'Caja cartón 4 kg / 10 kg',
    min_order_kg: 3000,
    price_usd_kg: 2.5,
    season_start: 3,
    season_end: 9,
    storage_temp_c: 5,
    shelf_life_days: 30,
    is_featured: false,
    is_active: true,
  },
];

const { data, error } = await supabase.from('products').insert(products).select('id, name, slug, producer_id');

if (error) { console.error('INSERT ERROR:', error); process.exit(1); }
console.log('Productos insertados correctamente:');
for (const p of data) console.log(`- ${p.name} (${p.slug}) -> ${p.producer_id}`);
