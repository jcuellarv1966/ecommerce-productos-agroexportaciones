#!/usr/bin/env node
/**
 * Script para ejecutar la migración 113 (weekly_change para productos nuevos)
 * Basado en investigación de precios Q2 2026
 *
 * Uso: node db/scripts/run_migration_113.js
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
  // EDIFLOR - Aceites de palta
  { slug: 'aceite-palta-nutriavo', weekly_change: -1.1, monthly_volume: 200, price_range: '6.60 - 9.75' },
  { slug: 'aceite-palta-aromatizado-nutriavo', weekly_change: -1.1, monthly_volume: 150, price_range: '7.50 - 11.00' },
  
  // Agronesis - Productos
  { slug: 'frambuesa-fresca-agronesis', weekly_change: 2.5, monthly_volume: 2, price_range: '2.45 - 10.83' },
  { slug: 'pulpa-frutas-alysol', weekly_change: 0.3, monthly_volume: 1500, price_range: '2.10 - 3.00' },
  { slug: 'mermelada-frutos-bosque-alysol', weekly_change: 0.2, monthly_volume: 50, price_range: '2.50 - 4.50' },
  { slug: 'nectar-frutos-bosque-alysol', weekly_change: 0.1, monthly_volume: 200, price_range: '1.20 - 2.50' },
  
  // Green Vegetables - Productos
  { slug: 'arandano-fresco-green-vegetables', weekly_change: 5.2, monthly_volume: 40000, price_range: '2.00 - 14.00' },
  { slug: 'holantao-fresco-green-vegetables', weekly_change: 0.1, monthly_volume: 67, price_range: '1.89 - 5.88' },
  { slug: 'hierbas-aromaticas-green-vegetables', weekly_change: 0.4, monthly_volume: 6663, price_range: '4.13 - 4.25' },
  
  // Athos - Productos adicionales
  { slug: 'granada-wonderful-athos', weekly_change: 3.7, monthly_volume: 10300, price_range: '1.31 - 3.85' },
  { slug: 'esparrago-verde-athos', weekly_change: 0.5, monthly_volume: 8800, price_range: '3.00 - 5.00' },
  
  // Estanislao del Chimú - Palta Zutano
  { slug: 'palta-zutano-estanislao', weekly_change: -2.1, monthly_volume: 5000, price_range: '1.50 - 2.65' },
];

async function main() {
  console.log('🔧 Ejecutando migración 113 (weekly_change para productos nuevos)...');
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
          updated_at: new Date().toISOString()
        })
        .eq('slug', update.slug);
      
      if (error) {
        console.error(`❌ Error actualizando ${update.slug}:`, error.message);
        errorCount++;
      } else {
        const trend = update.weekly_change > 0 ? '📈' : update.weekly_change < 0 ? '📉' : '➡️';
        console.log(`${trend} ${update.slug}: weekly_change=${update.weekly_change}%, volume=${update.monthly_volume}t, range=${update.price_range}`);
        successCount++;
      }
    } catch (err) {
      console.error(`❌ Excepción actualizando ${update.slug}:`, err.message);
      errorCount++;
    }
  }
  
  console.log('\n=== RESUMEN MIGRACIÓN 113 ===');
  console.log(`✅ Actualizaciones exitosas: ${successCount}`);
  console.log(`❌ Actualizaciones con error: ${errorCount}`);
  console.log(`Total procesados: ${updates.length}`);
}

main().catch(console.error);
