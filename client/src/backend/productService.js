/**
 * productService.js
 * Servicio para gestionar el catálogo de productos en Supabase.
 */

import { supabase } from '../lib/supabase';

/**
 * Obtiene todos los productos activos del catálogo (vista pública).
 * @param {object} filters - Filtros opcionales: { category, zone, certification }
 * @returns {Promise<{data: Array, error: object}>}
 */
export const getProducts = async (filters = {}) => {
  let query = supabase
    .from('products')
    .select(`
      id, slug, name, category, variety, description,
      price_usd_kg, price_cif_kg, price_range, min_order_kg,
      is_featured, weekly_change, monthly_volume,
      caliber, packaging, season_start, season_end, producer_id
    `)
    .eq('is_active', true);

  if (filters.category && filters.category !== 'all') {
    query = query.eq('category', filters.category);
  }

  if (filters.zone) {
    query = query.eq('zone', filters.zone);
  }

  if (filters.certification) {
    query = query.contains('certifications', [filters.certification]);
  }

  if (filters.search) {
    query = query.ilike('name', `%${filters.search}%`);
  }

  if (filters.featured) {
    query = query.eq('is_featured', true);
  }

  const { data, error } = await query.order('name');
  return { data, error };
};

/**
 * Obtiene un producto con todos sus detalles por su slug (URL amigable).
 * @param {string} slug - Identificador de URL del producto.
 */
export const getProductBySlug = async (slug) => {
  const { data, error } = await supabase
    .from('products')
    .select(`
      id, slug, name, category, variety, description,
      price_usd_kg, price_cif_kg, price_range, min_order_kg,
      is_featured, weekly_change, monthly_volume,
      caliber, packaging, season_start, season_end, producer_id
    `)
    .eq('slug', slug)
    .eq('is_active', true)
    .single();
  return { data, error };
};

/**
 * Obtiene el detalle completo de un producto, incluyendo galería de imágenes
 * y todas sus certificaciones con fechas de vencimiento.
 * @param {string} productId - UUID del producto.
 */
export const getProductDetail = async (productId) => {
  const [productResult, imagesResult, certificationsResult] = await Promise.all([
    supabase.from('products').select('id, slug, name, category, variety, description, caliber, packaging, min_order_kg, price_usd_kg, price_cif_kg, price_range, is_featured, weekly_change, monthly_volume, season_start, season_end, producer_id, producers(farm_name, zone)').eq('id', productId).single(),
    supabase.from('product_images').select('id, url, position, alt_text').eq('product_id', productId).order('position'),
    supabase
      .from('product_certifications')
      .select('certification_id, certifications(name, logo_url)')
      .eq('product_id', productId),
  ]);

  return {
    product: productResult.data,
    images: imagesResult.data,
    certifications: certificationsResult.data,
    error: productResult.error || imagesResult.error || certificationsResult.error,
  };
};

/**
 * Crea un nuevo producto (requiere rol de 'producer' o 'admin').
 * @param {object} productData - Datos del producto.
 */
export const createProduct = async (productData) => {
  const { data, error } = await supabase
    .from('products')
    .insert([productData])
    .select()
    .single();
  return { data, error };
};

/**
 * Actualiza un producto existente.
 * @param {string} productId - UUID del producto a actualizar.
 * @param {object} updates - Campos a modificar.
 */
export const updateProduct = async (productId, updates) => {
  const { data, error } = await supabase
    .from('products')
    .update(updates)
    .eq('id', productId)
    .select()
    .single();
  return { data, error };
};

/**
 * Sube una imagen de producto a Supabase Storage.
 * @param {string} productId - UUID del producto dueño de la imagen.
 * @param {File} file - Archivo de imagen.
 * @param {number} position - Posición en la galería (0 = portada).
 */
export const uploadProductImage = async (productId, file, position = 0) => {
  const fileExt = file.name.split('.').pop();
  const fileName = `${productId}/${Date.now()}.${fileExt}`;

  // 1. Subir imagen al bucket de Storage
  const { error: uploadError } = await supabase.storage
    .from('product-images')
    .upload(fileName, file, { upsert: true });

  if (uploadError) return { data: null, error: uploadError };

  // 2. Obtener la URL pública
  const { data: urlData } = supabase.storage
    .from('product-images')
    .getPublicUrl(fileName);

  // 3. Guardar la referencia en la base de datos
  const { data, error } = await supabase
    .from('product_images')
    .insert([{ product_id: productId, url: urlData.publicUrl, position }])
    .select()
    .single();

  return { data, error };
};
