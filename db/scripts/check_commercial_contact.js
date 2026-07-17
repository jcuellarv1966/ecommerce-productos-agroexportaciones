#!/usr/bin/env node
/**
 * Script para verificar información de contacto comercial completa
 * Incluye datos de profiles y producers
 */

import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';

config();

const SUPABASE_URL = process.env.SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY;

const supabase = createClient(SUPABASE_URL, SERVICE_KEY);

async function main() {
  console.log('🔍 Verificando información de contacto comercial completa...\n');
  
  // Obtener productores con sus profiles
  const { data: producers, error: err1 } = await supabase
    .from('producers')
    .select(`
      id,
      farm_name,
      zone,
      address,
      hectares,
      founded_year,
      export_since,
      export_volume_tons,
      social_media,
      profile_id,
      profiles (
        id,
        full_name,
        email,
        phone,
        contact_email,
        company_name,
        website,
        ruc,
        address,
        country
      )
    `);
  
  if (producers) {
    // Campos importantes para contacto comercial
    const requiredFields = {
      profile: ['full_name', 'email', 'phone', 'contact_email', 'company_name'],
      producer: ['address', 'hectares', 'founded_year', 'export_since', 'export_volume_tons']
    };
    
    console.log('=== ANÁLISIS DE INFORMACIÓN DE CONTACTO COMERCIAL ===\n');
    
    const incompleteProducers = [];
    
    for (const producer of producers) {
      const missing = {
        profile: [],
        producer: []
      };
      
      // Verificar campos del profile
      if (producer.profiles) {
        for (const field of requiredFields.profile) {
          if (!producer.profiles[field] || String(producer.profiles[field]).trim() === '') {
            missing.profile.push(field);
          }
        }
      } else {
        missing.profile.push('Sin profile asociado');
      }
      
      // Verificar campos del producer
      for (const field of requiredFields.producer) {
        if (!producer[field] || (typeof producer[field] === 'string' && producer[field].trim() === '')) {
          missing.producer.push(field);
        }
      }
      
      // Si tiene campos faltantes, agregar a la lista
      if (missing.profile.length > 0 || missing.producer.length > 0) {
        incompleteProducers.push({
          farm_name: producer.farm_name,
          zone: producer.zone,
          missing: missing
        });
      }
    }
    
    // Mostrar resultados
    console.log(`Total productores: ${producers.length}`);
    console.log(`Con información incompleta: ${incompleteProducers.length}`);
    console.log(`Completos: ${producers.length - incompleteProducers.length}\n`);
    
    if (incompleteProducers.length > 0) {
      console.log('=== PRODUCTORES CON INFORMACIÓN INCOMPLETA ===\n');
      
      for (const producer of incompleteProducers) {
        console.log(`📋 ${producer.farm_name} (${producer.zone}):`);
        
        if (producer.missing.profile.length > 0) {
          console.log(`   Profile - Campos faltantes: ${producer.missing.profile.join(', ')}`);
        }
        
        if (producer.missing.producer.length > 0) {
          console.log(`   Producer - Campos faltantes: ${producer.missing.producer.join(', ')}`);
        }
        
        console.log('');
      }
    }
    
    // Resumen por campo
    console.log('=== RESUMEN POR CAMPO ===\n');
    
    console.log('PROFILE:');
    for (const field of requiredFields.profile) {
      const withData = producers.filter(p => 
        p.profiles && p.profiles[field] && String(p.profiles[field]).trim() !== ''
      ).length;
      console.log(`  ${field}: ${withData}/${producers.length} con datos`);
    }
    
    console.log('\nPRODUCER:');
    for (const field of requiredFields.producer) {
      const withData = producers.filter(p => 
        p[field] && (typeof p[field] !== 'string' || p[field].trim() !== '')
      ).length;
      console.log(`  ${field}: ${withData}/${producers.length} con datos`);
    }
  }
}

main().catch(console.error);
