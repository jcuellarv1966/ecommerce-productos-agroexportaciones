import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import Stripe from 'https://esm.sh/stripe@12.18.0?target=deno'

const stripeSecret = Deno.env.get('STRIPE_SECRET_KEY')
if (!stripeSecret) throw new Error('STRIPE_SECRET_KEY no configurada')

const stripe = new Stripe(stripeSecret, {
  apiVersion: '2023-10-16',
  httpClient: Stripe.createFetchHttpClient(),
})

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
    const path = new URL(req.url).pathname

    if (path.endsWith('/create-intent')) {
      return handleCreateIntent(supabase, user.id, body)
    }
    if (path.endsWith('/confirm')) {
      return handleConfirm(supabase, user.id, body)
    }

    return new Response(
      JSON.stringify({ error: 'Ruta no encontrada' }),
      { status: 404, headers: { 'Content-Type': 'application/json' } },
    )
  } catch (err) {
    console.error('stripe-payment error:', err)
    return new Response(
      JSON.stringify({ error: err.message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } },
    )
  }
})

async function handleCreateIntent(supabase, userId, { orderId, amount, currency }) {
  const { data: order, error: oErr } = await supabase
    .from('orders')
    .select('id, total_usd, buyer_id, status')
    .eq('id', orderId)
    .single()

  if (oErr || !order) throw new Error('Orden no encontrada')
  if (order.buyer_id !== userId) throw new Error('No eres el dueño de esta orden')
  if (order.status !== 'payment_pending') throw new Error('La orden no está lista para pago')

  const paymentIntent = await stripe.paymentIntents.create({
    amount: Math.round(order.total_usd * 100),
    currency: (currency || 'usd').toLowerCase(),
    metadata: { order_id: orderId },
    automatic_payment_methods: { enabled: true },
  })

  return new Response(
    JSON.stringify({ clientSecret: paymentIntent.client_secret, paymentIntentId: paymentIntent.id }),
    { status: 200, headers: { 'Content-Type': 'application/json' } },
  )
}

async function handleConfirm(supabase, userId, { orderId, paymentIntentId }) {
  const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId)

  if (paymentIntent.metadata?.order_id !== orderId) {
    throw new Error('El PaymentIntent no corresponde a esta orden')
  }

  const { data: order, error: oErr } = await supabase
    .from('orders')
    .select('id, buyer_id')
    .eq('id', orderId)
    .single()

  if (oErr || !order) throw new Error('Orden no encontrada')
  if (order.buyer_id !== userId) throw new Error('No eres el dueño de esta orden')

  if (paymentIntent.status === 'succeeded') {
    await supabase
      .from('payments')
      .update({ status: 'succeeded' })
      .eq('order_id', orderId)
      .eq('provider_payment_id', paymentIntentId)

    await supabase
      .from('orders')
      .update({
        status: 'payment_completed',
        paid_at: new Date().toISOString(),
      })
      .eq('id', orderId)
  }

  return new Response(
    JSON.stringify({ status: paymentIntent.status }),
    { status: 200, headers: { 'Content-Type': 'application/json' } },
  )
}
