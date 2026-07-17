#!/usr/bin/env node
/**
 * Migración 115: Reemplazar imágenes de productos con set curado y pertinente
 * de Pexels (búsqueda web verificada). Elimina todas las imágenes previas
 * e inserta 4 imágenes pertinentes por cada uno de los 54 productos activos.
 *
 * Uso: node db/scripts/run_migration_115_product_images_curated.js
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

// Mapa curado de imágenes pertinentes por slug (4 por producto, verificadas en Pexels)
const productImages = {
  // ===== PALTA HASS (8 variantes) =====
  'palta-hass': [
    { url: 'https://images.pexels.com/photos/36138113/pexels-photo-36138113.jpeg', alt: 'Palta Hass fresca entera con semilla', position: 0 },
    { url: 'https://images.pexels.com/photos/31747250/pexels-photo-31747250.jpeg', alt: 'Palta Hass en árbol o plantación', position: 1 },
    { url: 'https://images.pexels.com/photos/11077234/pexels-photo-11077234.jpeg', alt: 'Palta Hass cortada por mitad', position: 2 },
    { url: 'https://images.pexels.com/photos/10551974/pexels-photo-10551974.jpeg', alt: 'Palta Hass cosecha en cajas', position: 3 },
  ],
  'palta-hass-fundo-paltos': [
    { url: 'https://images.pexels.com/photos/36138113/pexels-photo-36138113.jpeg', alt: 'Palta Hass Fundo Los Paltos entera', position: 0 },
    { url: 'https://images.pexels.com/photos/31747250/pexels-photo-31747250.jpeg', alt: 'Palta Hass plantación', position: 1 },
    { url: 'https://images.pexels.com/photos/11077234/pexels-photo-11077234.jpeg', alt: 'Palta Hass mitad', position: 2 },
    { url: 'https://images.pexels.com/photos/10551974/pexels-photo-10551974.jpeg', alt: 'Palta Hass cosecha', position: 3 },
  ],
  'palta-hass-rio-allmay-c9999999': [
    { url: 'https://images.pexels.com/photos/36138113/pexels-photo-36138113.jpeg', alt: 'Palta Hass Río Allmay entera', position: 0 },
    { url: 'https://images.pexels.com/photos/31747250/pexels-photo-31747250.jpeg', alt: 'Palta Hass plantación', position: 1 },
    { url: 'https://images.pexels.com/photos/11077234/pexels-photo-11077234.jpeg', alt: 'Palta Hass mitad', position: 2 },
    { url: 'https://images.pexels.com/photos/10551974/pexels-photo-10551974.jpeg', alt: 'Palta Hass cosecha', position: 3 },
  ],
  'palta-hass-westfalia-d0000005': [
    { url: 'https://images.pexels.com/photos/36138113/pexels-photo-36138113.jpeg', alt: 'Palta Hass Westfalia entera', position: 0 },
    { url: 'https://images.pexels.com/photos/31747250/pexels-photo-31747250.jpeg', alt: 'Palta Hass plantación', position: 1 },
    { url: 'https://images.pexels.com/photos/11077234/pexels-photo-11077234.jpeg', alt: 'Palta Hass mitad', position: 2 },
    { url: 'https://images.pexels.com/photos/10551974/pexels-photo-10551974.jpeg', alt: 'Palta Hass cosecha', position: 3 },
  ],
  'palta-hass-estanislao-del-chimu-d1064453': [
    { url: 'https://images.pexels.com/photos/36138113/pexels-photo-36138113.jpeg', alt: 'Palta Hass Estanislao entera', position: 0 },
    { url: 'https://images.pexels.com/photos/31747250/pexels-photo-31747250.jpeg', alt: 'Palta Hass plantación', position: 1 },
    { url: 'https://images.pexels.com/photos/11077234/pexels-photo-11077234.jpeg', alt: 'Palta Hass mitad', position: 2 },
    { url: 'https://images.pexels.com/photos/10551974/pexels-photo-10551974.jpeg', alt: 'Palta Hass cosecha', position: 3 },
  ],
  'palta-hass-apropach-d0000013': [
    { url: 'https://images.pexels.com/photos/36138113/pexels-photo-36138113.jpeg', alt: 'Palta Hass APROPACH entera', position: 0 },
    { url: 'https://images.pexels.com/photos/31747250/pexels-photo-31747250.jpeg', alt: 'Palta Hass plantación', position: 1 },
    { url: 'https://images.pexels.com/photos/11077234/pexels-photo-11077234.jpeg', alt: 'Palta Hass mitad', position: 2 },
    { url: 'https://images.pexels.com/photos/10551974/pexels-photo-10551974.jpeg', alt: 'Palta Hass cosecha', position: 3 },
  ],
  'palta-hass-congelada-chavin': [
    { url: 'https://images.pexels.com/photos/36138113/pexels-photo-36138113.jpeg', alt: 'Palta Hass Congelada entera', position: 0 },
    { url: 'https://images.pexels.com/photos/31747250/pexels-photo-31747250.jpeg', alt: 'Palta Hass plantación', position: 1 },
    { url: 'https://images.pexels.com/photos/11077234/pexels-photo-11077234.jpeg', alt: 'Palta Hass mitad', position: 2 },
    { url: 'https://images.pexels.com/photos/10551974/pexels-photo-10551974.jpeg', alt: 'Palta Hass procesamiento', position: 3 },
  ],
  'palta-zutano-estanislao': [
    { url: 'https://images.pexels.com/photos/12128175/pexels-photo-12128175.jpeg', alt: 'Palta Zutano entera verde', position: 0 },
    { url: 'https://images.pexels.com/photos/31558766/pexels-photo-31558766.jpeg', alt: 'Palta Zutano en mercado', position: 1 },
    { url: 'https://images.pexels.com/photos/5208244/pexels-photo-5208244.jpeg', alt: 'Palta Zutano mitad cortada', position: 2 },
    { url: 'https://images.pexels.com/photos/31747250/pexels-photo-31747250.jpeg', alt: 'Palta Zutano en árbol', position: 3 },
  ],

  // ===== MANGO KENT (5 variantes) =====
  'mango-kent': [
    { url: 'https://images.pexels.com/photos/36877895/pexels-photo-36877895.jpeg', alt: 'Mango Kent fresco entero en canastas', position: 0 },
    { url: 'https://images.pexels.com/photos/5750463/pexels-photo-5750463.jpeg', alt: 'Mango Kent en rodajas', position: 1 },
    { url: 'https://images.pexels.com/photos/11760088/pexels-photo-11760088.jpeg', alt: 'Mango Kent en plantación', position: 2 },
    { url: 'https://images.pexels.com/photos/28903094/pexels-photo-28903094.jpeg', alt: 'Mango Kent cosecha', position: 3 },
  ],
  'mango-kent-misate': [
    { url: 'https://images.pexels.com/photos/36877895/pexels-photo-36877895.jpeg', alt: 'Mango Kent Misate entero', position: 0 },
    { url: 'https://images.pexels.com/photos/5750463/pexels-photo-5750463.jpeg', alt: 'Mango Kent rodajas', position: 1 },
    { url: 'https://images.pexels.com/photos/11760088/pexels-photo-11760088.jpeg', alt: 'Mango Kent plantación', position: 2 },
    { url: 'https://images.pexels.com/photos/28903094/pexels-photo-28903094.jpeg', alt: 'Mango Kent cosecha', position: 3 },
  ],
  'mango-kent-ht-casma': [
    { url: 'https://images.pexels.com/photos/36877895/pexels-photo-36877895.jpeg', alt: 'Mango Kent HT Casma entero', position: 0 },
    { url: 'https://images.pexels.com/photos/5750463/pexels-photo-5750463.jpeg', alt: 'Mango Kent rodajas', position: 1 },
    { url: 'https://images.pexels.com/photos/11760088/pexels-photo-11760088.jpeg', alt: 'Mango Kent plantación', position: 2 },
    { url: 'https://images.pexels.com/photos/28903094/pexels-photo-28903094.jpeg', alt: 'Mango Kent cosecha', position: 3 },
  ],
  'mango-kent-westfalia-d0000006': [
    { url: 'https://images.pexels.com/photos/36877895/pexels-photo-36877895.jpeg', alt: 'Mango Kent Westfalia entero', position: 0 },
    { url: 'https://images.pexels.com/photos/5750463/pexels-photo-5750463.jpeg', alt: 'Mango Kent rodajas', position: 1 },
    { url: 'https://images.pexels.com/photos/11760088/pexels-photo-11760088.jpeg', alt: 'Mango Kent plantación', position: 2 },
    { url: 'https://images.pexels.com/photos/28903094/pexels-photo-28903094.jpeg', alt: 'Mango Kent cosecha', position: 3 },
  ],
  'mango-kent-deshidratado-d4bff1f7': [
    { url: 'https://images.pexels.com/photos/918643/pexels-photo-918643.jpeg', alt: 'Mango entero para deshidratar', position: 0 },
    { url: 'https://images.pexels.com/photos/2294476/pexels-photo-2294476.jpeg', alt: 'Rodajas de mango frescas', position: 1 },
    { url: 'https://images.pexels.com/photos/918634/pexels-photo-918634.jpeg', alt: 'Tiras de mango seco', position: 2 },
    { url: 'https://images.pexels.com/photos/1130978/pexels-photo-1130978.jpeg', alt: 'Mango deshidratado en empaque', position: 3 },
  ],

  // ===== ARÁNDANOS (8 variantes) =====
  'arandano-mv-berries': [
    { url: 'https://images.pexels.com/photos/4021624/pexels-photo-4021624.jpeg', alt: 'Arándanos frescos en ramo', position: 0 },
    { url: 'https://images.pexels.com/photos/33102411/pexels-photo-33102411.jpeg', alt: 'Arándanos primer plano', position: 1 },
    { url: 'https://images.pexels.com/photos/33647748/pexels-photo-33647748.jpeg', alt: 'Arándanos en planta', position: 2 },
    { url: 'https://images.pexels.com/photos/27666306/pexels-photo-27666306.jpeg', alt: 'Arándanos cosecha', position: 3 },
  ],
  'arandano-o-blue-berry': [
    { url: 'https://images.pexels.com/photos/4021624/pexels-photo-4021624.jpeg', alt: 'Arándanos O-Blue Berry en ramo', position: 0 },
    { url: 'https://images.pexels.com/photos/33102411/pexels-photo-33102411.jpeg', alt: 'Arándanos primer plano', position: 1 },
    { url: 'https://images.pexels.com/photos/33647748/pexels-photo-33647748.jpeg', alt: 'Arándanos planta', position: 2 },
    { url: 'https://images.pexels.com/photos/27666306/pexels-photo-27666306.jpeg', alt: 'Arándanos cosecha', position: 3 },
  ],
  'arandano-de-sierra-athos-d0000014': [
    { url: 'https://images.pexels.com/photos/4021624/pexels-photo-4021624.jpeg', alt: 'Arándanos Sierra Athos en ramo', position: 0 },
    { url: 'https://images.pexels.com/photos/33102411/pexels-photo-33102411.jpeg', alt: 'Arándanos primer plano', position: 1 },
    { url: 'https://images.pexels.com/photos/33647748/pexels-photo-33647748.jpeg', alt: 'Arándanos planta', position: 2 },
    { url: 'https://images.pexels.com/photos/27666306/pexels-photo-27666306.jpeg', alt: 'Arándanos cosecha', position: 3 },
  ],
  'arandano-fresco-green-vegetables': [
    { url: 'https://images.pexels.com/photos/4021624/pexels-photo-4021624.jpeg', alt: 'Arándanos Green Vegetables en ramo', position: 0 },
    { url: 'https://images.pexels.com/photos/33102411/pexels-photo-33102411.jpeg', alt: 'Arándanos primer plano', position: 1 },
    { url: 'https://images.pexels.com/photos/33647748/pexels-photo-33647748.jpeg', alt: 'Arándanos planta', position: 2 },
    { url: 'https://images.pexels.com/photos/27666306/pexels-photo-27666306.jpeg', alt: 'Arándanos cosecha', position: 3 },
  ],
  'arandano-fresco-huarmey': [
    { url: 'https://images.pexels.com/photos/4021624/pexels-photo-4021624.jpeg', alt: 'Arándanos Huarmey en ramo', position: 0 },
    { url: 'https://images.pexels.com/photos/33102411/pexels-photo-33102411.jpeg', alt: 'Arándanos primer plano', position: 1 },
    { url: 'https://images.pexels.com/photos/33647748/pexels-photo-33647748.jpeg', alt: 'Arándanos planta', position: 2 },
    { url: 'https://images.pexels.com/photos/27666306/pexels-photo-27666306.jpeg', alt: 'Arándanos empaque', position: 3 },
  ],
  'arandano-fresco-intipa': [
    { url: 'https://images.pexels.com/photos/4021624/pexels-photo-4021624.jpeg', alt: 'Arándanos Intipa en ramo', position: 0 },
    { url: 'https://images.pexels.com/photos/33102411/pexels-photo-33102411.jpeg', alt: 'Arándanos primer plano', position: 1 },
    { url: 'https://images.pexels.com/photos/33647748/pexels-photo-33647748.jpeg', alt: 'Arándanos planta', position: 2 },
    { url: 'https://images.pexels.com/photos/27666306/pexels-photo-27666306.jpeg', alt: 'Arándanos empaque', position: 3 },
  ],
  'arandano-iqf-chavin': [
    { url: 'https://images.pexels.com/photos/4021624/pexels-photo-4021624.jpeg', alt: 'Arándanos IQF en ramo', position: 0 },
    { url: 'https://images.pexels.com/photos/33102411/pexels-photo-33102411.jpeg', alt: 'Arándanos primer plano', position: 1 },
    { url: 'https://images.pexels.com/photos/33647748/pexels-photo-33647748.jpeg', alt: 'Arándanos planta', position: 2 },
    { url: 'https://images.pexels.com/photos/27666306/pexels-photo-27666306.jpeg', alt: 'Arándanos empaque', position: 3 },
  ],
  'arandano-westfalia-b0000004': [
    { url: 'https://images.pexels.com/photos/4021624/pexels-photo-4021624.jpeg', alt: 'Arándanos Westfalia en ramo', position: 0 },
    { url: 'https://images.pexels.com/photos/33102411/pexels-photo-33102411.jpeg', alt: 'Arándanos primer plano', position: 1 },
    { url: 'https://images.pexels.com/photos/33647748/pexels-photo-33647748.jpeg', alt: 'Arándanos planta', position: 2 },
    { url: 'https://images.pexels.com/photos/27666306/pexels-photo-27666306.jpeg', alt: 'Arándanos empaque', position: 3 },
  ],

  // ===== ESPÁRRAGOS (2 variantes) =====
  'esparrago-verde-huarmey': [
    { url: 'https://images.pexels.com/photos/37640385/pexels-photo-37640385.jpeg', alt: 'Espárrago verde atado fresco en mercado', position: 0 },
    { url: 'https://images.pexels.com/photos/12736164/pexels-photo-12736164.jpeg', alt: 'Atados de espárrago con bandas', position: 1 },
    { url: 'https://images.pexels.com/photos/16710262/pexels-photo-16710262.jpeg', alt: 'Espárrago presentación en tabla', position: 2 },
    { url: 'https://images.pexels.com/photos/33654189/pexels-photo-33654189.jpeg', alt: 'Espárrago cosecha mercado', position: 3 },
  ],
  'esparrago-verde-athos': [
    { url: 'https://images.pexels.com/photos/37640385/pexels-photo-37640385.jpeg', alt: 'Espárrago verde Athos atado', position: 0 },
    { url: 'https://images.pexels.com/photos/12736164/pexels-photo-12736164.jpeg', alt: 'Espárrago atado bandas', position: 1 },
    { url: 'https://images.pexels.com/photos/16710262/pexels-photo-16710262.jpeg', alt: 'Espárrago presentación', position: 2 },
    { url: 'https://images.pexels.com/photos/33654189/pexels-photo-33654189.jpeg', alt: 'Espárrago cosecha', position: 3 },
  ],

  // ===== GRANADA (3 variantes) =====
  'granada-wonderful': [
    { url: 'https://images.pexels.com/photos/4869085/pexels-photo-4869085.jpeg', alt: 'Granada Wonderful entera con granos', position: 0 },
    { url: 'https://images.pexels.com/photos/34146368/pexels-photo-34146368.jpeg', alt: 'Granada Wonderful en campo', position: 1 },
    { url: 'https://images.pexels.com/photos/18705500/pexels-photo-18705500.jpeg', alt: 'Granada Wonderful en mercado', position: 2 },
    { url: 'https://images.pexels.com/photos/29090191/pexels-photo-29090191.jpeg', alt: 'Granadas en cestas', position: 3 },
  ],
  'granada-wonderful-athos': [
    { url: 'https://images.pexels.com/photos/4869085/pexels-photo-4869085.jpeg', alt: 'Granada Wonderful Athos entera', position: 0 },
    { url: 'https://images.pexels.com/photos/34146368/pexels-photo-34146368.jpeg', alt: 'Granada campo', position: 1 },
    { url: 'https://images.pexels.com/photos/18705500/pexels-photo-18705500.jpeg', alt: 'Granada mercado', position: 2 },
    { url: 'https://images.pexels.com/photos/29090191/pexels-photo-29090191.jpeg', alt: 'Granadas cestas', position: 3 },
  ],
  'granada-iqf-chavin': [
    { url: 'https://images.pexels.com/photos/4869085/pexels-photo-4869085.jpeg', alt: 'Granada IQF entera', position: 0 },
    { url: 'https://images.pexels.com/photos/34146368/pexels-photo-34146368.jpeg', alt: 'Granada campo', position: 1 },
    { url: 'https://images.pexels.com/photos/18705500/pexels-photo-18705500.jpeg', alt: 'Granada mercado', position: 2 },
    { url: 'https://images.pexels.com/photos/29090191/pexels-photo-29090191.jpeg', alt: 'Granadas empaque', position: 3 },
  ],

  // ===== UVA (3 variantes) =====
  'uva-red-globe': [
    { url: 'https://images.pexels.com/photos/9169747/pexels-photo-9169747.jpeg', alt: 'Racimo uva Red Globe en mercado', position: 0 },
    { url: 'https://images.pexels.com/photos/7657248/pexels-photo-7657248.jpeg', alt: 'Uva Red Globe primer plano', position: 1 },
    { url: 'https://images.pexels.com/photos/5370804/pexels-photo-5370804.jpeg', alt: 'Viñedo uva Red Globe', position: 2 },
    { url: 'https://images.pexels.com/photos/10922980/pexels-photo-10922980.jpeg', alt: 'Uva Red Globe cosecha', position: 3 },
  ],
  'uva-red-globe-estanislao-del-chimu-92a83266': [
    { url: 'https://images.pexels.com/photos/9169747/pexels-photo-9169747.jpeg', alt: 'Racimo uva Red Globe Estanislao', position: 0 },
    { url: 'https://images.pexels.com/photos/7657248/pexels-photo-7657248.jpeg', alt: 'Uva Red Globe primer plano', position: 1 },
    { url: 'https://images.pexels.com/photos/5370804/pexels-photo-5370804.jpeg', alt: 'Viñedo uva', position: 2 },
    { url: 'https://images.pexels.com/photos/10922980/pexels-photo-10922980.jpeg', alt: 'Uva cosecha', position: 3 },
  ],
  'uva-iqf-chavin': [
    { url: 'https://images.pexels.com/photos/9169747/pexels-photo-9169747.jpeg', alt: 'Racimo uva IQF', position: 0 },
    { url: 'https://images.pexels.com/photos/7657248/pexels-photo-7657248.jpeg', alt: 'Uva primer plano', position: 1 },
    { url: 'https://images.pexels.com/photos/5370804/pexels-photo-5370804.jpeg', alt: 'Viñedo uva', position: 2 },
    { url: 'https://images.pexels.com/photos/10922980/pexels-photo-10922980.jpeg', alt: 'Uva empaque', position: 3 },
  ],

  // ===== LIMÓN =====
  'limon-tahiti': [
    { url: 'https://images.pexels.com/photos/36423844/pexels-photo-36423844.jpeg', alt: 'Limones Tahití en rama', position: 0 },
    { url: 'https://images.pexels.com/photos/14571726/pexels-photo-14571726.jpeg', alt: 'Rodaja de limón Tahití', position: 1 },
    { url: 'https://images.pexels.com/photos/20000379/pexels-photo-20000379.jpeg', alt: 'Limones en caja de mercado', position: 2 },
    { url: 'https://images.pexels.com/photos/33647547/pexels-photo-33647547.jpeg', alt: 'Limones Tahití primer plano', position: 3 },
  ],

  // ===== FRAMBUESA =====
  'frambuesa-fresca-agronesis': [
    { url: 'https://images.pexels.com/photos/32452252/pexels-photo-32452252.jpeg', alt: 'Frambuesas rojas macro', position: 0 },
    { url: 'https://images.pexels.com/photos/7438528/pexels-photo-7438528.jpeg', alt: 'Frambuesas vibrantes primer plano', position: 1 },
    { url: 'https://images.pexels.com/photos/25946858/pexels-photo-25946858.jpeg', alt: 'Cestas de frambuesas mercado', position: 2 },
    { url: 'https://images.pexels.com/photos/3873697/pexels-photo-3873697.jpeg', alt: 'Frambuesas en puesto mercado', position: 3 },
  ],

  // ===== ZARZAMORA =====
  'zarzamora': [
    { url: 'https://images.pexels.com/photos/5194027/pexels-photo-5194027.jpeg', alt: 'Zarzamoras en arbusto', position: 0 },
    { url: 'https://images.pexels.com/photos/31277294/pexels-photo-31277294.jpeg', alt: 'Zarzamoras en vid primer plano', position: 1 },
    { url: 'https://images.pexels.com/photos/26859509/pexels-photo-26859509.jpeg', alt: 'Zarzamoras en cestas mercado', position: 2 },
    { url: 'https://images.pexels.com/photos/892808/pexels-photo-892808.jpeg', alt: 'Zarzamoras negras fondo blanco', position: 3 },
  ],

  // ===== AGUAYMANTO (2 variantes) =====
  'aguaymanto': [
    { url: 'https://images.pexels.com/photos/5945905/pexels-photo-5945905.jpeg', alt: 'Aguaymanto con cáscara', position: 0 },
    { url: 'https://images.pexels.com/photos/28919422/pexels-photo-28919422.jpeg', alt: 'Aguaymanto cáscara de papel', position: 1 },
    { url: 'https://images.pexels.com/photos/5103296/pexels-photo-5103296.jpeg', alt: 'Planta de aguaymanto', position: 2 },
    { url: 'https://images.pexels.com/photos/37614041/pexels-photo-37614041.jpeg', alt: 'Physalis con frutos', position: 3 },
  ],
  'aguaymanto-deshidratado-d4bff1f7': [
    { url: 'https://images.pexels.com/photos/357275/pexels-photo-357275.jpeg', alt: 'Aguaymanto con cáscara', position: 0 },
    { url: 'https://images.pexels.com/photos/1435896/pexels-photo-1435896.jpeg', alt: 'Bayas aguaymanto frescas', position: 1 },
    { url: 'https://images.pexels.com/photos/4195517/pexels-photo-4195517.jpeg', alt: 'Golden berries para deshidratar', position: 2 },
    { url: 'https://images.pexels.com/photos/461498/pexels-photo-461498.jpeg', alt: 'Bayas aguaymanto secas', position: 3 },
  ],

  // ===== CHIRIMOYA (2 variantes) =====
  'chirimoya-cumbe-b1981e56': [
    { url: 'https://images.pexels.com/photos/12514701/pexels-photo-12514701.jpeg', alt: 'Chirimoya en mercado', position: 0 },
    { url: 'https://images.pexels.com/photos/8967224/pexels-photo-8967224.jpeg', alt: 'Cesta con chirimoyas', position: 1 },
    { url: 'https://images.pexels.com/photos/35666168/pexels-photo-35666168.jpeg', alt: 'Chirimoya en árbol', position: 2 },
    { url: 'https://images.pexels.com/photos/5406813/pexels-photo-5406813.jpeg', alt: 'Frutos chirimoya árbol', position: 3 },
  ],
  'chirimoya-iqf-chavin': [
    { url: 'https://images.pexels.com/photos/12514701/pexels-photo-12514701.jpeg', alt: 'Chirimoya IQF mercado', position: 0 },
    { url: 'https://images.pexels.com/photos/8967224/pexels-photo-8967224.jpeg', alt: 'Cesta chirimoyas', position: 1 },
    { url: 'https://images.pexels.com/photos/35666168/pexels-photo-35666168.jpeg', alt: 'Chirimoya árbol', position: 2 },
    { url: 'https://images.pexels.com/photos/5406813/pexels-photo-5406813.jpeg', alt: 'Chirimoya frutos', position: 3 },
  ],

  // ===== MARACUYÁ (2 variantes) =====
  'maracuya': [
    { url: 'https://images.pexels.com/photos/7195165/pexels-photo-7195165.jpeg', alt: 'Maracuyá partido con pulpa', position: 0 },
    { url: 'https://images.pexels.com/photos/5945945/pexels-photo-5945945.jpeg', alt: 'Mitad maracuyá pulpa amarilla', position: 1 },
    { url: 'https://images.pexels.com/photos/30741646/pexels-photo-30741646.jpeg', alt: 'Maracuyás enteros apilados', position: 2 },
    { url: 'https://images.pexels.com/photos/31757885/pexels-photo-31757885.jpeg', alt: 'Maracuyá en mercado', position: 3 },
  ],
  'maracuya-iqf-chavin': [
    { url: 'https://images.pexels.com/photos/7195165/pexels-photo-7195165.jpeg', alt: 'Maracuyá IQF partido', position: 0 },
    { url: 'https://images.pexels.com/photos/5945945/pexels-photo-5945945.jpeg', alt: 'Mitad maracuyá pulpa', position: 1 },
    { url: 'https://images.pexels.com/photos/30741646/pexels-photo-30741646.jpeg', alt: 'Maracuyás enteros', position: 2 },
    { url: 'https://images.pexels.com/photos/31757885/pexels-photo-31757885.jpeg', alt: 'Maracuyá mercado', position: 3 },
  ],

  // ===== FRESA =====
  'fresa-iqf-chavin': [
    { url: 'https://images.pexels.com/photos/32726768/pexels-photo-32726768.jpeg', alt: 'Fresas madurando en planta', position: 0 },
    { url: 'https://images.pexels.com/photos/19268723/pexels-photo-19268723.jpeg', alt: 'Montón fresas rojas', position: 1 },
    { url: 'https://images.pexels.com/photos/16678046/pexels-photo-16678046.jpeg', alt: 'Planta fresa frutos', position: 2 },
    { url: 'https://images.pexels.com/photos/31416550/pexels-photo-31416550.jpeg', alt: 'Fresas mercado', position: 3 },
  ],

  // ===== PIÑA DESHIDRATADA =====
  'pina-deshidratada-d4bff1f7': [
    { url: 'https://images.pexels.com/photos/915018/pexels-photo-915018.jpeg', alt: 'Piña entera fresca', position: 0 },
    { url: 'https://images.pexels.com/photos/4110333/pexels-photo-4110333.jpeg', alt: 'Rodajas piña frescas', position: 1 },
    { url: 'https://images.pexels.com/photos/14699875/pexels-photo-14699875.jpeg', alt: 'Rodajas fruta seca', position: 2 },
    { url: 'https://images.pexels.com/photos/35268684/pexels-photo-35268684.jpeg', alt: 'Fruta seca bandejas', position: 3 },
  ],

  // ===== CAMOTE =====
  'camote-iqf-chavin': [
    { url: 'https://images.pexels.com/photos/9798994/pexels-photo-9798994.jpeg', alt: 'Camote cosecha campo', position: 0 },
    { url: 'https://images.pexels.com/photos/7456548/pexels-photo-7456548.jpeg', alt: 'Camote caja madera', position: 1 },
    { url: 'https://images.pexels.com/photos/9465990/pexels-photo-9465990.jpeg', alt: 'Camote rodajas', position: 2 },
    { url: 'https://images.pexels.com/photos/36096886/pexels-photo-36096886.jpeg', alt: 'Camote canasta mercado', position: 3 },
  ],

  // ===== ARVEJA (2 variantes) =====
  'arveja-china-fresca': [
    { url: 'https://images.pexels.com/photos/768090/pexels-photo-768090.jpeg', alt: 'Vainas arveja china', position: 0 },
    { url: 'https://images.pexels.com/photos/32188825/pexels-photo-32188825.jpeg', alt: 'Granos arveja', position: 1 },
    { url: 'https://images.pexels.com/photos/18259648/pexels-photo-18259648.jpeg', alt: 'Planta arveja campo', position: 2 },
    { url: 'https://images.pexels.com/photos/768091/pexels-photo-768091.jpeg', alt: 'Arveja cosecha', position: 3 },
  ],
  'arveja-dulce-fresca': [
    { url: 'https://images.pexels.com/photos/768090/pexels-photo-768090.jpeg', alt: 'Vainas arveja dulce', position: 0 },
    { url: 'https://images.pexels.com/photos/32188825/pexels-photo-32188825.jpeg', alt: 'Granos arveja', position: 1 },
    { url: 'https://images.pexels.com/photos/18259648/pexels-photo-18259648.jpeg', alt: 'Planta arveja campo', position: 2 },
    { url: 'https://images.pexels.com/photos/768091/pexels-photo-768091.jpeg', alt: 'Arveja cosecha', position: 3 },
  ],

  // ===== FREJOL =====
  'frejol-fresco': [
    { url: 'https://images.pexels.com/photos/185473/pexels-photo-185473.jpeg', alt: 'Vainas frejol', position: 0 },
    { url: 'https://images.pexels.com/photos/23531561/pexels-photo-23531561.jpeg', alt: 'Granos frejol', position: 1 },
    { url: 'https://images.pexels.com/photos/30893268/pexels-photo-30893268.jpeg', alt: 'Planta frejol campo', position: 2 },
    { url: 'https://images.pexels.com/photos/34387471/pexels-photo-34387471.jpeg', alt: 'Frejol cosecha', position: 3 },
  ],

  // ===== AJÍES =====
  'ajies-capcicum': [
    { url: 'https://images.pexels.com/photos/35614119/pexels-photo-35614119.jpeg', alt: 'Ajíes enteros variados', position: 0 },
    { url: 'https://images.pexels.com/photos/6156989/pexels-photo-6156989.jpeg', alt: 'Ajíes rodajas', position: 1 },
    { url: 'https://images.pexels.com/photos/6157005/pexels-photo-6157005.jpeg', alt: 'Planta ají campo', position: 2 },
    { url: 'https://images.pexels.com/photos/2686820/pexels-photo-2686820.jpeg', alt: 'Ajíes cosecha', position: 3 },
  ],

  // ===== HORTALIZAS ORGÁNICAS =====
  'hortalizas-organicas-mixtas': [
    { url: 'https://images.pexels.com/photos/33819805/pexels-photo-33819805.jpeg', alt: 'Canasta verduras orgánicas', position: 0 },
    { url: 'https://images.pexels.com/photos/5425894/pexels-photo-5425894.jpeg', alt: 'Verduras canasta mimbre', position: 1 },
    { url: 'https://images.pexels.com/photos/6674392/pexels-photo-6674392.jpeg', alt: 'Verduras mercado aire libre', position: 2 },
    { url: 'https://images.pexels.com/photos/7890161/pexels-photo-7890161.jpeg', alt: 'Canasta verduras mesa madera', position: 3 },
  ],

  // ===== HOLANTAO =====
  'holantao-fresco-green-vegetables': [
    { url: 'https://images.pexels.com/photos/7227070/pexels-photo-7227070.jpeg', alt: 'Hoja verde holantao', position: 0 },
    { url: 'https://images.pexels.com/photos/6157088/pexels-photo-6157088.jpeg', alt: 'Holantao campo', position: 1 },
    { url: 'https://images.pexels.com/photos/36486646/pexels-photo-36486646.jpeg', alt: 'Holantao empaque', position: 2 },
    { url: 'https://images.pexels.com/photos/38078478/pexels-photo-38078478.jpeg', alt: 'Holantao cosecha', position: 3 },
  ],

  // ===== HIERBAS AROMÁTICAS =====
  'hierbas-aromaticas-green-vegetables': [
    { url: 'https://images.pexels.com/photos/6133135/pexels-photo-6133135.jpeg', alt: 'Albahaca fresca', position: 0 },
    { url: 'https://images.pexels.com/photos/8469440/pexels-photo-8469440.jpeg', alt: 'Menta fresca', position: 1 },
    { url: 'https://images.pexels.com/photos/3338495/pexels-photo-3338495.jpeg', alt: 'Cilantro fresco', position: 2 },
    { url: 'https://images.pexels.com/photos/36435666/pexels-photo-36435666.jpeg', alt: 'Perejil fresco', position: 3 },
  ],

  // ===== ACEITE DE PALTA (3 variantes) =====
  'aceite-palta-nutriavo': [
    { url: 'https://images.pexels.com/photos/11341893/pexels-photo-11341893.jpeg', alt: 'Botella aceite palta con palta', position: 0 },
    { url: 'https://images.pexels.com/photos/3850600/pexels-photo-3850600.jpeg', alt: 'Palta con aceite mármol', position: 1 },
    { url: 'https://images.pexels.com/photos/3540652/pexels-photo-3540652.jpeg', alt: 'Bol palta ingredientes', position: 2 },
    { url: 'https://images.pexels.com/photos/25751470/pexels-photo-25751470.jpeg', alt: 'Vertiendo aceite uso culinario', position: 3 },
  ],
  'aceite-palta-aromatizado-nutriavo': [
    { url: 'https://images.pexels.com/photos/11341893/pexels-photo-11341893.jpeg', alt: 'Botella aceite palta aromatizado', position: 0 },
    { url: 'https://images.pexels.com/photos/3850600/pexels-photo-3850600.jpeg', alt: 'Palta aceite mármol', position: 1 },
    { url: 'https://images.pexels.com/photos/3540652/pexels-photo-3540652.jpeg', alt: 'Bol palta hierbas', position: 2 },
    { url: 'https://images.pexels.com/photos/25751470/pexels-photo-25751470.jpeg', alt: 'Aceite uso culinario', position: 3 },
  ],
  'aceite-de-palta-extra-virgen-rio-allmay-c9999999': [
    { url: 'https://images.pexels.com/photos/11341893/pexels-photo-11341893.jpeg', alt: 'Botella aceite palta Río Allmay', position: 0 },
    { url: 'https://images.pexels.com/photos/3850600/pexels-photo-3850600.jpeg', alt: 'Palta aceite mármol', position: 1 },
    { url: 'https://images.pexels.com/photos/3540652/pexels-photo-3540652.jpeg', alt: 'Bol palta ingredientes', position: 2 },
    { url: 'https://images.pexels.com/photos/25751470/pexels-photo-25751470.jpeg', alt: 'Aceite uso culinario', position: 3 },
  ],

  // ===== PULPA DE FRUTAS =====
  'pulpa-frutas-alysol': [
    { url: 'https://images.pexels.com/photos/1130977/pexels-photo-1130977.jpeg', alt: 'Pulpa frutas envase', position: 0 },
    { url: 'https://images.pexels.com/photos/1130976/pexels-photo-1130976.jpeg', alt: 'Frutas para pulpa', position: 1 },
    { url: 'https://images.pexels.com/photos/2294430/pexels-photo-2294430.jpeg', alt: 'Procesamiento pulpa', position: 2 },
    { url: 'https://images.pexels.com/photos/2294433/pexels-photo-2294433.jpeg', alt: 'Empaque pulpa', position: 3 },
  ],

  // ===== MERMELADA =====
  'mermelada-frutos-bosque-alysol': [
    { url: 'https://images.pexels.com/photos/4963906/pexels-photo-4963906.jpeg', alt: 'Frasco mermelada arándanos', position: 0 },
    { url: 'https://images.pexels.com/photos/15145785/pexels-photo-15145785.jpeg', alt: 'Textura mermelada bol', position: 1 },
    { url: 'https://images.pexels.com/photos/36736/pexels-photo-36736.jpeg', alt: 'Fresas ingredientes mermelada', position: 2 },
    { url: 'https://images.pexels.com/photos/34035520/pexels-photo-34035520.jpeg', alt: 'Frutos bosque mermelada', position: 3 },
  ],

  // ===== NÉCTAR =====
  'nectar-frutos-bosque-alysol': [
    { url: 'https://images.pexels.com/photos/18039760/pexels-photo-18039760.jpeg', alt: 'Botella néctar amarillo', position: 0 },
    { url: 'https://images.pexels.com/photos/6740800/pexels-photo-6740800.jpeg', alt: 'Botella jugo néctar', position: 1 },
    { url: 'https://images.pexels.com/photos/5946781/pexels-photo-5946781.jpeg', alt: 'Manos botellas néctar', position: 2 },
    { url: 'https://images.pexels.com/photos/4443494/pexels-photo-4443494.jpeg', alt: 'Botella smoothie néctar frutas', position: 3 },
  ],
};

async function main() {
  console.log('🖼️ Ejecutando migración 115 (Imágenes curadas de productos)...');
  console.log(`   Total productos con imágenes: ${Object.keys(productImages).length}`);

  // Paso 1: Eliminar todas las imágenes existentes
  console.log('\n🗑️  Eliminando imágenes previas...');
  const { error: delError } = await supabase
    .from('product_images')
    .delete()
    .neq('id', '00000000-0000-0000-0000-000000000000');

  if (delError) {
    console.error('❌ Error eliminando imágenes:', delError.message);
    process.exit(1);
  }
  console.log('✅ Imágenes previas eliminadas');

  // Paso 2: Insertar nuevas imágenes curadas
  let successCount = 0;
  let errorCount = 0;

  for (const [slug, images] of Object.entries(productImages)) {
    try {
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

  console.log('\n=== RESUMEN MIGRACIÓN 115 ===');
  console.log(`✅ Productos con imágenes: ${successCount}`);
  console.log(`❌ Productos con error: ${errorCount}`);
  console.log(`Total procesados: ${Object.keys(productImages).length}`);
}

main().catch(console.error);
