#!/usr/bin/env node
/**
 * Script para verificar la estructura de la tabla products
 */

import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';

config();

const SUPABASE_URL = process.env.SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY;

const supabase = createClient(SUPABASE_URL, SERVICE_KEY);

async function main() {
  console.log('🔍 Verificando estructura de la tabla products...\n');
  
  // Obtener un producto para ver sus campos
  const { data: product, error: err1 } = await supabase
    .from('products')
    .select('*')
    .limit(1)
    .single();
  
  if (product) {
    console.log('=== CAMPOS DEL PRODUCTO ===');
    console.log(Object.keys(product).join(', '));
    console.log('\n=== EJEMPLO DE PRODUCTO ===');
    console.log(JSON.stringify(product, null, 2));
  } else {
    console.log('No se encontraron productos');
  }
  
  // Contar total de productos
  const { count, error: err2 } = await supabase
    .from('products')
    .select('*', { count: 'exact', head: true });
  
  console.log(`\nTotal productos en tabla: ${count}`);
}

main().catch(console.error);
