import dotenv from 'dotenv'
dotenv.config({ path: '../.env' })
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)

async function checkProfiles() {
  const { data, error } = await supabase.from('profiles').select('*').in('id', ['b4000024-0000-4000-a000-000000000024', 'b4000033-0000-4000-a000-000000000033'])
  console.log(data, error)
}

checkProfiles()
