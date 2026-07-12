/**
 * inquiryService.js
 * Servicio para gestionar las solicitudes de cotización B2B.
 */

import { supabase } from '../lib/supabase';

/**
 * Envía una solicitud de cotización.
 * Puede ser enviada por cualquier visitante (no requiere autenticación).
 * @param {object} inquiryData - Datos del formulario de contacto.
 * @example
 * await submitInquiry({
 *   product_id: 'uuid-del-producto',
 *   contact_name: 'John Doe',
 *   contact_email: 'john@importerco.com',
 *   contact_company: 'GlobalFruits Inc.',
 *   contact_country: 'United States',
 *   message: 'We are interested in 20 tons of Hass avocado...',
 *   quantity_kg: 20000,
 *   destination: 'Miami, USA',
 * });
 */
export const submitInquiry = async (inquiryData) => {
  // Si hay sesión activa, asociar el buyer_id automáticamente
  const { data: { user } } = await supabase.auth.getUser();

  const payload = {
    ...inquiryData,
    buyer_id: user?.id ?? null,
  };

  const { data, error } = await supabase
    .from('inquiries')
    .insert([payload])
    .select()
    .single();

  return { data, error };
};

/**
 * Obtiene las solicitudes del comprador autenticado.
 */
export const getMyInquiries = async () => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: new Error('Usuario no autenticado') };

  const { data, error } = await supabase
    .from('inquiries')
    .select(`
      *,
      products ( name, slug )
    `)
    .eq('buyer_id', user.id)
    .order('created_at', { ascending: false });

  return { data, error };
};

/**
 * Obtiene TODAS las solicitudes (solo para administradores).
 * @param {inquiry_status} status - Filtrar por estado (opcional).
 */
export const getAllInquiries = async (status = null) => {
  let query = supabase
    .from('inquiries')
    .select(`
      *,
      products ( name, slug ),
      profiles ( full_name, company_name )
    `)
    .order('created_at', { ascending: false });

  if (status) {
    query = query.eq('status', status);
  }

  const { data, error } = await query;
  return { data, error };
};

/**
 * Actualiza el estado de una solicitud (solo para administradores).
 * @param {string} inquiryId - UUID de la solicitud.
 * @param {object} updates - { status, admin_notes }
 */
export const updateInquiryStatus = async (inquiryId, updates) => {
  const { data, error } = await supabase
    .from('inquiries')
    .update(updates)
    .eq('id', inquiryId)
    .select()
    .single();

  return { data, error };
};
