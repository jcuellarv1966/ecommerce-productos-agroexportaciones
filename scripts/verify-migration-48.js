import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'http://ecommerceproductosagropecuarios-supabase-85e154-62-72-8-25.sslip.io';
const SERVICE_ROLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpYXQiOjE3ODEwMzU3ODEsImV4cCI6MTg5MzQ1NjAwMCwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlzcyI6InN1cGFiYXNlIn0.tpYyjybgUJsdDsT3DzYhidGzohVo-p4b1kqCIHgwUbQ';

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function verify() {
  // Transacciones con fecha futura
  const { data: future } = await supabase
    .from('market_transactions')
    .select('code, date')
    .gt('date', '2026-06-29');
  console.log('Futuras:', future?.length || 0, future?.map(f => f.code).join(', ') || '(ninguna)');

  // Nuevas transacciones insertadas
  const codes = ['AGX-2026-0310','AGX-2026-0320','AGX-2026-0405','AGX-2026-0515','AGX-2026-0610','AGX-2026-0625'];
  const { data: news } = await supabase
    .from('market_transactions')
    .select('code, date, volume_kg, total_usd, source')
    .in('code', codes)
    .order('date');
  console.log('\nNuevas transacciones:');
  news?.forEach(t => console.log(`  ${t.code}  ${t.date}  ${t.volume_kg} kg  US$${t.total_usd}  [${t.source}]`));

  // Rango de fechas en la BD
  const { data: minMax } = await supabase
    .from('market_transactions')
    .select('date', { count: 'exact' })
    .order('date', { ascending: true })
    .limit(1);
  const { data: maxDate } = await supabase
    .from('market_transactions')
    .select('date')
    .order('date', { ascending: false })
    .limit(1);
  console.log(`\nRango: ${minMax?.[0]?.date} → ${maxDate?.[0]?.date}`);
  console.log(`Total: ${news?.length || 0}`);
}

verify().catch(e => console.error(e));
