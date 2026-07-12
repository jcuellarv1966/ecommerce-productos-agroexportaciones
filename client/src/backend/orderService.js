import { supabase } from '../lib/supabase';

const FREIGHT_ESTIMATES = {
  FOB: { freight: 0, insurance: 0 },
  FAS: { freight: 0, insurance: 0 },
  EXW: { freight: 0, insurance: 0 },
  FCA: { freight: 0, insurance: 0 },
  CFR: { freight: 1, insurance: 0 },
  CPT: { freight: 1, insurance: 0 },
  CIF: { freight: 1, insurance: 1 },
  CIP: { freight: 1, insurance: 1 },
  DAP: { freight: 1, insurance: 1 },
  DPU: { freight: 1, insurance: 1 },
  DDP: { freight: 1, insurance: 1 },
};

function estimateFreight(incoterm, subtotal) {
  const est = FREIGHT_ESTIMATES[incoterm] || FREIGHT_ESTIMATES.FOB;
  const freight = est.freight ? Math.round(subtotal * 0.08 * 100) / 100 : 0;
  const insurance = est.insurance ? Math.round(subtotal * 0.012 * 100) / 100 : 0;
  return { freight, insurance };
}

export async function createOrder(buyerId, cartItems, shipping = {}) {
  if (!cartItems?.length) throw new Error('El carrito está vacío');

  const incoterm = shipping.incoterm || cartItems[0]?.incoterm || 'FOB';
  const subtotal = cartItems.reduce((s, i) => s + (i.quantity_kg * i.unit_price), 0);
  const { freight, insurance } = estimateFreight(incoterm, subtotal);
  const total = subtotal + freight + insurance;

  const { data: order, error: orderErr } = await supabase
    .from('orders')
    .insert({
      buyer_id: buyerId,
      status: 'payment_pending',
      currency: 'USD',
      subtotal_usd: subtotal,
      freight_usd: freight,
      insurance_usd: insurance,
      total_usd: total,
      incoterm,
      incoterm_place: shipping.incoterm_place || '',
      destination_country: shipping.country || '',
      destination_port: shipping.port || '',
      shipping_notes: shipping.notes || '',
    })
    .select()
    .single();

  if (orderErr) throw orderErr;

  const items = cartItems.map(i => ({
    order_id: order.id,
    product_id: i.product_id,
    producer_id: i.producer_id || null,
    quantity_kg: i.quantity_kg,
    unit_price_usd: i.unit_price,
    total_price_usd: i.quantity_kg * i.unit_price,
    incoterm: i.incoterm || incoterm,
  }));

  // Ensure producer_id from products table for items missing it
  const missingProducer = items.some(i => !i.producer_id);
  if (missingProducer) {
    const productIds = items.filter(i => !i.producer_id).map(i => i.product_id);
    const { data: products, error: prodErr } = await supabase
      .from('products')
      .select('id, producer_id')
      .in('id', productIds);
    if (prodErr) throw new Error('Error al buscar productos: ' + prodErr.message);
    const prodMap = new Map((products || []).map(p => [p.id, p.producer_id]));
    for (const item of items) {
      if (!item.producer_id) {
        item.producer_id = prodMap.get(item.product_id) || null;
      }
    }
  }

  const validItems = items.filter(i => i.producer_id);
  if (validItems.length === 0) throw new Error('No se pudo determinar el productor para ningún ítem del carrito');
  if (validItems.length !== items.length) {
    console.warn(`Se omitieron ${items.length - validItems.length} ítem(s) sin productor asignado`);
  }

  const { error: itemsErr } = await supabase
    .from('order_items')
    .insert(validItems);

  if (itemsErr) {
    await supabase.from('orders').delete().eq('id', order.id);
    throw itemsErr;
  }

  const { error: cartErr } = await supabase.from('carrito_items').delete().eq('buyer_id', buyerId);
  if (cartErr) console.warn('Error limpiando carrito:', cartErr);

  return { order, items };
}

