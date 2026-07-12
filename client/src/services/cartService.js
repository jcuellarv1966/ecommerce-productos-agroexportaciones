import { supabase } from '../lib/supabase';

export async function fetchCartItems(userId) {
  const { data, error } = await supabase
    .from('carrito_items')
    .select('*')
    .eq('buyer_id', userId)
    .order('created_at');

  if (error) throw error;
  return data || [];
}

export async function addCartItem(userId, item) {
  const { data, error } = await supabase
    .from('carrito_items')
    .upsert({
      buyer_id: userId,
      product_id: item.product_id,
      product_name: item.product_name || '',
      product_slug: item.product_slug || '',
      producer_id: item.producer_id || null,
      producer_name: item.producer_name || '',
      image_url: item.image_url || '',
      quantity_kg: item.quantity_kg,
      unit_price: item.unit_price,
      incoterm: item.incoterm || 'FOB',
      incoterm_place: item.incoterm_place || '',
      notes: item.notes || '',
    }, { onConflict: 'buyer_id,product_id' })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateCartItem(userId, productId, updates) {
  const { data, error } = await supabase
    .from('carrito_items')
    .update({
      quantity_kg: updates.quantity_kg,
      unit_price: updates.unit_price,
      incoterm: updates.incoterm,
      incoterm_place: updates.incoterm_place,
      notes: updates.notes,
      product_name: updates.product_name,
      product_slug: updates.product_slug,
      producer_id: updates.producer_id,
      producer_name: updates.producer_name,
      image_url: updates.image_url,
    })
    .eq('buyer_id', userId)
    .eq('product_id', productId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function removeCartItem(userId, productId) {
  const { error } = await supabase
    .from('carrito_items')
    .delete()
    .eq('buyer_id', userId)
    .eq('product_id', productId);

  if (error) throw error;
}

export async function clearCart(userId) {
  const { error } = await supabase
    .from('carrito_items')
    .delete()
    .eq('buyer_id', userId);

  if (error) throw error;
}

export async function syncCartToServer(userId, localItems) {
  for (const item of localItems) {
    await addCartItem(userId, item);
  }
}

export function groupItemsByProducer(items) {
  const groups = {};
  for (const item of items) {
    const key = item.producer_id || 'unknown';
    if (!groups[key]) {
      groups[key] = {
        producer_id: item.producer_id,
        producer_name: item.producer_name || 'Productor',
        items: [],
        subtotal: 0,
      };
    }
    groups[key].items.push(item);
    groups[key].subtotal += item.quantity_kg * item.unit_price;
  }
  return Object.values(groups);
}

export const INCOTERMS = [
  { value: 'EXW', label: 'EXW - Ex Works', desc: 'El comprador recoge en fábrica' },
  { value: 'FCA', label: 'FCA - Free Carrier', desc: 'Entrega al transportista' },
  { value: 'FOB', label: 'FOB - Free On Board', desc: 'Carga a bordo del buque' },
  { value: 'CFR', label: 'CFR - Cost and Freight', desc: 'Costo y flete al destino' },
  { value: 'CIF', label: 'CIF - Cost Insurance Freight', desc: 'Costo, seguro y flete' },
  { value: 'CPT', label: 'CPT - Carriage Paid To', desc: 'Flete pagado hasta destino' },
  { value: 'CIP', label: 'CIP - Carriage Insurance Paid', desc: 'Flete y seguro pagados' },
  { value: 'DAP', label: 'DAP - Delivered At Place', desc: 'Entregado en destino' },
  { value: 'DPU', label: 'DPU - Delivered at Place Unloaded', desc: 'Entregado y descargado' },
  { value: 'DDP', label: 'DDP - Delivered Duty Paid', desc: 'Todo pagado hasta destino' },
];

export const INCOTERM_DOCS = {
  EXW: ['commercial_invoice', 'packing_list'],
  FCA: ['commercial_invoice', 'packing_list', 'certificate_of_origin'],
  FOB: ['commercial_invoice', 'packing_list', 'certificate_of_origin', 'phytosanitary_cert', 'bill_of_lading'],
  CFR: ['commercial_invoice', 'packing_list', 'certificate_of_origin', 'phytosanitary_cert', 'bill_of_lading'],
  CIF: ['commercial_invoice', 'packing_list', 'certificate_of_origin', 'phytosanitary_cert', 'bill_of_lading', 'insurance_cert'],
  CPT: ['commercial_invoice', 'packing_list', 'certificate_of_origin', 'phytosanitary_cert'],
  CIP: ['commercial_invoice', 'packing_list', 'certificate_of_origin', 'phytosanitary_cert', 'insurance_cert'],
  DAP: ['commercial_invoice', 'packing_list', 'certificate_of_origin', 'phytosanitary_cert', 'bill_of_lading', 'insurance_cert'],
  DPU: ['commercial_invoice', 'packing_list', 'certificate_of_origin', 'phytosanitary_cert', 'bill_of_lading', 'insurance_cert'],
  DDP: ['commercial_invoice', 'packing_list', 'certificate_of_origin', 'phytosanitary_cert', 'bill_of_lading', 'insurance_cert', 'export_declaration'],
};

export const DOC_LABELS = {
  commercial_invoice: 'Factura Comercial',
  packing_list: 'Packing List',
  certificate_of_origin: 'Certificado de Origen',
  phytosanitary_cert: 'Certificado Fitosanitario',
  insurance_cert: 'Certificado de Seguro',
  bill_of_lading: 'Bill of Lading',
  export_declaration: 'Declaración de Exportación',
  customs_form: 'Formulario Aduanero',
};
