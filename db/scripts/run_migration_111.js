#!/usr/bin/env node
/**
 * Script para ejecutar la migración 111 (RUCs y Sitios Web de Productores)
 * Usa la API REST de Supabase para ejecutar UPDATE statements
 *
 * Uso: node db/scripts/run_migration_111.js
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
  // RUCs a actualizar
  { profile_id: 'a1000001-0000-0000-0000-000000000001', ruc: '20402805294', website: 'https://chavin.com.pe', name: 'Agrícola y Ganadera Chavín de Huántar S.A.' },
  { profile_id: 'a1000002-0000-0000-0000-000000000002', ruc: '20224133929', website: 'https://intipafoods.com', name: 'Intipa Foods S.A.C.' },
  { profile_id: 'a1000003-0000-0000-0000-000000000003', ruc: '20445534570', website: 'https://fundolospaltos.com.pe', name: 'Fundo Los Paltos S.A.C.' },
  { profile_id: '93f35518-3361-4bbe-89ab-861eb1ac56c2', ruc: '20611531088', website: null, name: 'EDIFLOR' },
  { profile_id: 'a0000004-0000-0000-0000-000000000004', ruc: '20600876491', website: 'https://westfaliagroup.com', name: 'Westfalia Fruit Perú S.A.C.' },
  { profile_id: 'a2000001-0000-0000-0000-000000000001', ruc: '20286844953', website: 'https://www.green-vegetable.com', name: 'Green Vegetables & Flowers S.A.C.' },
  { profile_id: 'a0000002-0000-0000-0000-000000000002', ruc: '20109930751', website: null, name: 'Agrícola Huarmey S.A.C.' },
  { profile_id: '8ab931e2-4fbc-42e3-ada7-8e13644e04aa', ruc: '20407808666', website: null, name: 'Cooperativa Agraria PURIFOR' },
  { profile_id: 'a2000004-0000-0000-0000-000000000004', ruc: '20604791848', website: null, name: 'MV Berries S.A.C.' },
  { profile_id: 'a2000006-0000-0000-0000-000000000006', ruc: '20510323735', website: 'https://misateperu.com', name: 'Misate Inversiones SAC' },
  { profile_id: 'a2000005-0000-0000-0000-000000000005', ruc: '20445761631', website: 'https://aacasma.org', name: 'AAC' },
  { profile_id: 'a2000002-0000-0000-0000-000000000002', ruc: '20602289029', website: null, name: 'Agronesis del Perú S.A.C.' },
  { profile_id: 'a2000003-0000-0000-0000-000000000003', ruc: '20602504621', website: null, name: 'O-Blue Berry E.I.R.L.' },
  { profile_id: 'a0000009-0000-0000-0000-000000000009', ruc: '20611966165', website: null, name: 'Casma Valley Fruits Producers S.A.C.' },
  // Solo websites (RUCs ya existentes)
  { profile_id: 'b3ff79bf-25f3-485e-af9b-ebc5f30cff45', ruc: null, website: 'https://chavindried.com', name: 'Chavín Dried S.A.C.' },
  { profile_id: '0d0261fc-1d6e-4860-9182-b20b28934d68', ruc: null, website: 'https://www.estanislao.com.pe', name: 'Sociedad Agraria Estanislao del Chimú S.A.C.' },
  { profile_id: 'a0000008-0000-0000-0000-000000000008', ruc: null, website: 'https://athos.com.pe', name: 'Exportadora Frutícola del Sur S.A. (Athos)' },
  { profile_id: 'a46a6154-ca34-4c1b-9aee-388f6095d4af', ruc: null, website: 'https://geoagro.pe', name: 'GEOAGRO S.A.C.' },
];

async function main() {
  console.log('🔧 Ejecutando migración 111 (RUCs y Sitios Web de Productores)...');
  console.log(`   Total productores a actualizar: ${updates.length}`);
  
  let successCount = 0;
  let errorCount = 0;
  
  for (const update of updates) {
    try {
      const payload = { updated_at: new Date().toISOString() };
      if (update.ruc) payload.ruc = update.ruc;
      if (update.website) payload.website = update.website;
      
      const { data, error } = await supabase
        .from('profiles')
        .update(payload)
        .eq('id', update.profile_id);
      
      if (error) {
        console.error(`❌ Error actualizando ${update.name}:`, error.message);
        errorCount++;
      } else {
        const changes = [];
        if (update.ruc) changes.push(`RUC=${update.ruc}`);
        if (update.website) changes.push(`web=${update.website}`);
        console.log(`✅ ${update.name}: ${changes.join(', ')}`);
        successCount++;
      }
    } catch (err) {
      console.error(`❌ Excepción actualizando ${update.name}:`, err.message);
      errorCount++;
    }
  }
  
  console.log('\n=== RESUMEN MIGRACIÓN 111 ===');
  console.log(`✅ Actualizaciones exitosas: ${successCount}`);
  console.log(`❌ Actualizaciones con error: ${errorCount}`);
  console.log(`Total procesados: ${updates.length}`);
}

main().catch(console.error);
