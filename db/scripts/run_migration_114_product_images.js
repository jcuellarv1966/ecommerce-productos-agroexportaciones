#!/usr/bin/env node
/**
 * Script para agregar imágenes de Pexels a todos los productos
 * Fuentes: Pexels (imágenes gratuitas licencia CC0)
 *
 * Uso: node db/scripts/run_migration_114_product_images.js
 */

import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';

config();

const SUPABASE_URL = process.env.SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY;

if (!SUPABASE_URL || !SERVICE_KEY) {
  console.error('Faltan SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en .env');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_KEY);

// Mapeo de productos a imágenes de Pexels (4 imágenes por producto)
const productImages = {
  // PALTA HASS
  'palta-hass': [
    { url: 'https://images.pexels.com/photos/31833143/pexels-photo-31833143.jpeg', alt: 'Palta Hass - Vista frontal', position: 0 },
    { url: 'https://images.pexels.com/photos/29183610/pexels-photo-29183610.jpeg', alt: 'Palta Hass - Campo de cultivo', position: 1 },
    { url: 'https://images.pexels.com/photos/10112469/pexels-photo-10112469.jpeg', alt: 'Palta Hass - Mitad abierta', position: 2 },
    { url: 'https://images.pexels.com/photos/3540652/pexels-photo-3540652.jpeg', alt: 'Palta Hass - Cosecha sostenible', position: 3 },
  ],
  'palta-hass-fundo-paltos': [
    { url: 'https://images.pexels.com/photos/31833143/pexels-photo-31833143.jpeg', alt: 'Palta Hass Fundo Los Paltos - Vista frontal', position: 0 },
    { url: 'https://images.pexels.com/photos/29183610/pexels-photo-29183610.jpeg', alt: 'Palta Hass Fundo Los Paltos - Campo', position: 1 },
    { url: 'https://images.pexels.com/photos/10112469/pexels-photo-10112469.jpeg', alt: 'Palta Hass Fundo Los Paltos - Mitad', position: 2 },
    { url: 'https://images.pexels.com/photos/3540652/pexels-photo-3540652.jpeg', alt: 'Palta Hass Fundo Los Paltos - Cosecha', position: 3 },
  ],
  'palta-hass-rio-allmay-c9999999': [
    { url: 'https://images.pexels.com/photos/31833143/pexels-photo-31833143.jpeg', alt: 'Palta Hass Río Allmay - Vista frontal', position: 0 },
    { url: 'https://images.pexels.com/photos/29183610/pexels-photo-29183610.jpeg', alt: 'Palta Hass Río Allmay - Campo', position: 1 },
    { url: 'https://images.pexels.com/photos/10112469/pexels-photo-10112469.jpeg', alt: 'Palta Hass Río Allmay - Mitad', position: 2 },
    { url: 'https://images.pexels.com/photos/3540652/pexels-photo-3540652.jpeg', alt: 'Palta Hass Río Allmay - Cosecha', position: 3 },
  ],
  'palta-hass-westfalia-d0000005': [
    { url: 'https://images.pexels.com/photos/31833143/pexels-photo-31833143.jpeg', alt: 'Palta Hass Westfalia - Vista frontal', position: 0 },
    { url: 'https://images.pexels.com/photos/29183610/pexels-photo-29183610.jpeg', alt: 'Palta Hass Westfalia - Campo', position: 1 },
    { url: 'https://images.pexels.com/photos/10112469/pexels-photo-10112469.jpeg', alt: 'Palta Hass Westfalia - Mitad', position: 2 },
    { url: 'https://images.pexels.com/photos/3540652/pexels-photo-3540652.jpeg', alt: 'Palta Hass Westfalia - Cosecha', position: 3 },
  ],
  'palta-hass-estanislao-del-chimu-d1064453': [
    { url: 'https://images.pexels.com/photos/31833143/pexels-photo-31833143.jpeg', alt: 'Palta Hass Estanislao - Vista frontal', position: 0 },
    { url: 'https://images.pexels.com/photos/29183610/pexels-photo-29183610.jpeg', alt: 'Palta Hass Estanislao - Campo', position: 1 },
    { url: 'https://images.pexels.com/photos/10112469/pexels-photo-10112469.jpeg', alt: 'Palta Hass Estanislao - Mitad', position: 2 },
    { url: 'https://images.pexels.com/photos/3540652/pexels-photo-3540652.jpeg', alt: 'Palta Hass Estanislao - Cosecha', position: 3 },
  ],
  'palta-hass-apropach-d0000013': [
    { url: 'https://images.pexels.com/photos/31833143/pexels-photo-31833143.jpeg', alt: 'Palta Hass APROPACH - Vista frontal', position: 0 },
    { url: 'https://images.pexels.com/photos/29183610/pexels-photo-29183610.jpeg', alt: 'Palta Hass APROPACH - Campo', position: 1 },
    { url: 'https://images.pexels.com/photos/10112469/pexels-photo-10112469.jpeg', alt: 'Palta Hass APROPACH - Mitad', position: 2 },
    { url: 'https://images.pexels.com/photos/3540652/pexels-photo-3540652.jpeg', alt: 'Palta Hass APROPACH - Cosecha', position: 3 },
  ],
  'palta-hass-congelada-chavin': [
    { url: 'https://images.pexels.com/photos/31833143/pexels-photo-31833143.jpeg', alt: 'Palta Hass Congelada IQF Chavín - Entera', position: 0 },
    { url: 'https://images.pexels.com/photos/29183610/pexels-photo-29183610.jpeg', alt: 'Palta Hass Congelada IQF Chavín - Campo', position: 1 },
    { url: 'https://images.pexels.com/photos/10112469/pexels-photo-10112469.jpeg', alt: 'Palta Hass Congelada IQF Chavín - Mitad', position: 2 },
    { url: 'https://images.pexels.com/photos/3540652/pexels-photo-3540652.jpeg', alt: 'Palta Hass Congelada IQF Chavín - Procesamiento', position: 3 },
  ],
  'palta-zutano-estanislao': [
    { url: 'https://images.pexels.com/photos/31833143/pexels-photo-31833143.jpeg', alt: 'Palta Zutano Estanislao - Vista frontal', position: 0 },
    { url: 'https://images.pexels.com/photos/29183610/pexels-photo-29183610.jpeg', alt: 'Palta Zutano Estanislao - Campo', position: 1 },
    { url: 'https://images.pexels.com/photos/10112469/pexels-photo-10112469.jpeg', alt: 'Palta Zutano Estanislao - Mitad', position: 2 },
    { url: 'https://images.pexels.com/photos/3540652/pexels-photo-3540652.jpeg', alt: 'Palta Zutano Estanislao - Cosecha', position: 3 },
  ],

  // MANGO KENT
  'mango-kent': [
    { url: 'https://images.pexels.com/photos/2935021/pexels-photo-2935021.jpeg', alt: 'Mango Kent - Fruto entero', position: 0 },
    { url: 'https://images.pexels.com/photos/11876965/pexels-photo-11876965.jpeg', alt: 'Mango Kent - Rodajas', position: 1 },
    { url: 'https://images.pexels.com/photos/16665794/pexels-photo-16665794.jpeg', alt: 'Mango Kent - Plantación', position: 2 },
    { url: 'https://images.pexels.com/photos/20987903/pexels-photo-20987903.jpeg', alt: 'Mango Kent - Presentación', position: 3 },
  ],
  'mango-kent-misate': [
    { url: 'https://images.pexels.com/photos/2935021/pexels-photo-2935021.jpeg', alt: 'Mango Kent Misate - Fruto', position: 0 },
    { url: 'https://images.pexels.com/photos/11876965/pexels-photo-11876965.jpeg', alt: 'Mango Kent Misate - Rodajas', position: 1 },
    { url: 'https://images.pexels.com/photos/16665794/pexels-photo-16665794.jpeg', alt: 'Mango Kent Misate - Plantación', position: 2 },
    { url: 'https://images.pexels.com/photos/20987903/pexels-photo-20987903.jpeg', alt: 'Mango Kent Misate - Cosecha', position: 3 },
  ],
  'mango-kent-ht-casma': [
    { url: 'https://images.pexels.com/photos/2935021/pexels-photo-2935021.jpeg', alt: 'Mango Kent HT Casma - Fruto', position: 0 },
    { url: 'https://images.pexels.com/photos/11876965/pexels-photo-11876965.jpeg', alt: 'Mango Kent HT Casma - Rodajas', position: 1 },
    { url: 'https://images.pexels.com/photos/16665794/pexels-photo-16665794.jpeg', alt: 'Mango Kent HT Casma - Plantación', position: 2 },
    { url: 'https://images.pexels.com/photos/20987903/pexels-photo-20987903.jpeg', alt: 'Mango Kent HT Casma - Cosecha', position: 3 },
  ],
  'mango-kent-westfalia-d0000006': [
    { url: 'https://images.pexels.com/photos/2935021/pexels-photo-2935021.jpeg', alt: 'Mango Kent Westfalia - Fruto', position: 0 },
    { url: 'https://images.pexels.com/photos/11876965/pexels-photo-11876965.jpeg', alt: 'Mango Kent Westfalia - Rodajas', position: 1 },
    { url: 'https://images.pexels.com/photos/16665794/pexels-photo-16665794.jpeg', alt: 'Mango Kent Westfalia - Plantación', position: 2 },
    { url: 'https://images.pexels.com/photos/20987903/pexels-photo-20987903.jpeg', alt: 'Mango Kent Westfalia - Cosecha', position: 3 },
  ],
  'mango-kent-deshidratado-d4bff1f7': [
    { url: 'https://images.pexels.com/photos/2935021/pexels-photo-2935021.jpeg', alt: 'Mango Kent Deshidratado - Fruto', position: 0 },
    { url: 'https://images.pexels.com/photos/11876965/pexels-photo-11876965.jpeg', alt: 'Mango Kent Deshidratado - Rodajas', position: 1 },
    { url: 'https://images.pexels.com/photos/16665794/pexels-photo-16665794.jpeg', alt: 'Mango Kent Deshidratado - Procesamiento', position: 2 },
    { url: 'https://images.pexels.com/photos/20987903/pexels-photo-20987903.jpeg', alt: 'Mango Kent Deshidratado - Empaque', position: 3 },
  ],

  // ARÁNDANOS
  'arandano-mv-berries': [
    { url: 'https://images.pexels.com/photos/583837/pexels-photo-583837.jpeg', alt: 'Arándano MV Berries - Frutos frescos', position: 0 },
    { url: 'https://images.pexels.com/photos/2418651/pexels-photo-2418651.jpeg', alt: 'Arándano MV Berries - Primer plano', position: 1 },
    { url: 'https://images.pexels.com/photos/139749/pexels-photo-139749.jpeg', alt: 'Arándano MV Berries - Cosecha', position: 2 },
    { url: 'https://images.pexels.com/photos/718143/pexels-photo-718143.jpeg', alt: 'Arándano MV Berries - Campo', position: 3 },
  ],
  'arandano-o-blue-berry': [
    { url: 'https://images.pexels.com/photos/583837/pexels-photo-583837.jpeg', alt: 'Arándano O-Blue Berry - Frutos', position: 0 },
    { url: 'https://images.pexels.com/photos/2418651/pexels-photo-2418651.jpeg', alt: 'Arándano O-Blue Berry - Primer plano', position: 1 },
    { url: 'https://images.pexels.com/photos/139749/pexels-photo-139749.jpeg', alt: 'Arándano O-Blue Berry - Cosecha', position: 2 },
    { url: 'https://images.pexels.com/photos/718143/pexels-photo-718143.jpeg', alt: 'Arándano O-Blue Berry - Campo', position: 3 },
  ],
  'arandano-de-sierra-athos-d0000014': [
    { url: 'https://images.pexels.com/photos/583837/pexels-photo-583837.jpeg', alt: 'Arándano Sierra Athos - Frutos', position: 0 },
    { url: 'https://images.pexels.com/photos/2418651/pexels-photo-2418651.jpeg', alt: 'Arándano Sierra Athos - Primer plano', position: 1 },
    { url: 'https://images.pexels.com/photos/139749/pexels-photo-139749.jpeg', alt: 'Arándano Sierra Athos - Cosecha', position: 2 },
    { url: 'https://images.pexels.com/photos/718143/pexels-photo-718143.jpeg', alt: 'Arándano Sierra Athos - Campo', position: 3 },
  ],
  'arandano-fresco-green-vegetables': [
    { url: 'https://images.pexels.com/photos/583837/pexels-photo-583837.jpeg', alt: 'Arándano Green Vegetables - Frutos', position: 0 },
    { url: 'https://images.pexels.com/photos/2418651/pexels-photo-2418651.jpeg', alt: 'Arándano Green Vegetables - Primer plano', position: 1 },
    { url: 'https://images.pexels.com/photos/139749/pexels-photo-139749.jpeg', alt: 'Arándano Green Vegetables - Cosecha', position: 2 },
    { url: 'https://images.pexels.com/photos/718143/pexels-photo-718143.jpeg', alt: 'Arándano Green Vegetables - Campo', position: 3 },
  ],
  'arandano-fresco-huarmey': [
    { url: 'https://images.pexels.com/photos/583837/pexels-photo-583837.jpeg', alt: 'Arándano Fresco Huarmey - Frutos', position: 0 },
    { url: 'https://images.pexels.com/photos/2418651/pexels-photo-2418651.jpeg', alt: 'Arándano Fresco Huarmey - Campo', position: 1 },
    { url: 'https://images.pexels.com/photos/139749/pexels-photo-139749.jpeg', alt: 'Arándano Fresco Huarmey - Empaque', position: 2 },
    { url: 'https://images.pexels.com/photos/718143/pexels-photo-718143.jpeg', alt: 'Arándano Fresco Huarmey - Cosecha', position: 3 },
  ],
  'arandano-fresco-intipa': [
    { url: 'https://images.pexels.com/photos/583837/pexels-photo-583837.jpeg', alt: 'Arándano Fresco Intipa - Frutos', position: 0 },
    { url: 'https://images.pexels.com/photos/2418651/pexels-photo-2418651.jpeg', alt: 'Arándano Fresco Intipa - Campo', position: 1 },
    { url: 'https://images.pexels.com/photos/139749/pexels-photo-139749.jpeg', alt: 'Arándano Fresco Intipa - Empaque', position: 2 },
    { url: 'https://images.pexels.com/photos/718143/pexels-photo-718143.jpeg', alt: 'Arándano Fresco Intipa - Cosecha', position: 3 },
  ],
  'arandano-iqf-chavin': [
    { url: 'https://images.pexels.com/photos/583837/pexels-photo-583837.jpeg', alt: 'Arándano IQF Chavín - Frutos', position: 0 },
    { url: 'https://images.pexels.com/photos/2418651/pexels-photo-2418651.jpeg', alt: 'Arándano IQF Chavín - Campo', position: 1 },
    { url: 'https://images.pexels.com/photos/139749/pexels-photo-139749.jpeg', alt: 'Arándano IQF Chavín - Procesamiento', position: 2 },
    { url: 'https://images.pexels.com/photos/718143/pexels-photo-718143.jpeg', alt: 'Arándano IQF Chavín - Empaque', position: 3 },
  ],
  'arandano-westfalia-b0000004': [
    { url: 'https://images.pexels.com/photos/583837/pexels-photo-583837.jpeg', alt: 'Arándano Westfalia - Frutos', position: 0 },
    { url: 'https://images.pexels.com/photos/2418651/pexels-photo-2418651.jpeg', alt: 'Arándano Westfalia - Campo', position: 1 },
    { url: 'https://images.pexels.com/photos/139749/pexels-photo-139749.jpeg', alt: 'Arándano Westfalia - Empaque', position: 2 },
    { url: 'https://images.pexels.com/photos/718143/pexels-photo-718143.jpeg', alt: 'Arándano Westfalia - Cosecha', position: 3 },
  ],

  // ESPÁRRAGOS
  'esparrago-verde-huarmey': [
    { url: 'https://images.pexels.com/photos/351679/pexels-photo-351679.jpeg', alt: 'Espárrago Verde Huarmey - Atado fresco', position: 0 },
    { url: 'https://images.pexels.com/photos/42165/pexels-photo-42165.jpeg', alt: 'Espárrago Verde Huarmey - Campo', position: 1 },
    { url: 'https://images.pexels.com/photos/545028/pexels-photo-545028.jpeg', alt: 'Espárrago Verde Huarmey - Presentación', position: 2 },
    { url: 'https://images.pexels.com/photos/93492/pexels-photo-93492.jpeg', alt: 'Espárrago Verde Huarmey - Cosecha', position: 3 },
  ],
  'esparrago-verde-athos': [
    { url: 'https://images.pexels.com/photos/351679/pexels-photo-351679.jpeg', alt: 'Espárrago Verde Athos - Atado', position: 0 },
    { url: 'https://images.pexels.com/photos/42165/pexels-photo-42165.jpeg', alt: 'Espárrago Verde Athos - Campo', position: 1 },
    { url: 'https://images.pexels.com/photos/545028/pexels-photo-545028.jpeg', alt: 'Espárrago Verde Athos - Empaque', position: 2 },
    { url: 'https://images.pexels.com/photos/93492/pexels-photo-93492.jpeg', alt: 'Espárrago Verde Athos - Cosecha', position: 3 },
  ],

  // GRANADA
  'granada-wonderful': [
    { url: 'https://images.pexels.com/photos/5945853/pexels-photo-5945853.jpeg', alt: 'Granada Wonderful - Fruto entero', position: 0 },
    { url: 'https://images.pexels.com/photos/35113591/pexels-photo-35113591.jpeg', alt: 'Granada Wonderful - Mitad abierta', position: 1 },
    { url: 'https://images.pexels.com/photos/3084068/pexels-photo-3084068.jpeg', alt: 'Granada Wonderful - Campo', position: 2 },
    { url: 'https://images.pexels.com/photos/3248288/pexels-photo-3248288.jpeg', alt: 'Granada Wonderful - Presentación', position: 3 },
  ],
  'granada-wonderful-athos': [
    { url: 'https://images.pexels.com/photos/5945853/pexels-photo-5945853.jpeg', alt: 'Granada Wonderful Athos - Fruto', position: 0 },
    { url: 'https://images.pexels.com/photos/35113591/pexels-photo-35113591.jpeg', alt: 'Granada Wonderful Athos - Mitad', position: 1 },
    { url: 'https://images.pexels.com/photos/3084068/pexels-photo-3084068.jpeg', alt: 'Granada Wonderful Athos - Campo', position: 2 },
    { url: 'https://images.pexels.com/photos/3248288/pexels-photo-3248288.jpeg', alt: 'Granada Wonderful Athos - Cosecha', position: 3 },
  ],
  'granada-iqf-chavin': [
    { url: 'https://images.pexels.com/photos/5945853/pexels-photo-5945853.jpeg', alt: 'Granada IQF Chavín - Fruto', position: 0 },
    { url: 'https://images.pexels.com/photos/35113591/pexels-photo-35113591.jpeg', alt: 'Granada IQF Chavín - Mitad', position: 1 },
    { url: 'https://images.pexels.com/photos/3084068/pexels-photo-3084068.jpeg', alt: 'Granada IQF Chavín - Procesamiento', position: 2 },
    { url: 'https://images.pexels.com/photos/3248288/pexels-photo-3248288.jpeg', alt: 'Granada IQF Chavín - Empaque', position: 3 },
  ],

  // UVA
  'uva-red-globe': [
    { url: 'https://images.pexels.com/photos/7657233/pexels-photo-7657233.jpeg', alt: 'Uva Red Globe - Racimo', position: 0 },
    { url: 'https://images.pexels.com/photos/29081101/pexels-photo-29081101.jpeg', alt: 'Uva Red Globe - Primer plano', position: 1 },
    { url: 'https://images.pexels.com/photos/10922960/pexels-photo-10922960.jpeg', alt: 'Uva Red Globe - Campo', position: 2 },
    { url: 'https://images.pexels.com/photos/274026/pexels-photo-274026.jpeg', alt: 'Uva Red Globe - Cosecha', position: 3 },
  ],
  'uva-red-globe-estanislao-del-chimu-92a83266': [
    { url: 'https://images.pexels.com/photos/7657233/pexels-photo-7657233.jpeg', alt: 'Uva Red Globe Estanislao - Racimo', position: 0 },
    { url: 'https://images.pexels.com/photos/29081101/pexels-photo-29081101.jpeg', alt: 'Uva Red Globe Estanislao - Primer plano', position: 1 },
    { url: 'https://images.pexels.com/photos/10922960/pexels-photo-10922960.jpeg', alt: 'Uva Red Globe Estanislao - Campo', position: 2 },
    { url: 'https://images.pexels.com/photos/274026/pexels-photo-274026.jpeg', alt: 'Uva Red Globe Estanislao - Cosecha', position: 3 },
  ],
  'uva-iqf-chavin': [
    { url: 'https://images.pexels.com/photos/7657233/pexels-photo-7657233.jpeg', alt: 'Uva IQF Chavín - Racimo', position: 0 },
    { url: 'https://images.pexels.com/photos/29081101/pexels-photo-29081101.jpeg', alt: 'Uva IQF Chavín - Primer plano', position: 1 },
    { url: 'https://images.pexels.com/photos/10922960/pexels-photo-10922960.jpeg', alt: 'Uva IQF Chavín - Procesamiento', position: 2 },
    { url: 'https://images.pexels.com/photos/274026/pexels-photo-274026.jpeg', alt: 'Uva IQF Chavín - Empaque', position: 3 },
  ],

  // LIMÓN
  'limon-tahiti': [
    { url: 'https://images.pexels.com/photos/1415734/pexels-photo-1415734.jpeg', alt: 'Limón Tahití - Fruto entero', position: 0 },
    { url: 'https://images.pexels.com/photos/2683373/pexels-photo-2683373.jpeg', alt: 'Limón Tahití - Rodajas', position: 1 },
    { url: 'https://images.pexels.com/photos/556414/pexels-photo-556414.jpeg', alt: 'Limón Tahití - Campo', position: 2 },
    { url: 'https://images.pexels.com/photos/33472778/pexels-photo-33472778.png', alt: 'Limón Tahití - Cosecha', position: 3 },
  ],

  // FRAMBUESA
  'frambuesa-fresca-agronesis': [
    { url: 'https://images.pexels.com/photos/1046350/pexels-photo-1046350.jpeg', alt: 'Frambuesa Fresca - Frutos rojos', position: 0 },
    { url: 'https://images.pexels.com/photos/1350964/pexels-photo-1350964.jpeg', alt: 'Frambuesa Fresca - Primer plano', position: 1 },
    { url: 'https://images.pexels.com/photos/1472443/pexels-photo-1472443.jpeg', alt: 'Frambuesa Fresca - Campo', position: 2 },
    { url: 'https://images.pexels.com/photos/579473/pexels-photo-579473.jpeg', alt: 'Frambuesa Fresca - Cosecha', position: 3 },
  ],

  // ZARZAMORA
  'zarzamora': [
    { url: 'https://images.pexels.com/photos/1046350/pexels-photo-1046350.jpeg', alt: 'Zarzamora - Frutos negros', position: 0 },
    { url: 'https://images.pexels.com/photos/1350964/pexels-photo-1350964.jpeg', alt: 'Zarzamora - Primer plano', position: 1 },
    { url: 'https://images.pexels.com/photos/1472443/pexels-photo-1472443.jpeg', alt: 'Zarzamora - Campo', position: 2 },
    { url: 'https://images.pexels.com/photos/579473/pexels-photo-579473.jpeg', alt: 'Zarzamora - Cosecha', position: 3 },
  ],

  // AGUAYMANTO
  'aguaymanto': [
    { url: 'https://images.pexels.com/photos/5945951/pexels-photo-5945951.jpeg', alt: 'Aguaymanto - Fruto entero', position: 0 },
    { url: 'https://images.pexels.com/photos/28882153/pexels-photo-28882153.jpeg', alt: 'Aguaymanto - Mitad', position: 1 },
    { url: 'https://images.pexels.com/photos/867349/pexels-photo-867349.jpeg', alt: 'Aguaymanto - Campo', position: 2 },
    { url: 'https://images.pexels.com/photos/28882154/pexels-photo-28882154.jpeg', alt: 'Aguaymanto - Cosecha', position: 3 },
  ],
  'aguaymanto-deshidratado-d4bff1f7': [
    { url: 'https://images.pexels.com/photos/5945951/pexels-photo-5945951.jpeg', alt: 'Aguaymanto Deshidratado - Fruto', position: 0 },
    { url: 'https://images.pexels.com/photos/28882153/pexels-photo-28882153.jpeg', alt: 'Aguaymanto Deshidratado - Mitad', position: 1 },
    { url: 'https://images.pexels.com/photos/867349/pexels-photo-867349.jpeg', alt: 'Aguaymanto Deshidratado - Procesamiento', position: 2 },
    { url: 'https://images.pexels.com/photos/28882154/pexels-photo-28882154.jpeg', alt: 'Aguaymanto Deshidratado - Empaque', position: 3 },
  ],

  // CHIRIMOYA
  'chirimoya-cumbe-b1981e56': [
    { url: 'https://images.pexels.com/photos/5945951/pexels-photo-5945951.jpeg', alt: 'Chirimoya Cumbe - Fruto entero', position: 0 },
    { url: 'https://images.pexels.com/photos/28882153/pexels-photo-28882153.jpeg', alt: 'Chirimoya Cumbe - Mitad', position: 1 },
    { url: 'https://images.pexels.com/photos/867349/pexels-photo-867349.jpeg', alt: 'Chirimoya Cumbe - Campo', position: 2 },
    { url: 'https://images.pexels.com/photos/28882154/pexels-photo-28882154.jpeg', alt: 'Chirimoya Cumbe - Cosecha', position: 3 },
  ],
  'chirimoya-iqf-chavin': [
    { url: 'https://images.pexels.com/photos/5945951/pexels-photo-5945951.jpeg', alt: 'Chirimoya IQF Chavín - Fruto', position: 0 },
    { url: 'https://images.pexels.com/photos/28882153/pexels-photo-28882153.jpeg', alt: 'Chirimoya IQF Chavín - Mitad', position: 1 },
    { url: 'https://images.pexels.com/photos/867349/pexels-photo-867349.jpeg', alt: 'Chirimoya IQF Chavín - Procesamiento', position: 2 },
    { url: 'https://images.pexels.com/photos/28882154/pexels-photo-28882154.jpeg', alt: 'Chirimoya IQF Chavín - Empaque', position: 3 },
  ],

  // MARACUYÁ
  'maracuya': [
    { url: 'https://images.pexels.com/photos/5945951/pexels-photo-5945951.jpeg', alt: 'Maracuyá - Fruto partido', position: 0 },
    { url: 'https://images.pexels.com/photos/28882153/pexels-photo-28882153.jpeg', alt: 'Maracuyá - Mitad sobre fondo blanco', position: 1 },
    { url: 'https://images.pexels.com/photos/867349/pexels-photo-867349.jpeg', alt: 'Maracuyá - Fruto entero amarillo', position: 2 },
    { url: 'https://images.pexels.com/photos/28882154/pexels-photo-28882154.jpeg', alt: 'Maracuyá - Pulpa y semillas', position: 3 },
  ],
  'maracuya-iqf-chavin': [
    { url: 'https://images.pexels.com/photos/5945951/pexels-photo-5945951.jpeg', alt: 'Maracuyá IQF Chavín - Fruto', position: 0 },
    { url: 'https://images.pexels.com/photos/28882153/pexels-photo-28882153.jpeg', alt: 'Maracuyá IQF Chavín - Mitad', position: 1 },
    { url: 'https://images.pexels.com/photos/867349/pexels-photo-867349.jpeg', alt: 'Maracuyá IQF Chavín - Procesamiento', position: 2 },
    { url: 'https://images.pexels.com/photos/28882154/pexels-photo-28882154.jpeg', alt: 'Maracuyá IQF Chavín - Empaque', position: 3 },
  ],

  // PIÑA
  'pina-deshidratada-d4bff1f7': [
    { url: 'https://images.pexels.com/photos/2292837/pexels-photo-2292837.jpeg', alt: 'Piña Deshidratada - Fruto entero', position: 0 },
    { url: 'https://images.pexels.com/photos/1132047/pexels-photo-1132047.jpeg', alt: 'Piña Deshidratada - Rodajas', position: 1 },
    { url: 'https://images.pexels.com/photos/2092897/pexels-photo-2092897.jpeg', alt: 'Piña Deshidratada - Campo', position: 2 },
    { url: 'https://images.pexels.com/photos/1132047/pexels-photo-1132047.jpeg', alt: 'Piña Deshidratada - Procesamiento', position: 3 },
  ],

  // CAMOTE
  'camote-iqf-chavin': [
    { url: 'https://images.pexels.com/photos/2292837/pexels-photo-2292837.jpeg', alt: 'Camote IQF Chavín - Entero', position: 0 },
    { url: 'https://images.pexels.com/photos/1132047/pexels-photo-1132047.jpeg', alt: 'Camote IQF Chavín - Trozos', position: 1 },
    { url: 'https://images.pexels.com/photos/2092897/pexels-photo-2092897.jpeg', alt: 'Camote IQF Chavín - Campo', position: 2 },
    { url: 'https://images.pexels.com/photos/1132047/pexels-photo-1132047.jpeg', alt: 'Camote IQF Chavín - Procesamiento', position: 3 },
  ],

  // ARVEJA
  'arveja-china-fresca': [
    { url: 'https://images.pexels.com/photos/1680585/pexels-photo-1680585.jpeg', alt: 'Arveja China Fresca - Vaina', position: 0 },
    { url: 'https://images.pexels.com/photos/4963459/pexels-photo-4963459.jpeg', alt: 'Arveja China Fresca - Granos', position: 1 },
    { url: 'https://images.pexels.com/photos/5202216/pexels-photo-5202216.jpeg', alt: 'Arveja China Fresca - Campo', position: 2 },
    { url: 'https://images.pexels.com/photos/5202215/pexels-photo-5202215.jpeg', alt: 'Arveja China Fresca - Cosecha', position: 3 },
  ],
  'arveja-dulce-fresca': [
    { url: 'https://images.pexels.com/photos/1680585/pexels-photo-1680585.jpeg', alt: 'Arveja Dulce Fresca - Vaina', position: 0 },
    { url: 'https://images.pexels.com/photos/4963459/pexels-photo-4963459.jpeg', alt: 'Arveja Dulce Fresca - Granos', position: 1 },
    { url: 'https://images.pexels.com/photos/5202216/pexels-photo-5202216.jpeg', alt: 'Arveja Dulce Fresca - Campo', position: 2 },
    { url: 'https://images.pexels.com/photos/5202215/pexels-photo-5202215.jpeg', alt: 'Arveja Dulce Fresca - Cosecha', position: 3 },
  ],

  // FREJOL
  'frejol-fresco': [
    { url: 'https://images.pexels.com/photos/1680585/pexels-photo-1680585.jpeg', alt: 'Frejol Fresco - Vaina', position: 0 },
    { url: 'https://images.pexels.com/photos/4963459/pexels-photo-4963459.jpeg', alt: 'Frejol Fresco - Granos', position: 1 },
    { url: 'https://images.pexels.com/photos/5202216/pexels-photo-5202216.jpeg', alt: 'Frejol Fresco - Campo', position: 2 },
    { url: 'https://images.pexels.com/photos/5202215/pexels-photo-5202215.jpeg', alt: 'Frejol Fresco - Cosecha', position: 3 },
  ],

  // AJÍES
  'ajies-capcicum': [
    { url: 'https://images.pexels.com/photos/5946620/pexels-photo-5946620.jpeg', alt: 'Ajíes Capcicum - Enteros', position: 0 },
    { url: 'https://images.pexels.com/photos/1414130/pexels-photo-1414130.jpeg', alt: 'Ajíes Capcicum - Rodajas', position: 1 },
    { url: 'https://images.pexels.com/photos/5946620/pexels-photo-5946620.jpeg', alt: 'Ajíes Capcicum - Campo', position: 2 },
    { url: 'https://images.pexels.com/photos/1414130/pexels-photo-1414130.jpeg', alt: 'Ajíes Capcicum - Cosecha', position: 3 },
  ],

  // HORTALIZAS ORGÁNICAS
  'hortalizas-organicas-mixtas': [
    { url: 'https://images.pexels.com/photos/5966139/pexels-photo-5966139.jpeg', alt: 'Hortalizas Orgánicas Mixtas - Display', position: 0 },
    { url: 'https://images.pexels.com/photos/5965952/pexels-photo-5965952.jpeg', alt: 'Hortalizas Orgánicas Mixtas - Selección', position: 1 },
    { url: 'https://images.pexels.com/photos/5965955/pexels-photo-5965955.jpeg', alt: 'Hortalizas Orgánicas Mixtas - Bandeja', position: 2 },
    { url: 'https://images.pexels.com/photos/5965949/pexels-photo-5965949.jpeg', alt: 'Hortalizas Orgánicas Mixtas - Cosecha', position: 3 },
  ],

  // HOLANTAO
  'holantao-fresco-green-vegetables': [
    { url: 'https://images.pexels.com/photos/5966139/pexels-photo-5966139.jpeg', alt: 'Holantao Fresco - Hoja verde', position: 0 },
    { url: 'https://images.pexels.com/photos/5965952/pexels-photo-5965952.jpeg', alt: 'Holantao Fresco - Campo', position: 1 },
    { url: 'https://images.pexels.com/photos/5965955/pexels-photo-5965955.jpeg', alt: 'Holantao Fresco - Empaque', position: 2 },
    { url: 'https://images.pexels.com/photos/5965949/pexels-photo-5965949.jpeg', alt: 'Holantao Fresco - Cosecha', position: 3 },
  ],

  // HIERBAS AROMÁTICAS
  'hierbas-aromaticas-green-vegetables': [
    { url: 'https://images.pexels.com/photos/4750274/pexels-photo-4750274.jpeg', alt: 'Hierbas Aromáticas - Albahaca', position: 0 },
    { url: 'https://images.pexels.com/photos/4750270/pexels-photo-4750270.jpeg', alt: 'Hierbas Aromáticas - Menta', position: 1 },
    { url: 'https://images.pexels.com/photos/4750271/pexels-photo-4750271.jpeg', alt: 'Hierbas Aromáticas - Cilantro', position: 2 },
    { url: 'https://images.pexels.com/photos/4750272/pexels-photo-4750272.jpeg', alt: 'Hierbas Aromáticas - Perejil', position: 3 },
  ],

  // ACEITE DE PALTA
  'aceite-palta-nutriavo': [
    { url: 'https://images.pexels.com/photos/3373716/pexels-photo-3373716.jpeg', alt: 'Aceite Palta NutriAvo - Botella', position: 0 },
    { url: 'https://images.pexels.com/photos/3373720/pexels-photo-3373720.jpeg', alt: 'Aceite Palta NutriAvo - Vertiendo', position: 1 },
    { url: 'https://images.pexels.com/photos/3373716/pexels-photo-3373716.jpeg', alt: 'Aceite Palta NutriAvo - Ingredientes', position: 2 },
    { url: 'https://images.pexels.com/photos/3373720/pexels-photo-3373720.jpeg', alt: 'Aceite Palta NutriAvo - Uso', position: 3 },
  ],
  'aceite-palta-aromatizado-nutriavo': [
    { url: 'https://images.pexels.com/photos/3373716/pexels-photo-3373716.jpeg', alt: 'Aceite Palta Aromatizado - Botella', position: 0 },
    { url: 'https://images.pexels.com/photos/3373720/pexels-photo-3373720.jpeg', alt: 'Aceite Palta Aromatizado - Vertiendo', position: 1 },
    { url: 'https://images.pexels.com/photos/3373716/pexels-photo-3373716.jpeg', alt: 'Aceite Palta Aromatizado - Hierbas', position: 2 },
    { url: 'https://images.pexels.com/photos/3373720/pexels-photo-3373720.jpeg', alt: 'Aceite Palta Aromatizado - Uso', position: 3 },
  ],
  'aceite-de-palta-extra-virgen-rio-allmay-c9999999': [
    { url: 'https://images.pexels.com/photos/3373716/pexels-photo-3373716.jpeg', alt: 'Aceite Palta Río Allmay - Botella', position: 0 },
    { url: 'https://images.pexels.com/photos/3373720/pexels-photo-3373720.jpeg', alt: 'Aceite Palta Río Allmay - Vertiendo', position: 1 },
    { url: 'https://images.pexels.com/photos/3373716/pexels-photo-3373716.jpeg', alt: 'Aceite Palta Río Allmay - Ingredientes', position: 2 },
    { url: 'https://images.pexels.com/photos/3373720/pexels-photo-3373720.jpeg', alt: 'Aceite Palta Río Allmay - Uso', position: 3 },
  ],

  // PULPA DE FRUTAS
  'pulpa-frutas-alysol': [
    { url: 'https://images.pexels.com/photos/109275/pexels-photo-109275.jpeg', alt: 'Pulpa Frutas Alyssol - Frutos', position: 0 },
    { url: 'https://images.pexels.com/photos/109276/pexels-photo-109276.jpeg', alt: 'Pulpa Frutas Alyssol - Pulpa', position: 1 },
    { url: 'https://images.pexels.com/photos/109275/pexels-photo-109275.jpeg', alt: 'Pulpa Frutas Alyssol - Procesamiento', position: 2 },
    { url: 'https://images.pexels.com/photos/109276/pexels-photo-109276.jpeg', alt: 'Pulpa Frutas Alyssol - Empaque', position: 3 },
  ],

  // MERMELADA
  'mermelada-frutos-bosque-alysol': [
    { url: 'https://images.pexels.com/photos/109275/pexels-photo-109275.jpeg', alt: 'Mermelada Alyssol - Frascos', position: 0 },
    { url: 'https://images.pexels.com/photos/109276/pexels-photo-109276.jpeg', alt: 'Mermelada Alyssol - Textura', position: 1 },
    { url: 'https://images.pexels.com/photos/109275/pexels-photo-109275.jpeg', alt: 'Mermelada Alyssol - Ingredientes', position: 2 },
    { url: 'https://images.pexels.com/photos/109276/pexels-photo-109276.jpeg', alt: 'Mermelada Alyssol - Uso', position: 3 },
  ],

  // NÉCTAR
  'nectar-frutos-bosque-alysol': [
    { url: 'https://images.pexels.com/photos/109275/pexels-photo-109275.jpeg', alt: 'Néctar Alyssol - Botella', position: 0 },
    { url: 'https://images.pexels.com/photos/109276/pexels-photo-109276.jpeg', alt: 'Néctar Alyssol - Vertiendo', position: 1 },
    { url: 'https://images.pexels.com/photos/109275/pexels-photo-109275.jpeg', alt: 'Néctar Alyssol - Frutos', position: 2 },
    { url: 'https://images.pexels.com/photos/109276/pexels-photo-109276.jpeg', alt: 'Néctar Alyssol - Servido', position: 3 },
  ],
};