export async function getMyOrders(userId) {
  const { data, error } = await supabase
    .from('orders')
    .select(`
      *,
      order_items (
        id, product_id, producer_id, quantity_kg, unit_price_usd, total_price_usd, incoterm,
        products ( name, slug ),
        producers ( farm_name )
      ),
      quotes ( id, amount_usd, status, valid_until, notes, created_at )
    `)
    .eq('buyer_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function getOrderById(orderId) {
  const { data, error } = await supabase
    .from('orders')
    .select(`
      *,
      order_items (
        id, product_id, producer_id, quantity_kg, unit_price_usd, total_price_usd, incoterm,
        products ( id, name, slug, variety, packaging, caliber ),
        producers ( id, farm_name, logo_url, profile_id )
      ),
      quotes (
        id, producer_id, amount_usd, currency, status, valid_until, notes, responded_at, created_at,
        producers ( farm_name, logo_url )
      ),
      payments ( id, provider, amount, currency, status, created_at ),
      export_documents ( id, doc_type, doc_number, file_url, status, generated_at )
    `)
    .eq('id', orderId)
    .single();

  if (error) throw error;

  const { data: { user } } = await supabase.auth.getUser();
  let isAdmin = false;
  if (user?.id) {
    const { data: profileData, error: profileErr } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();
    if (!profileErr) isAdmin = profileData?.role === 'admin';
  }

  const isOwner = data.buyer_id === user?.id;
  const isProducer = data.order_items?.some(
    i => i.producers?.profile_id === user?.id
  );

  if (!isOwner && !isAdmin && !isProducer) {
    throw new Error('No tienes permiso para ver esta orden');
  }

  return data;
}

export async function updateOrderStatus(orderId, status) {
  const validTransitions = {
    quote_requested: ['quote_sent', 'quote_declined', 'cancelled'],
    quote_sent: ['quote_accepted', 'cancelled'],
    quote_accepted: ['payment_pending', 'cancelled'],
    payment_pending: ['payment_completed', 'cancelled'],
    payment_completed: ['documentation', 'shipped', 'cancelled'],
    documentation: ['shipped', 'cancelled'],
    shipped: ['delivered', 'cancelled'],
    delivered: [],
    cancelled: [],
  };

  const { data: current, error: fetchErr } = await supabase
    .from('orders')
    .select('status')
    .eq('id', orderId)
    .single();

  if (fetchErr) throw new Error('Error al obtener la orden: ' + fetchErr.message);
  if (!current) throw new Error('Orden no encontrada');

  const allowed = validTransitions[current.status];
  if (!allowed?.includes(status)) {
    throw new Error(`Transición inválida: ${current.status} → ${status}`);
  }

  const updates = { status };
  if (status === 'payment_completed') updates.paid_at = new Date().toISOString();

  const { data, error } = await supabase
    .from('orders')
    .update(updates)
    .eq('id', orderId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getProducerOrders(producerId) {
  const { data, error } = await supabase
    .from('order_items')
    .select(`
      id, quantity_kg, unit_price_usd, total_price_usd, incoterm,
      orders!inner (
        id, buyer_id, status, total_usd, incoterm, destination_country, created_at,
        profiles!buyer_id ( full_name, company_name )
      ),
      products ( name, slug, variety )
    `)
    .eq('producer_id', producerId)
    .order('created_at', { ascending: false });

  if (error) throw error;

  const ordersMap = new Map();
  for (const item of data || []) {
    const o = item.orders;
    if (!ordersMap.has(o.id)) {
      ordersMap.set(o.id, {
        ...o,
        profiles: undefined,
        buyer: o.profiles,
        items: [],
      });
    }
    ordersMap.get(o.id).items.push({
      id: item.id,
      product: item.products,
      quantity_kg: item.quantity_kg,
      unit_price_usd: item.unit_price_usd,
      total_price_usd: item.total_price_usd,
      incoterm: item.incoterm,
    });
  }

  return Array.from(ordersMap.values());
}

export function calculateTotals(items, incoterm = 'FOB') {
  const subtotal = items.reduce((s, i) => s + (i.quantity_kg * (i.unit_price || i.unit_price_usd || 0)), 0);
  const { freight, insurance } = estimateFreight(incoterm, subtotal);
  return { subtotal, freight, insurance, total: subtotal + freight + insurance };
}
