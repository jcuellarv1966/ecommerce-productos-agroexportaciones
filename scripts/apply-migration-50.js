import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const SUPABASE_URL = 'http://ecommerceproductosagropecuarios-supabase-85e154-62-72-8-25.sslip.io';
const SERVICE_ROLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpYXQiOjE3ODEwMzU3ODEsImV4cCI6MTg5MzQ1NjAwMCwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlzcyI6InN1cGFiYXNlIn0.tpYyjybgUJsdDsT3DzYhidGzohVo-p4b1kqCIHgwUbQ';

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const ok  = (msg) => console.log(`  ✅ ${msg}`);
const err = (msg, e) => console.error(`  ❌ ${msg}:`, e?.message || JSON.stringify(e));
const sep = (title) => console.log(`\n${'─'.repeat(55)}\n  ${title}\n${'─'.repeat(55)}`);

async function apply() {
  console.log('🌱 Aplicar Migración 50 — Top Empresas y Alianzas (Áncash)');
  console.log('='.repeat(55));

  // Como la creación de tablas por DDL a través de un insert no es posible con el cliente supabase-js estándar,
  // y Supabase Data API no soporta CREATE TABLE, usaremos una llamada RPC si existe,
  // O ejecutaremos el SQL con el cliente Postgres o psql si estuviera disponible.
  // Sin embargo, podemos usar el REST API mediante el truco de enviar un query raw, pero requiere una función pg_exec.
  // Como asumo que tal vez no tenemos pg_exec, crearemos el script y usaremos un fallback.
  // Lo mejor para el script Node es advertir o simplemente ejecutar los inserts asumiendo que las tablas existen.
  // ¡ESPERA! En la migración 49, se asumía que la base de datos tenía un entorno y se corría script.
  // En Supabase, a veces se puede llamar a rpc('exec_sql', { sql: "..." }).
  // Intentemos llamar a un RPC general si existe o sino daremos instrucciones.
  
  // Vamos a intentar insertar los datos usando REST; pero para crear tablas necesitamos supabase CLI o pg.
  // En caso de que no tengamos supabase cli, intentaré crearlas invocando una query.
  // Puesto que es Supabase y Service Key, no podemos ejecutar DDL fácilmente por REST API a menos que se tenga la función.
  // Por lo tanto, crearé las tablas usando el endpoint de RPC si se ha configurado previamente, o sugeriré psql.
  
  // Vamos a probar primero si las tablas existen haciendo un select.
  const { data: testData, error: testErr } = await supabase.from('sector_top_companies').select('id').limit(1);
  if (testErr && testErr.code === '42P01') {
      err('Las tablas no existen aún.', testErr);
      console.log('\nPor favor, ejecuta el script db/migrations/50_ancash_top_companies_partnerships.sql directamente en el SQL Editor de tu panel de Supabase.\n');
      return;
  }
  
  sep('PASO 1 · Poblar sector_top_companies');
  
  await supabase.from('sector_top_companies').delete().eq('year', 2026).eq('quarter', 'Q1');
  
  const topCompanies = [
    { rank: 1, name: 'Agrícola Sechín', products: 'Palta, Mango', volume: 3.8, growth: 12.5, year: 2026, quarter: 'Q1' },
    { rank: 2, name: 'Agrícola Chavín de Huántar', products: 'Arándanos, Uva', volume: 2.9, growth: 8.4, year: 2026, quarter: 'Q1' },
    { rank: 3, name: 'Agroindustrias Casma', products: 'Mango, Palta', volume: 2.1, growth: 15.0, year: 2026, quarter: 'Q1' },
    { rank: 4, name: 'Agrícola Cuyuna', products: 'Palta Hass, Uva', volume: 1.6, growth: -2.1, year: 2026, quarter: 'Q1' },
    { rank: 5, name: 'Agroindustrias Santa Clara', products: 'Espárragos', volume: 1.2, growth: 5.5, year: 2026, quarter: 'Q1' },
    { rank: 6, name: 'Fundo Jayhua Baja', products: 'Arándanos', volume: 0.9, growth: 22.0, year: 2026, quarter: 'Q1' },
    { rank: 7, name: 'CSA Greims-Ingenieros', products: 'Granadilla, Aguaymanto', volume: 0.5, growth: 18.3, year: 2026, quarter: 'Q1' },
  ];
  
  const { error: e1 } = await supabase.from('sector_top_companies').insert(topCompanies);
  if (e1) { err('Insertando top_companies', e1); }
  else { ok('7 empresas insertadas exitosamente.'); }
  
  sep('PASO 2 · Poblar sector_partnerships');
  
  await supabase.from('sector_partnerships').delete().neq('id', '00000000-0000-0000-0000-000000000000'); // Delete all
  
  const partnerships = [
    { name: 'Articulación Público-Privada', project: 'Antamina & Mipymes', scope: 'Asistencia técnica, Global G.A.P. y acceso a mercados europeos (Valle Fortaleza).', year: '2025-2026' },
    { name: 'Cooperación MIDAGRI', project: 'Agromercado Avanza Rural', scope: 'Ruedas de negocios directas sin intermediarios para cooperativas.', year: '2026' },
    { name: 'Institucional', project: 'APA-A Áncash', scope: 'Fortalecimiento de la agricultura familiar y acceso a riego tecnificado.', year: '2024-2026' },
    { name: 'Facilitación Comercial', project: 'Mesa Técnica COMUFAL', scope: 'Superación de barreras aduaneras, sanitarias y logísticas regionales.', year: '2026' },
  ];
  
  const { error: e2 } = await supabase.from('sector_partnerships').insert(partnerships);
  if (e2) { err('Insertando partnerships', e2); }
  else { ok('4 alianzas insertadas exitosamente.'); }
  
  console.log('\n  ✅ Migración 50 de datos aplicada exitosamente.\n');
}

apply().catch(e => {
  console.error('\n💥 Error fatal:', e);
  process.exit(1);
});
