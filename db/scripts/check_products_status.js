#!/usr/bin/env node
/**
 * Script para encontrar productos sin certificaciones Y sin tendencia de precio
 * Consulta product_certifications y products.weekly_change
 */

import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';

config();

const SUPABASE_URL = process.env.SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY;

const supabase = createClient(SUPABASE_URL, SERVICE_KEY);

async function main() {
  console.log('🔍 Buscando productos sin certificaciones Y sin tendencia de precio...\n');
  
  // 0. Obtener productores para tener sus nombres
  const { data: producers } = await supabase
    .from('producers')
    .select('id, name');
  
  const producerMap = {};
  producers?.forEach(p => { producerMap[p.id] = p.name; });
  
  // 1. Obtener IDs de productos con certificaciones
  const { data: productsWithCerts, error: err1 } = await supabase
    .from('product_certifications')
    .select('product_id');
  
  const productIdsWithCerts = new Set(productsWithCerts?.map(p => p.product_id) || []);
  
  // 2. Obtener todos los productos (usando rango para paginación)
  let allProducts = [];
  let offset = 0;
  const batchSize = 100;
  
  while (true) {
    const { data: batch, error: err2 } = await supabase
      .from('products')
      .select('id, slug, name, category, producer_id, weekly_change, is_active')
      .range(offset, offset + batchSize - 1);
    
    if (batch && batch.length > 0) {
      allProducts = [...allProducts, ...batch];
      offset += batchSize;
      if (batch.length < batchSize) break;
    } else {
      break;
    }
  }
  
  const productsWithoutTrend = allProducts;
  
  const productsWithoutTrendList = productsWithoutTrend?.filter(
    p => p.weekly_change === null || p.weekly_change === 0
  ) || [];
  
  // 3. Filtrar productos que NO tienen certificaciones Y NO tienen tendencia
  const productsWithoutBoth = productsWithoutTrendList.filter(
    p => !productIdsWithCerts.has(p.id)
  );
  
  // 4. Obtener también productos con certificaciones pero sin tendencia
  const productsWithCertsWithoutTrend = productsWithoutTrendList.filter(
    p => productIdsWithCerts.has(p.id)
  );
  
  // 5. Obtener productos sin certificaciones pero con tendencia
  const productsWithTrendWithoutCerts = productsWithoutTrend?.filter(
    p => (p.weekly_change !== null && p.weekly_change !== 0) && !productIdsWithCerts.has(p.id)
  ) || [];
  
  console.log('=== RESUMEN ===');
  console.log(`Total productos activos: ${productsWithoutTrend?.length || 0}`);
  console.log(`Con certificaciones: ${productIdsWithCerts.size}`);
  console.log(`Con tendencia de precio: ${productsWithoutTrend?.filter(p => p.weekly_change !== null && p.weekly_change !== 0).length || 0}`);
  
  console.log('\n=== PRODUCTOS SIN CERTIFICACIONES Y SIN TENDENCIA DE PRECIO ===');
  if (productsWithoutBoth.length > 0) {
    for (const p of productsWithoutBoth) {
      const producerName = producerMap[p.producer_id] || 'Sin productor';
      console.log(`- ${p.slug}: ${p.name} (${p.category}) - ${producerName}`);
    }
  } else {
    console.log('✅ Todos los productos tienen certificaciones o tendencia de precio');
  }
  
  console.log('\n=== PRODUCTOS CON CERTIFICACIONES PERO SIN TENDENCIA DE PRECIO ===');
  if (productsWithCertsWithoutTrend.length > 0) {
    for (const p of productsWithCertsWithoutTrend) {
      const producerName = producerMap[p.producer_id] || 'Sin productor';
      console.log(`- ${p.slug}: ${p.name} (${p.category}) - ${producerName}`);
    }
  } else {
    console.log('✅ Todos los productos con certificaciones tienen tendencia de precio');
  }
  
  console.log('\n=== PRODUCTOS SIN CERTIFICACIONES PERO CON TENDENCIA DE PRECIO ===');
  if (productsWithTrendWithoutCerts.length > 0) {
    for (const p of productsWithTrendWithoutCerts) {
      const producerName = producerMap[p.producer_id] || 'Sin productor';
      console.log(`- ${p.slug}: ${p.name} (${p.category}) - ${producerName} - Tendencia: ${p.weekly_change}%`);
    }
  } else {
    console.log('Todos los productos con tendencia tienen certificaciones');
  }
}

main().catch(console.error);
