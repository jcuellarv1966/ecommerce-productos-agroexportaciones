#!/usr/bin/env node
/**
 * Script para verificar productores con información de contacto incompleta
 */

import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';

config();

const SUPABASE_URL = process.env.SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY;

const supabase = createClient(SUPABASE_URL, SERVICE_KEY);

async function main() {
  console.log('🔍 Verificando información de contacto comercial de productores...\n');
  
  // Obtener todos los productores
  const { data: producers, error: err1 } = await supabase
    .from('producers')
    .select('*');
  
  if (producers) {
    console.log('=== CAMPOS DEL PRODUCTOR ===');
    console.log(Object.keys(producers[0]).join(', '));
    
    // Definir campos de contacto comercial importantes
    const contactFields = [
      'contact_name',
      'contact_email', 
      'contact_phone',
      'commercial_email',
      'commercial_phone',
      'commercial_name',
      'export_email',
      'export_phone',
      'sales_email',
      'sales_phone',
      'website',
      'address',
      'city',
      'region',
      'country'
    ];
    
    // Verificar qué campos existen
    const existingFields = Object.keys(producers[0]);
    const availableContactFields = contactFields.filter(f => existingFields.includes(f));
    
    console.log('\n=== CAMPOS DE CONTACTO COMERCIAL DISPONIBLES ===');
    console.log(availableContactFields.join(', '));
    
    // Analizar completitud por productor
    console.log('\n=== ANÁLISIS DE COMPLETITUD POR PRODUCTOR ===');
    
    const producersWithIncomplete = [];
    
    for (const producer of producers) {
      const missingFields = [];
      
      for (const field of availableContactFields) {
        if (!producer[field] || producer[field].trim() === '') {
          missingFields.push(field);
        }
      }
      
      if (missingFields.length > 0) {
        producersWithIncomplete.push({
          name: producer.name,
          slug: producer.slug,
          missingFields: missingFields,
          missingCount: missingFields.length
        });
      }
    }
    
    // Ordenar por cantidad de campos faltantes (mayor primero)
    producersWithIncomplete.sort((a, b) => b.missingCount - a.missingCount);
    
    if (producersWithIncomplete.length > 0) {
      console.log(`\nTotal productores con información incompleta: ${producersWithIncomplete.length} de ${producers.length}`);
      
      for (const producer of producersWithIncomplete) {
        console.log(`\n📋 ${producer.name} (${producer.slug}):`);
        console.log(`   Campos faltantes (${producer.missingCount}): ${producer.missingFields.join(', ')}`);
      }
    } else {
      console.log('\n✅ Todos los productores tienen información de contacto completa');
    }
    
    // Resumen por campo
    console.log('\n=== RESUMEN POR CAMPO ===');
    for (const field of availableContactFields) {
      const withData = producers.filter(p => p[field] && p[field].trim() !== '').length;
      const withoutData = producers.length - withData;
      console.log(`${field}: ${withData} con datos, ${withoutData} sin datos`);
    }
  }
}

main().catch(console.error);
