import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

const pool = new Pool({
  host: '62.72.8.25',
  port: 5432,
  database: 'postgres',
  user: 'postgres',
  password: 'postgres',
  ssl: false,
});

async function testPG() {
  console.log('🔄 Probando conexión directa a PostgreSQL...');
  console.log('📍 Host: 62.72.8.25:5432');
  
  try {
    const client = await pool.connect();
    console.log('✅ Conexión a PostgreSQL exitosa');
    
    const tables = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name
    `);
    
    console.log(`📋 Tablas encontradas (${tables.rows.length}):`);
    tables.rows.forEach(t => console.log(`   - ${t.table_name}`));
    
    client.release();
    await pool.end();
  } catch (error) {
    console.error('❌ Error de conexión:', error.message);
    console.error('⚠️  Nota: El usuario/contraseña por defecto (postgres/postgres) puede no ser correcto');
    console.error('   Verifica las credenciales en Dokploy/Supabase');
    process.exit(1);
  }
}

testPG();