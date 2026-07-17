#!/usr/bin/env node
/**
 * Script para verificar tablas relacionadas con productores y contactos
 */

import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';

config();

const SUPABASE_URL = process.env.SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY;

const supabase = createClient(SUPABASE_URL, SERVICE_KEY);

async function main() {
  console.log('🔍 Verificando tablas relacionadas con productores...\n');
  
  // Verificar si existe tabla profiles
  const { data: profiles, error: err1 } = await supabase
    .from('profiles')
    .select('*')
    .limit(1);
  
  if (profiles && profiles.length > 0) {
    console.log('=== TABLA PROFILES ===');
    console.log('Campos:', Object.keys(profiles[0]).join(', '));
    console.log('\nEjemplo:', JSON.stringify(profiles[0], null, 2));
  }
  
  // Verificar productores con sus profiles
  const { data: producersWithProfiles, error: err2 } = await supabase
    .from('producers')
    .select(`
      id,
      farm_name,
      zone,
      address,
      profile_id,
      profiles (
        id,
        full_name,
        email,
        phone,
        company,
        role
      )
    `)
    .limit(5);
  
  if (producersWithProfiles) {
    console.log('\n=== PRODUCTORES CON SUS PROFILES ===');
    for (const p of producersWithProfiles) {
      console.log(`\n📋 ${p.farm_name}:`);
      console.log(`   Zona: ${p.zone}`);
      console.log(`   Dirección: ${p.address}`);
      if (p.profiles) {
        console.log(`   Contacto: ${p.profiles.full_name}`);
        console.log(`   Email: ${p.profiles.email}`);
        console.log(`   Teléfono: ${p.profiles.phone}`);
        console.log(`   Empresa: ${p.profiles.company}`);
      }
    }
  }
  
  // Verificar todos los productores con profiles
  const { data: allProducers, error: err3 } = await supabase
    .from('producers')
    .select(`
      id,
      farm_name,
      profile_id,
      profiles (
        id,
        full_name,
        email,
        phone,
        company,
        role
      )
    `);
  
  if (allProducers) {
    console.log('\n=== ANÁLISIS DE COMPLETITUD ===');
    
    const incomplete = [];
    
    for (const p of allProducers) {
      const missing = [];
      
      if (!p.profiles) {
        missing.push('Sin profile asociado');
      } else {
        if (!p.profiles.full_name) missing.push('full_name');
        if (!p.profiles.email) missing.push('email');
        if (!p.profiles.phone) missing.push('phone');
        if (!p.profiles.company) missing.push('company');
      }
      
      if (missing.length > 0) {
        incomplete.push({
          farm_name: p.farm_name,
          missing: missing
        });
      }
    }
    
    console.log(`Total productores: ${allProducers.length}`);
    console.log(`Con información incompleta: ${incomplete.length}`);
    
    for (const p of incomplete) {
      console.log(`\n⚠️  ${p.farm_name}: ${p.missing.join(', ')}`);
    }
  }
}

main().catch(console.error);
