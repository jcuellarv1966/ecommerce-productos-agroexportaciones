import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const CULQI_SECRET_KEY = Deno.env.get('CULQI_SECRET_KEY')
if (!CULQI_SECRET_KEY) throw new Error('CULQI_SECRET_KEY no configurada')

const CULQI_API = 'https://api.culqi.com/v2'

serve(async (req) => {
  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    )

    const authHeader = req.headers.get('Authorization')
    const token = authHeader?.replace('Bearer ', '')
    const { data: { user }, error: authErr } = await supabase.auth.getUser(token)
    if (authErr || !user) {
      return new Response(
        JSON.stringify({ error: 'No autorizado' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } },
      )
    }

    const body = await req.json()

    return handleCharge(supabase, user.id, body)
  } catch (err) {
    console.error('culqi-payment error:', err)
    return new Response(
      JSON.stringify({ error: err.message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } },
    )
  }
})

async function handleCharge(supabase, userId, { orderId, sourceId }) {
  const { data: order, error: oErr } = await supabase
    .from('orders')
    .select('id, total_usd, currency, buyer_id, status')
    .eq('id', orderId)
    .single()

  if (oErr || !order) throw new Error('Orden no encontrada')
  if (order.buyer_id !== userId) throw new Error('No eres el dueño de esta orden')
  if (order.status !== 'payment_pending') throw new Error('La orden no está lista para pago')

  const { data: { user } } = await supabase.auth.getUser()
  const { data: profile } = await supabase
    .from('profiles')
    .select('email, full_name')
    .eq('id', userId)
    .single()

  const amountCents = Math.round(order.total_usd * 100)

  const chargePayload = {
    amount: amountCents,
    currency_code: order.currency === 'PEN' ? 'PEN' : 'USD',
    email: user?.email || profile?.email || '',
    source_id: sourceId,
    metadata: {
      order_id: orderId,
      buyer_id: userId,
    },
  }

  const chargeRes = await fetch(`${CULQI_API}/charges`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${CULQI_SECRET_KEY}`,
    },
    body: JSON.stringify(chargePayload),
  })

  const chargeData = await chargeRes.json()

  if (!chargeRes.ok) {
    console.error('Culqi charge error:', chargeData)
    await supabase
      .from('payments')
      .update({
        status: 'failed',
        provider_payment_id: chargeData.id || null,
        provider_order_id: chargeData.id || null,
        metadata: { error: chargeData },
      })
      .eq('order_id', orderId)
      .eq('provider', 'culqi')

    return new Response(
      JSON.stringify({ error: chargeData.merchant_message || chargeData.user_message || 'Error en Culqi' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } },
    )
  }

  await supabase
    .from('payments')
    .update({
      status: 'succeeded',
      provider_payment_id: chargeData.id,
      provider_order_id: chargeData.id,
    })
    .eq('order_id', orderId)
    .eq('provider', 'culqi')

  await supabase
    .from('orders')
    .update({
      status: 'payment_completed',
      paid_at: new Date().toISOString(),
    })
    .eq('id', orderId)

  return new Response(
    JSON.stringify({ id: chargeData.id, status: chargeData.status || 'succeeded' }),
    { status: 200, headers: { 'Content-Type': 'application/json' } },
  )
}
