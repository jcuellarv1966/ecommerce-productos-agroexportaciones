import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://agroexportaciones-ancash-supabase.educadigital.cloud';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpYXQiOjE3ODEwMzU3ODEsImV4cCI6MTg5MzQ1NjAwMCwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlzcyI6InN1cGFiYXNlIn0.tpYyjybgUJsdDsT3DzYhidGzohVo-p4b1kqCIHgwUbQ';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function run() {
  const { data: producersTable, error } = await supabase.from('producers').select('*').limit(1);
  if (error) {
    console.error('Error:', error);
  } else {
    console.log('Producers table columns:', Object.keys(producersTable[0]));
  }
}

run();
