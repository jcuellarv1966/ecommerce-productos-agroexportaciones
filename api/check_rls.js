import dotenv from 'dotenv'
dotenv.config({ path: '../.env' })
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)

async function checkRLS() {
  const { data, error } = await supabase.rpc('get_policies') // if that function exists, or we query pg_policies directly
  if (error) {
    // let's query pg_policies using a direct sql string via postgres driver or via an rpc if we don't have one
    console.log("No rpc for policies. Fetching via raw query...")
  }
}

checkRLS()