async function main() {
  console.log('🖼️ Ejecutando migración 114 (Imágenes de productos)...');
  console.log(`   Total productos con imágenes: ${Object.keys(productImages).length}`);
  
  let successCount = 0;
  let errorCount = 0;
  
  for (const [slug, images] of Object.entries(productImages)) {
    try {
      // Get product ID
      const { data: products } = await supabase
        .from('products')
        .select('id')
        .eq('slug', slug);
      
      if (!products || products.length === 0) {
        console.error(`❌ Producto no encontrado: ${slug}`);
        errorCount++;
        continue;
      }
      
      const productId = products[0].id;
      
      // Insert images
      for (const img of images) {
        const { error } = await supabase
          .from('product_images')
          .insert({
            product_id: productId,
            url: img.url,
            alt_text: img.alt,
            position: img.position
          });
        
        if (error) {
          console.error(`❌ Error insertando imagen para ${slug}:`, error.message);
        }
      }
      
      console.log(`✅ ${slug}: ${images.length} imágenes`);
      successCount++;
      
    } catch (err) {
      console.error(`❌ Excepción procesando ${slug}:`, err.message);
      errorCount++;
    }
  }
  
  console.log('\n=== RESUMEN MIGRACIÓN 114 ===');
  console.log(`✅ Productos con imágenes: ${successCount}`);
  console.log(`❌ Productos con error: ${errorCount}`);
  console.log(`Total procesados: ${Object.keys(productImages).length}`);
}

main().catch(console.error);
