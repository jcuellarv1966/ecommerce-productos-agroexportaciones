import dotenv from 'dotenv'
dotenv.config({ path: '../.env' })
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)

async function checkPolicies() {
  const { data, error } = await supabase.from('pg_policies').select('*').eq('tablename', 'payments')
  console.log('Payments policies:', data, error)
  const { data: d2, error: e2 } = await supabase.from('pg_policies').select('*').eq('tablename', 'orders')
  console.log('Orders policies:', d2, e2)
}

checkPolicies()
