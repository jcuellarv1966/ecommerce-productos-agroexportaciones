import dotenv from 'dotenv'
dotenv.config({ path: '../.env' })
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)

async function checkOrder() {
  const orderId = 'f36a179b-26f3-4145-9f9e-dbd0690218d2'
  console.log(`Checking order: ${orderId}`)
  
  const { data, error } = await supabase.from('orders').select('*').eq('id', orderId)
  
  if (error) {
    console.error('Error fetching order:', error)
  } else {
    console.log('Order found:', data)
  }
}

checkOrder()
