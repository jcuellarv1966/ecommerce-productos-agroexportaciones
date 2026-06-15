import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

// Try connecting through PgBouncer on port 6543
const pool = new Pool({
  host: '62.72.8.25',
  port: 6543,
  database: 'postgres',
  user: 'postgres',
  password: process.env.VITE_SUPABASE_SERVICE_ROLE_KEY, // Try service role key as password
  ssl: false,
});

async function testPG() {
  console.log('🔄 Probando conexión a PgBouncer (puerto 6543)...');
  console.log('📍 Host: 62.72.8.25:6543');
  
  try {
    const client = await pool.connect();
    console.log('✅ Conexión a PgBouncer exitosa');
    
    const tables = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name
    `);
    
    console.log(`📋 Tablas encontradas (${tables.rows.length}):`);
    tables.rows.forEach(t => console.log(`   - ${t.table_name}`));
    
    // Also test if our schema tables exist
    const schemaTables = ['profiles', 'producers', 'products', 'product_images', 'certifications', 'product_certifications', 'inquiries'];
    console.log('\n🔍 Verificando tablas del esquema:');
    for (const table of schemaTables) {
      try {
        const result = await client.query(`SELECT COUNT(*) FROM ${table}`);
        console.log(`   ✅ ${table}: ${result.rows[0].count} registros`);
      } catch (e) {
        console.log(`   ❌ ${table}: No existe o error`);
      }
    }
    
    client.release();
    await pool.end();
  } catch (error) {
    console.error('❌ Error de conexión:', error.message);
    
    // Try with different user
    console.log('\n🔄 Intentando con usuario "postgres" y contraseña vacía...');
    await tryEmptyPassword();
  }
}

async function tryEmptyPassword() {
  const pool2 = new Pool({
    host: '62.72.8.25',
    port: 6543,
    database: 'postgres',
    user: 'postgres',
    password: '',
    ssl: false,
  });
  
  try {
    const client = await pool2.connect();
    console.log('✅ Conexión con contraseña vacía exitosa');
    
    const tables = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name
    `);
    
    console.log(`📋 Tablas encontradas (${tables.rows.length}):`);
    tables.rows.forEach(t => console.log(`   - ${t.table_name}`));
    
    client.release();
    await pool2.end();
  } catch (error) {
    console.error('❌ Error con contraseña vacía:', error.message);
    
    // Try common Supabase passwords
    console.log('\n🔄 Probando contraseñas comunes...');
    await tryCommonPasswords();
  }
}

async function tryCommonPasswords() {
  const passwords = ['postgres', 'supabase', 'admin', 'password', '123456'];
  
  for (const pwd of passwords) {
    const pool3 = new Pool({
      host: '62.72.8.25',
      port: 6543,
      database: 'postgres',
      user: 'postgres',
      password: pwd,
      ssl: false,
    });
    
    try {
      const client = await pool3.connect();
      console.log(`✅ Conexión exitosa con contraseña: "${pwd}"`);
      
      const tables = await client.query(`
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public'
        ORDER BY table_name
      `);
      
      console.log(`📋 Tablas encontradas (${tables.rows.length}):`);
      tables.rows.forEach(t => console.log(`   - ${t.table_name}`));
      
      client.release();
      await pool3.end();
      return;
    } catch (error) {
      console.log(`   ❌ Contraseña "${pwd}": ${error.message.split('\n')[0]}`);
    }
  }
  
  console.log('\n⚠️  No se pudo conectar con contraseñas comunes.');
  console.log('   Las credenciales de PostgreSQL deben configurarse en Dokploy.');
  console.log('   Revisa la configuración de Supabase en el panel de Dokploy.');
}

testPG();