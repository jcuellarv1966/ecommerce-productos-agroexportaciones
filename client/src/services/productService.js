import { supabase } from '../lib/supabase';
import { getInitials, getPortForZone } from '../utils/helpers';

export async function fetchProductsWithDetails(productIds = null) {
  let productsQuery = supabase
    .from('products')
    .select(`
      id, slug, name, category, variety, description,
      price_usd_kg, price_cif_kg, price_range, min_order_kg,
      is_featured, weekly_change, monthly_volume,
      caliber, packaging, season_start, season_end, producer_id
    `)
    .eq('is_active', true)
    .order('name');

  if (productIds && productIds.length > 0) {
    productsQuery = productsQuery.in('id', productIds);
  }

  const { data: productsData, error: productsError } = await productsQuery;
  if (productsError) throw productsError;
  if (!productsData || productsData.length === 0) return [];

  const producerIds = [...new Set(productsData.map(p => p.producer_id).filter(Boolean))];
  let producersMap = new Map();
  
  if (producerIds.length > 0) {
    const { data: producersData, error: producersError } = await supabase
      .from('producers')
      .select('id, farm_name, zone')
      .in('id', producerIds)
      .eq('is_active', true);
    if (producersError) throw producersError;
    producersMap = new Map((producersData || []).map(p => [p.id, p]));
  }

  const allProductIds = productsData.map(p => p.id);
  let imagesMap = new Map();
  let certsMap = new Map();

  if (allProductIds.length > 0) {
    const [imagesResult, certsResult] = await Promise.all([
      supabase
        .from('product_images')
        .select('product_id, url, position')
        .in('product_id', allProductIds)
        .eq('position', 0),
      supabase
        .from('product_certifications')
        .select('product_id, certifications(name)')
        .in('product_id', allProductIds),
    ]);

    imagesMap = new Map((imagesResult.data || []).map(img => [img.product_id, img.url]));

    (certsResult.data || []).forEach(c => {
      if (c.certifications?.name) {
        const existing = certsMap.get(c.product_id) || [];
        existing.push(c.certifications.name);
        certsMap.set(c.product_id, existing);
      }
    });
  }

  return productsData.map(p => {
    const producer = producersMap.get(p.producer_id);
    const mainImage = imagesMap.get(p.id);
    
    return {
      id: p.id,
      slug: p.slug,
      name: p.name,
      variety: p.variety,
      category: p.category,
      description: p.description,
      image: mainImage,
      fallback: mainImage,
      gallery: mainImage ? [mainImage] : [],
      certifications: certsMap.get(p.id) || [],
      pricePerKg: {
        fob: p.price_usd_kg || 0,
        cif: p.price_cif_kg || (p.price_usd_kg ? p.price_usd_kg * 1.1 : 0),
        range: p.price_range || ''
      },
      weeklyChange: p.weekly_change || 0,
      monthlyVolume: p.monthly_volume || 0,
      featured: p.is_featured,
      origin: producer ? `${producer.farm_name}, ${producer.zone}` : producer?.zone || '',
      valley: producer?.zone || '',
      minOrder: p.min_order_kg ? `${p.min_order_kg / 1000} t` : 'Consultar',
      specs: {
        calibre: p.caliber,
        empaque: p.packaging,
        temperatura: 'Según especificación',
        vida_util: 'Según especificación',
        brix: 'Según especificación',
        contenedor: '40\' Reefer',
      },
      incoterms: ['FOB', 'CIF'],
      paymentTerms: 'LC irrevocable a la vista / 30% anticipo, 70% contra B/L',
    };
  });
}

export async function fetchProductBySlug(slug) {
  const products = await fetchProductsWithDetails();
  return products.find(p => p.slug === slug) || null;
}

export async function fetchFeaturedProducts(limit = 6) {
  const { data: productsData, error } = await supabase
    .from('products')
    .select('id')
    .eq('is_featured', true)
    .eq('is_active', true);

  if (error || !productsData) return [];
  
  const productIds = productsData.map(p => p.id);
  const products = await fetchProductsWithDetails(productIds);
  return products.slice(0, limit);
}

export async function fetchRelatedProducts(category, excludeId, limit = 3) {
  const { data: productsData, error } = await supabase
    .from('products')
    .select('id')
    .eq('category', category)
    .neq('id', excludeId)
    .eq('is_active', true)
    .limit(limit * 2);

  if (error || !productsData) return [];
  
  const productIds = productsData.map(p => p.id);
  const products = await fetchProductsWithDetails(productIds);
  return products.slice(0, limit);
}

export async function fetchProductsByProducer(producerId) {
  const { data: productsData, error } = await supabase
    .from('products')
    .select('id')
    .eq('producer_id', producerId)
    .eq('is_active', true);

  if (error || !productsData) return [];
  
  const productIds = productsData.map(p => p.id);
  return fetchProductsWithDetails(productIds);
}