#!/usr/bin/env node
/**
 * Script para ejecutar la migración 110 (weekly_change)
 * Usa la API REST de Supabase para ejecutar UPDATE statements
 *
 * Uso: node db/scripts/run_migration_110.js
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

const updates = [
  // FRUTAS FRESCAS
  { slug: 'aguaymanto', weekly_change: 2.8, monthly_volume: 450, price_range: '8.50 - 10.50' },
  { slug: 'aguaymanto-organico', weekly_change: 3.2, monthly_volume: 320, price_range: '9.50 - 12.00' },
  { slug: 'zarzamora', weekly_change: 1.5, monthly_volume: 600, price_range: '4.20 - 5.80' },
  { slug: 'frambuesa-organica', weekly_change: 1.2, monthly_volume: 800, price_range: '5.50 - 7.20' },
  { slug: 'maracuya', weekly_change: 0.5, monthly_volume: 980, price_range: '2.40 - 3.40' },
  { slug: 'granadilla-organica', weekly_change: 1.8, monthly_volume: 400, price_range: '2.80 - 3.60' },
  { slug: 'pitahaya-organica', weekly_change: 2.2, monthly_volume: 520, price_range: '3.50 - 5.00' },
  { slug: 'granada-wonderful', weekly_change: 0.8, monthly_volume: 750, price_range: '3.20 - 4.50' },
  { slug: 'limon-tahiti', weekly_change: 1.6, monthly_volume: 22000, price_range: '1.50 - 2.10' },
  
  // FRUTAS CONGELADAS / IQF
  { slug: 'chirimoya-iqf-chavin', weekly_change: 0.6, monthly_volume: 350, price_range: '3.80 - 5.00' },
  { slug: 'fresa-iqf-chavin', weekly_change: 0.4, monthly_volume: 1200, price_range: '3.00 - 4.20' },
  { slug: 'maracuya-iqf-chavin', weekly_change: 0.7, monthly_volume: 800, price_range: '3.50 - 4.80' },
  { slug: 'uva-iqf-chavin', weekly_change: 0.3, monthly_volume: 600, price_range: '2.50 - 3.50' },
  { slug: 'granada-iqf-chavin', weekly_change: 0.5, monthly_volume: 400, price_range: '3.80 - 5.20' },
  { slug: 'mango-kent-iqf-chavin', weekly_change: -0.6, monthly_volume: 1500, price_range: '2.20 - 3.00' },
  { slug: 'mango-iqf-congelado', weekly_change: -0.4, monthly_volume: 2000, price_range: '2.00 - 2.80' },
  { slug: 'arandano-iqf-chavin', weekly_change: 1.8, monthly_volume: 500, price_range: '5.50 - 7.00' },
  { slug: 'palta-hass-congelada-chavin', weekly_change: 0.9, monthly_volume: 800, price_range: '2.80 - 3.60' },
  { slug: 'camote-iqf-chavin', weekly_change: 0.4, monthly_volume: 600, price_range: '2.20 - 3.00' },
  
  // FRUTAS ADICIONALES
  { slug: 'arandano-fresco-intipa', weekly_change: 2.5, monthly_volume: 900, price_range: '6.50 - 8.00' },
  { slug: 'palta-hass-fundo-paltos', weekly_change: 1.8, monthly_volume: 2500, price_range: '3.00 - 4.20' },
  { slug: 'uva-red-globe', weekly_change: 1.4, monthly_volume: 15000, price_range: '1.80 - 2.80' },
  
  // HORTALIZAS
  { slug: 'arveja-dulce-fresca', weekly_change: 0.3, monthly_volume: 3500, price_range: '3.80 - 5.00' },
  { slug: 'frejol-fresco', weekly_change: 0.2, monthly_volume: 2800, price_range: '3.20 - 4.50' },
  { slug: 'ajies-capcicum', weekly_change: 0.5, monthly_volume: 1500, price_range: '3.00 - 4.20' },
  { slug: 'arveja-china-fresca', weekly_change: 0.3, monthly_volume: 2000, price_range: '2.80 - 3.80' },
  { slug: 'arveja-verde-fresca', weekly_change: 0.4, monthly_volume: 3000, price_range: '3.50 - 4.80' },
  { slug: 'hortalizas-organicas-mixtas', weekly_change: 1.2, monthly_volume: 1200, price_range: '4.50 - 6.00' },
  
  // CAFÉ ESPECIAL / CACAO ADICIONAL
  { slug: 'cafe-arabigo-especial', weekly_change: 1.8, monthly_volume: 700, price_range: '9.00 - 12.00' },
  { slug: 'cacao-fino-aroma-conchucos', weekly_change: 1.5, monthly_volume: 400, price_range: '9.00 - 11.50' },
];

async function main() {
  console.log('🔧 Ejecutando migración 110 (weekly_change para productos faltantes)...');
  console.log(`   Total productos a actualizar: ${updates.length}`);
  
  let successCount = 0;
  let errorCount = 0;
  
  for (const update of updates) {
    try {
      const { data, error } = await supabase
        .from('products')
        .update({
          weekly_change: update.weekly_change,
          monthly_volume: update.monthly_volume,
          price_range: update.price_range,
        })
        .eq('slug', update.slug);
      
      if (error) {
        console.error(`❌ Error actualizando ${update.slug}:`, error.message);
        errorCount++;
      } else {
        console.log(`✅ ${update.slug}: weekly_change=${update.weekly_change}, volume=${update.monthly_volume}, range=${update.price_range}`);
        successCount++;
      }
    } catch (err) {
      console.error(`❌ Excepción actualizando ${update.slug}:`, err.message);
      errorCount++;
    }
  }
  
  console.log('\n=== RESUMEN MIGRACIÓN 110 ===');
  console.log(`✅ Actualizaciones exitosas: ${successCount}`);
  console.log(`❌ Actualizaciones con error: ${errorCount}`);
  console.log(`Total procesados: ${updates.length}`);
}

main().catch(console.error);
