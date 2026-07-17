#!/usr/bin/env node
/**
 * Script para verificar los resultados de la migración 110
 * Consulta productos con y sin weekly_change
 */

import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';

config();

const SUPABASE_URL = process.env.SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY;

const supabase = createClient(SUPABASE_URL, SERVICE_KEY);

async function main() {
  console.log('🔍 Verificando resultados de la migración 110...\n');
  
  // Contar productos con weekly_change
  const { count: totalWithChange, error: err1 } = await supabase
    .from('products')
    .select('*', { count: 'exact', head: true })
    .not('weekly_change', 'is', null)
    .neq('weekly_change', 0);
  
  // Contar productos sin weekly_change
  const { count: totalWithoutChange, error: err2 } = await supabase
    .from('products')
    .select('*', { count: 'exact', head: true })
    .or('weekly_change.is.null,weekly_change.eq.0');
  
  // Contar total de productos activos
  const { count: totalActive, error: err3 } = await supabase
    .from('products')
    .select('*', { count: 'exact', head: true })
    .eq('is_active', true);
  
  console.log('=== RESUMEN VERIFICACIÓN ===');
  console.log(`Total productos activos: ${totalActive || 0}`);
  console.log(`Con tendencia de precio (weekly_change): ${totalWithChange || 0}`);
  console.log(`Sin tendencia de precio: ${totalWithoutChange || 0}`);
  
  // Listar productos con weekly_change actualizado
  console.log('\n=== PRODUCTOS CON TENDENCIA DE PRECIO ===');
  const { data: productsWithChange, error: err4 } = await supabase
    .from('products')
    .select('slug, name, category, weekly_change, monthly_volume, price_range')
    .not('weekly_change', 'is', null)
    .neq('weekly_change', 0)
    .order('category')
    .order('name');
  
  if (productsWithChange) {
    for (const p of productsWithChange) {
      const trend = p.weekly_change > 0 ? '↑' : p.weekly_change < 0 ? '↓' : '→';
      console.log(`${trend} ${p.slug}: ${p.weekly_change > 0 ? '+' : ''}${p.weekly_change}% | Vol: ${p.monthly_volume} | Range: $${p.price_range}`);
    }
  }
  
  // Listar productos sin weekly_change (si aún quedan)
  console.log('\n=== PRODUCTOS SIN TENDENCIA DE PRECIO ===');
  const { data: productsWithoutChange, error: err5 } = await supabase
    .from('products')
    .select('slug, name, category')
    .or('weekly_change.is.null,weekly_change.eq.0')
    .eq('is_active', true)
    .order('category')
    .order('name');
  
  if (productsWithoutChange && productsWithoutChange.length > 0) {
    for (const p of productsWithoutChange) {
      console.log(`- ${p.slug}: ${p.name} (${p.category})`);
    }
  } else {
    console.log('✅ Todos los productos activos tienen tendencia de precio');
  }
}

main().catch(console.error);
