import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

const url = process.env.VITE_SUPABASE_URL;
const anonKey = process.env.VITE_SUPABASE_ANON_KEY;
const serviceKey = process.env.VITE_SUPABASE_SERVICE_ROLE_KEY;

console.log('=== Test de conexión Supabase (VPS Dokploy) ===');
console.log('URL:', url);
console.log('Anon key:', anonKey?.slice(0, 20) + '...');
console.log('');

const supabase = createClient(url, anonKey);
const supabaseAdmin = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false }
});

async function test() {
  // 1. Test anon key - lectura pública
  console.log('1. Probando anon key (lectura v_catalog)...');
  const { data: catalog, error: catErr } = await supabase
    .from('v_catalog')
    .select('id, name, slug, category, price_usd_kg, certifications')
    .limit(5);
  
  if (catErr) {
    console.error('❌ Error anon:', catErr.message);
  } else {
    console.log('✅ Catálogo accesible:', catalog?.length, 'productos');
    catalog?.forEach(p => console.log(`   - ${p.name} (${p.category}) $${p.price_usd_kg}/kg`));
  }

  // 2. Test service_role - listar tablas
  console.log('\n2. Probando service_role (acceso admin)...');
  const { data: tables, error: tblErr } = await supabaseAdmin
    .from('information_schema.tables')
    .select('table_name')
    .eq('table_schema', 'public')
    .order('table_name');
  
  if (tblErr) {
    console.error('❌ Error admin:', tblErr.message);
  } else {
    console.log('✅ Tablas públicas:', tables?.map(t => t.table_name).join(', '));
  }

  // 3. Test auth - verificar configuración
  console.log('\n3. Verificando configuración Auth...');
  const { data: authConfig, error: authErr } = await supabaseAdmin
    .from('auth.users')
    .select('id, email, role')
    .limit(3);
  
  if (authErr) {
    console.log('⚠️ Auth users (requiere permisos):', authErr.message);
  } else {
    console.log('✅ Usuarios auth:', authConfig?.length);
  }

  // 4. Test Storage buckets
  console.log('\n4. Verificando Storage buckets...');
  const { data: buckets, error: bucketErr } = await supabaseAdmin.storage.listBuckets();
  
  if (bucketErr) {
    console.error('❌ Error buckets:', bucketErr.message);
  } else {
    console.log('✅ Buckets:', buckets?.map(b => b.name).join(', '));
  }

  // 5. Test Realtime
  console.log('\n5. Probando Realtime (canal test)...');
  const channel = supabase.channel('test-connection');
  const connected = await new Promise(resolve => {
    const timeout = setTimeout(() => resolve(false), 5000);
    channel.subscribe(status => {
      if (status === 'SUBSCRIBED') {
        clearTimeout(timeout);
        resolve(true);
      }
    });
  });
  await supabase.removeChannel(channel);
  console.log(connected ? '✅ Realtime conectado' : '⚠️ Realtime no disponible (timeout)');

  console.log('\n=== Resumen ===');
  console.log('URL:', url);
  console.log('Estado: Configuración completada ✅');
}

test().catch(console.error);