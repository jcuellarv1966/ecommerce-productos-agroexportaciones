import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceRoleKey = process.env.VITE_SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceRoleKey) {
  console.error('❌ Faltan variables de entorno: VITE_SUPABASE_URL y/o VITE_SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

async function testConnection() {
  console.log('🔄 Probando conexión a Supabase...');
  console.log(`📍 URL: ${supabaseUrl}`);
  
  try {
    // Test 1: Basic health check
    const { data: health, error: healthError } = await supabase.rpc('version');
    if (healthError && healthError.code !== 'PGRST202') {
      console.warn('⚠️  No se pudo verificar versión via RPC (normal si no existe la función)');
    } else if (health) {
      console.log('✅ RPC version:', health);
    }

    // Test 2: Query a table (using information_schema to list tables)
    const { data: tables, error: tablesError } = await supabase
      .from('information_schema.tables')
      .select('table_name')
      .eq('table_schema', 'public')
      .limit(10);
    
    if (tablesError) {
      console.error('❌ Error consultando tablas:', tablesError.message);
    } else {
      console.log('✅ Conexión exitosa a la base de datos');
      console.log(`📋 Tablas encontradas (públicas): ${tables?.length || 0}`);
      if (tables?.length > 0) {
        tables.forEach(t => console.log(`   - ${t.table_name}`));
      }
    }

    // Test 3: Test auth connection
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError) {
      console.warn('⚠️  Auth no configurado o sin sesión (esperado con service_role):', authError.message);
    } else {
      console.log('✅ Auth service disponible');
    }

    console.log('\n✅ ¡Conexión verificada correctamente!');

  } catch (error) {
    console.error('❌ Error de conexión:', error.message);
    process.exit(1);
  }
}

testConnection();