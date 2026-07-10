import { supabase } from '../lib/supabase';

export async function initStripePayment(orderId, buyerId) {
  const { data: order, error: oErr } = await supabase
    .from('orders')
    .select('total_usd, currency, buyer_id, status')
    .eq('id', orderId)
    .single();

  if (oErr) throw oErr;
  if (order.buyer_id !== buyerId) throw new Error('No eres el dueño de esta orden');
  if (order.status !== 'payment_pending') throw new Error('La orden no está lista para pago');
  if (order.total_usd <= 0) throw new Error('El monto a pagar debe ser mayor a cero');

  const functionsUrl = import.meta.env.VITE_SUPABASE_FUNCTIONS_URL;
  if (!functionsUrl) throw new Error('VITE_SUPABASE_FUNCTIONS_URL no configurada');

  const { data: { session } } = await supabase.auth.getSession();
  const token = session?.access_token;

  const response = await fetch(`${functionsUrl}/stripe-payment/create-intent`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({
      orderId,
      amount: Math.round(order.total_usd * 100),
      currency: (order.currency || 'USD').toLowerCase(),
    }),
  });

  if (!response.ok) {
    const errBody = await response.text();
    throw new Error(`Error al crear pago Stripe: ${errBody}`);
  }

  const { clientSecret, paymentIntentId } = await response.json();

  const { error: pErr } = await supabase
    .from('payments')
    .insert({
      order_id: orderId,
      provider: 'stripe',
      provider_payment_id: paymentIntentId,
      amount: order.total_usd,
      currency: order.currency || 'USD',
      status: 'pending',
      metadata: { client_secret: clientSecret },
    });

  if (pErr) throw pErr;

  return { clientSecret, paymentIntentId };
}

export async function confirmStripePayment(orderId, paymentIntentId) {
  const functionsUrl = import.meta.env.VITE_SUPABASE_FUNCTIONS_URL;
  if (!functionsUrl) throw new Error('VITE_SUPABASE_FUNCTIONS_URL no configurada');

  const { data: { session } } = await supabase.auth.getSession();
  const token = session?.access_token;

  const response = await fetch(`${functionsUrl}/stripe-payment/confirm`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({ orderId, paymentIntentId }),
  });

  if (!response.ok) {
    const errBody = await response.text();
    throw new Error(`Error al confirmar pago Stripe: ${errBody}`);
  }

  const result = await response.json();

  if (result.status === 'succeeded') {
    await supabase
      .from('payments')
      .update({ status: 'succeeded' })
      .eq('order_id', orderId)
      .eq('provider_payment_id', paymentIntentId);

    await supabase
      .from('orders')
      .update({
        status: 'payment_completed',
        paid_at: new Date().toISOString(),
      })
      .eq('id', orderId);
  } else {
    await supabase
      .from('payments')
      .update({ status: 'failed' })
      .eq('order_id', orderId)
      .eq('provider_payment_id', paymentIntentId);
  }

  return result;
}

export async function initCulqiPayment(orderId, buyerId) {
  const { data: order, error: oErr } = await supabase
    .from('orders')
    .select('total_usd, currency, buyer_id, status')
    .eq('id', orderId)
    .single();

  if (oErr) throw oErr;
  if (order.buyer_id !== buyerId) throw new Error('No eres el dueño de esta orden');
  if (order.status !== 'payment_pending') throw new Error('La orden no está lista para pago');

  const amountCents = Math.round(order.total_usd * 100);

  const { error: pErr } = await supabase
    .from('payments')
    .insert({
      order_id: orderId,
      provider: 'culqi',
      amount: order.total_usd,
      currency: order.currency || 'USD',
      status: 'pending',
      metadata: { amount_cents: amountCents },
    })
    .select()
    .single();

  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase
    .from('profiles')
    .select('email, full_name')
    .eq('id', buyerId)
    .single();

  return {
    amount: amountCents,
    currency: order.currency === 'PEN' ? 'PEN' : 'USD',
    email: user?.email || profile?.email || '',
    orderId,
    name: profile?.full_name || '',
  };
}

export async function processCulqiCharge(orderId, culqiToken) {
  const functionsUrl = import.meta.env.VITE_SUPABASE_FUNCTIONS_URL;
  if (!functionsUrl) throw new Error('VITE_SUPABASE_FUNCTIONS_URL no configurada');

  const { data: { session } } = await supabase.auth.getSession();
  const token = session?.access_token;

  const response = await fetch(`${functionsUrl}/culqi-payment/charge`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({ orderId, sourceId: culqiToken }),
  });

  if (!response.ok) {
    const errBody = await response.text();
    throw new Error(`Error al procesar pago Culqi: ${errBody}`);
  }

  const result = await response.json();

  if (result.status === 'succeeded' || result.object === 'charge') {
    await supabase
      .from('payments')
      .update({
        status: 'succeeded',
        provider_payment_id: result.id,
        provider_order_id: result.id,
      })
      .eq('order_id', orderId)
      .eq('provider', 'culqi');

    await supabase
      .from('orders')
      .update({
        status: 'payment_completed',
        paid_at: new Date().toISOString(),
      })
      .eq('id', orderId);
  }

  return result;
}

export async function getPaymentByOrder(orderId) {
  const { data, error } = await supabase
    .from('payments')
    .select('*')
    .eq('order_id', orderId)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data || null;
}
