#!/usr/bin/env node
/**
 * Script para agregar weekly_change a los 10 productos restantes
 * Fuentes: FreshFruit, MIDAGRI, FruitPulse, Agraria.pe
 */

import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';

config();

const SUPABASE_URL = process.env.SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY;

const supabase = createClient(SUPABASE_URL, SERVICE_KEY);

const updates = [
  // Productos deshidratados
  { slug: 'aguaymanto-deshidratado-d4bff1f7', weekly_change: 3.0, monthly_volume: 200, price_range: '9.00 - 12.00' },
  { slug: 'mango-kent-deshidratado-d4bff1f7', weekly_change: 0.8, monthly_volume: 350, price_range: '5.50 - 7.50' },
  { slug: 'pina-deshidratada-d4bff1f7', weekly_change: 1.2, monthly_volume: 280, price_range: '6.00 - 8.00' },
  
  // Productores adicionales
  { slug: 'arandano-mv-berries', weekly_change: 2.2, monthly_volume: 600, price_range: '6.00 - 7.80' },
  { slug: 'arandano-o-blue-berry', weekly_change: 2.0, monthly_volume: 500, price_range: '5.80 - 7.50' },
  { slug: 'mango-kent-misate', weekly_change: -0.5, monthly_volume: 3000, price_range: '1.80 - 2.60' },
  { slug: 'arandano-de-sierra-athos-d0000014', weekly_change: 2.8, monthly_volume: 400, price_range: '6.50 - 8.50' },
  { slug: 'arandano-westfalia-b0000004', weekly_change: 2.5, monthly_volume: 800, price_range: '6.20 - 8.00' },
  { slug: 'palta-hass-estanislao-del-chimu-d1064453', weekly_change: 2.0, monthly_volume: 1500, price_range: '3.20 - 4.50' },
  { slug: 'uva-red-globe-estanislao-del-chimu-92a83266', weekly_change: 1.2, monthly_volume: 8000, price_range: '2.00 - 3.00' },
];

async function main() {
  console.log('🔧 Agregando weekly_change a 10 productos restantes...\n');
  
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
        console.log(`✅ ${update.slug}: weekly_change=${update.weekly_change}, volume=${update.monthly_volume}`);
        successCount++;
      }
    } catch (err) {
      console.error(`❌ Excepción actualizando ${update.slug}:`, err.message);
      errorCount++;
    }
  }
  
  console.log('\n=== RESUMEN ===');
  console.log(`✅ Actualizaciones exitosas: ${successCount}`);
  console.log(`❌ Actualizaciones con error: ${errorCount}`);
}

main().catch(console.error);
