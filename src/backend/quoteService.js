import { supabase } from '../lib/supabase';

export async function requestQuote(orderId, buyerId) {
  const { data: order, error: orderErr } = await supabase
    .from('orders')
    .select('status, buyer_id')
    .eq('id', orderId)
    .single();

  if (orderErr) throw orderErr;
  if (order.buyer_id !== buyerId) throw new Error('No eres el dueño de esta orden');
  if (order.status !== 'quote_requested') throw new Error('La orden no está en estado de cotización');

  const { data, error } = await supabase
    .from('orders')
    .update({ status: 'quote_requested' })
    .eq('id', orderId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function respondToQuote(orderId, producerId, { amount_usd, valid_until, notes }) {
  const { data: order, error: orderErr } = await supabase
    .from('orders')
    .select('id, status')
    .eq('id', orderId)
    .single();

  if (orderErr) throw orderErr;
  if (order.status !== 'quote_requested' && order.status !== 'quote_declined') {
    throw new Error('La orden no acepta cotizaciones en este estado');
  }

  const isProducer = await supabase
    .from('order_items')
    .select('id')
    .eq('order_id', orderId)
    .eq('producer_id', producerId)
    .single();

  if (!isProducer.data) throw new Error('No eres productor de esta orden');

  const { data: quote, error: quoteErr } = await supabase
    .from('quotes')
    .insert({
      order_id: orderId,
      producer_id: producerId,
      amount_usd,
      currency: 'USD',
      status: 'pending',
      valid_until,
      notes,
      responded_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (quoteErr) throw quoteErr;

  await supabase
    .from('orders')
    .update({ status: 'quote_sent' })
    .eq('id', orderId);

  return quote;
}

export async function acceptQuote(quoteId, buyerId) {
  const { data: quote, error: qErr } = await supabase
    .from('quotes')
    .select('id, order_id, amount_usd, status')
    .eq('id', quoteId)
    .single();

  if (qErr) throw qErr;
  if (quote.status !== 'pending') throw new Error('Esta cotización ya no está vigente');

  const { data: order, error: oErr } = await supabase
    .from('orders')
    .select('buyer_id, status')
    .eq('id', quote.order_id)
    .single();

  if (oErr) throw oErr;
  if (order.buyer_id !== buyerId) throw new Error('No eres el comprador de esta orden');
  if (order.status !== 'quote_sent') throw new Error('La orden no tiene cotizaciones pendientes');

  const { error: updateQuoteErr } = await supabase
    .from('quotes')
    .update({ status: 'accepted' })
    .eq('id', quoteId);

  if (updateQuoteErr) throw updateQuoteErr;

  await supabase
    .from('quotes')
    .update({ status: 'declined' })
    .eq('order_id', quote.order_id)
    .neq('id', quoteId)
    .eq('status', 'pending');

  const { data: updated, error: updateErr } = await supabase
    .from('orders')
    .update({
      status: 'payment_pending',
      total_usd: quote.amount_usd,
    })
    .eq('id', quote.order_id)
    .select()
    .single();

  if (updateErr) throw updateErr;
  return updated;
}

export async function declineQuote(quoteId, buyerId) {
  const { data: quote, error: qErr } = await supabase
    .from('quotes')
    .select('id, order_id, status')
    .eq('id', quoteId)
    .single();

  if (qErr) throw qErr;
  if (quote.status !== 'pending') throw new Error('Esta cotización ya fue respondida');

  const { data: order, error: oErr } = await supabase
    .from('orders')
    .select('buyer_id, status')
    .eq('id', quote.order_id)
    .single();

  if (oErr) throw oErr;
  if (order.buyer_id !== buyerId) throw new Error('No eres el comprador de esta orden');

  const { error } = await supabase
    .from('quotes')
    .update({ status: 'declined' })
    .eq('id', quoteId);

  if (error) throw error;

  const hasMorePending = await supabase
    .from('quotes')
    .select('id')
    .eq('order_id', quote.order_id)
    .eq('status', 'pending')
    .limit(1);

  if (!hasMorePending.data?.length) {
    await supabase
      .from('orders')
      .update({ status: 'quote_requested' })
      .eq('id', quote.order_id);
  }

  return { declined: true };
}

export async function getQuotesByOrder(orderId) {
  const { data, error } = await supabase
    .from('quotes')
    .select(`
      *,
      producers ( id, farm_name, logo_url )
    `)
    .eq('order_id', orderId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}
