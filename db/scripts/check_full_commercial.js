#!/usr/bin/env node
/**
 * Script para verificar información comercial completa de productores
 * Incluye: datos básicos, exportación, productos, certificaciones
 */

import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';

config();

const SUPABASE_URL = process.env.SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY;

const supabase = createClient(SUPABASE_URL, SERVICE_KEY);

async function main() {
  console.log('🔍 Verificando información comercial completa de productores...\n');
  
  // Obtener productores con sus profiles
  const { data: producers } = await supabase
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
  
  // Obtener productos por productor
  const { data: products } = await supabase
    .from('products')
    .select('id, producer_id, name, is_active');
  
  // Obtener certificaciones por productor
  const { data: productCerts } = await supabase
    .from('product_certifications')
    .select('product_id');
  
  const { data: certifications } = await supabase
    .from('certifications')
    .select('id, name');
  
  if (producers) {
    console.log('=== ANÁLISIS COMERCIAL COMPLETO ===\n');
    
    const incompleteProducers = [];
    
    for (const producer of producers) {
      const issues = [];
      
      // 1. Datos de contacto básicos
      if (!producer.profiles) {
        issues.push('❌ Sin profile asociado');
      } else {
        if (!producer.profiles.full_name) issues.push('❌ Falta nombre de contacto');
        if (!producer.profiles.email && !producer.profiles.contact_email) issues.push('❌ Falta email de contacto');
        if (!producer.profiles.phone) issues.push('❌ Falta teléfono de contacto');
        if (!producer.profiles.company_name) issues.push('⚠️ Falta nombre de empresa en profile');
        if (!producer.profiles.website) issues.push('⚠️ Falta sitio web');
        if (!producer.profiles.ruc) issues.push('⚠️ Falta RUC');
      }
      
      // 2. Datos de la empresa
      if (!producer.address) issues.push('❌ Falta dirección');
      if (!producer.hectares) issues.push('⚠️ Falta información de hectáreas');
      if (!producer.founded_year) issues.push('⚠️ Falta año de fundación');
      if (!producer.export_since) issues.push('⚠️ Falta año de inicio de exportaciones');
      if (!producer.export_volume_tons) issues.push('⚠️ Falta volumen de exportación');
      
      // 3. Productos
      const producerProducts = products?.filter(p => p.producer_id === producer.id && p.is_active) || [];
      if (producerProducts.length === 0) {
        issues.push('❌ Sin productos activos');
      }
      
      // 4. Certificaciones
      const productIds = producerProducts.map(p => p.id);
      const certIds = productCerts?.filter(pc => productIds.includes(pc.product_id)).map(pc => pc.product_id) || [];
      const uniqueCerts = [...new Set(certIds)];
      
      if (producerProducts.length > 0 && uniqueCerts.length === 0) {
        issues.push('❌ Sin certificaciones en productos');
      }
      
      if (issues.length > 0) {
        incompleteProducers.push({
          farm_name: producer.farm_name,
          zone: producer.zone,
          issues: issues
        });
      }
    }
    
    // Mostrar resultados
    console.log(`Total productores: ${producers.length}`);
    console.log(`Con información completa: ${producers.length - incompleteProducers.length}`);
    console.log(`Con información incompleta: ${incompleteProducers.length}\n`);
    
    if (incompleteProducers.length > 0) {
      console.log('=== PRODUCTORES CON INFORMACIÓN COMERCIAL INCOMPLETA ===\n');
      
      for (const producer of incompleteProducers) {
        console.log(`📋 ${producer.farm_name} (${producer.zone}):`);
        for (const issue of producer.issues) {
          console.log(`   ${issue}`);
        }
        console.log('');
      }
    } else {
      console.log('✅ Todos los productores tienen información comercial completa');
    }
    
    // Resumen de campos
    console.log('=== RESUMEN DE CAMPOS COMERCIALES ===\n');
    
    const fieldsToCheck = [
      { name: 'Profile - Full Name', check: p => p.profiles?.full_name },
      { name: 'Profile - Email', check: p => p.profiles?.email || p.profiles?.contact_email },
      { name: 'Profile - Phone', check: p => p.profiles?.phone },
      { name: 'Profile - Company Name', check: p => p.profiles?.company_name },
      { name: 'Profile - Website', check: p => p.profiles?.website },
      { name: 'Profile - RUC', check: p => p.profiles?.ruc },
      { name: 'Producer - Address', check: p => p.address },
      { name: 'Producer - Hectares', check: p => p.hectares },
      { name: 'Producer - Founded Year', check: p => p.founded_year },
      { name: 'Producer - Export Since', check: p => p.export_since },
      { name: 'Producer - Export Volume', check: p => p.export_volume_tons },
      { name: 'Active Products', check: p => products?.filter(pr => pr.producer_id === p.id && pr.is_active).length > 0 },
      { name: 'Has Certifications', check: p => {
        const pIds = products?.filter(pr => pr.producer_id === p.id).map(pr => pr.id) || [];
        return productCerts?.some(pc => pIds.includes(pc.product_id));
      }}
    ];
    
    for (const field of fieldsToCheck) {
      const withData = producers.filter(p => field.check(p)).length;
      const missing = producers.length - withData;
      const status = missing === 0 ? '✅' : '⚠️';
      console.log(`${status} ${field.name}: ${withData}/${producers.length} completos`);
    }
  }
}

main().catch(console.error);
