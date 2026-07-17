#!/usr/bin/env node
/**
 * Script para verificar campos de contacto comercial en productores
 */

import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';

config();

const SUPABASE_URL = process.env.SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY;

const supabase = createClient(SUPABASE_URL, SERVICE_KEY);

async function main() {
  console.log('🔍 Verificando campos de contacto comercial en productores...\n');
  
  // Obtener todos los productores con todos sus campos
  const { data: producers, error: err1 } = await supabase
    .from('producers')
    .select('*');
  
  if (producers && producers.length > 0) {
    console.log('=== TODOS LOS CAMPOS DE LA TABLA PRODUCERS ===');
    console.log(Object.keys(producers[0]).join('\n'));
    
    console.log('\n=== EJEMPLO DE PRODUCTOR COMPLETO ===');
    console.log(JSON.stringify(producers[0], null, 2));
    
    // Buscar campos que podrían ser de contacto comercial
    const possibleContactFields = Object.keys(producers[0]).filter(key => 
      key.toLowerCase().includes('contact') || 
      key.toLowerCase().includes('email') || 
      key.toLowerCase().includes('phone') || 
      key.toLowerCase().includes('commercial') ||
      key.toLowerCase().includes('export') ||
      key.toLowerCase().includes('sales') ||
      key.toLowerCase().includes('website')
    );
    
    console.log('\n=== CAMPOS POSIBLES DE CONTACTO COMERCIAL ===');
    console.log(possibleContactFields.length > 0 ? possibleContactFields.join(', ') : 'No se encontraron campos de contacto');
    
    // Verificar qué campos tienen datos
    console.log('\n=== ANÁLISIS DE CAMPOS ===');
    for (const key of Object.keys(producers[0])) {
      const withData = producers.filter(p => p[key] && String(p[key]).trim() !== '').length;
      if (withData > 0 && withData < producers.length) {
        console.log(`${key}: ${withData}/${producers.length} con datos`);
      }
    }
  }
}

main().catch(console.error);
