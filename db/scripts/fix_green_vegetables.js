#!/usr/bin/env node
import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';
import { randomUUID } from 'crypto';

config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY);

const { data: producers } = await supabase
  .from('producers')
  .select('id')
  .eq('farm_name', 'Green Vegetables & Flowers S.A.C.');

const producerId = producers[0].id;

const products = [
  {
    id: randomUUID(),
    name: 'Arándano Fresco Green Vegetables',
    slug: 'arandano-fresco-green-vegetables',
    category: 'frutas',
    variety: 'Biloxi / Emerald',
    description: 'Arándano fresco de altura cultivado en Caraz, Callejón de Huaylas. Exportador activo con 30+ años de experiencia. Certificaciones Global GAP, HACCP, BRC, BASC, FSMA.',
    caliber: '12-18 mm',
    packaging: 'Clamshell 125g x 12 en caja 1.5 kg',
    min_order_kg: 500,
    price_usd_kg: 7.50,
    season_start: 9,
    season_end: 2,
    storage_temp_c: 0.5,
    shelf_life_days: 21
  },
  {
    id: randomUUID(),
    name: 'Holantao Fresco',
    slug: 'holantao-fresco-green-vegetables',
    category: 'hortalizas',
    variety: 'Brassica oleracea',
    description: 'Holantao (Brassica) fresco cultivado en Caraz, Callejón de Huaylas. Hortaliza de hoja verde alta en nutrientes, ideal para mercados premium.',
    caliber: '200-300 g por cabeza',
    packaging: 'Bandeja film transparente o bolsa perforada',
    min_order_kg: 500,
    price_usd_kg: 3.80,
    season_start: 1,
    season_end: 12,
    storage_temp_c: 2.0,
    shelf_life_days: 14
  },
  {
    id: randomUUID(),
    name: 'Hierbas Aromáticas Frescas',
    slug: 'hierbas-aromaticas-green-vegetables',
    category: 'hortalizas',
    variety: 'Albahaca / Menta / Cilantro / Perejil',
    description: 'Mix de hierbas aromáticas frescas cultivadas en invernadero en Caraz, Callejón de Huaylas. Producto premium para supermercados y restaurantes.',
    caliber: '50 g / 100 g por manojo',
    packaging: 'Manojo con film biodegradable',
    min_order_kg: 300,
    price_usd_kg: 5.50,
    season_start: 1,
    season_end: 12,
    storage_temp_c: 4.0,
    shelf_life_days: 10
  }
];

const certsBySlug = {
  'arandano-fresco-green-vegetables': ['Global GAP', 'HACCP', 'BRCGS', 'SENASA', 'BASC', 'FSMA PSR'],
  'holantao-fresco-green-vegetables': ['Global GAP', 'HACCP', 'BRCGS', 'SENASA'],
  'hierbas-aromaticas-green-vegetables': ['Global GAP', 'HACCP', 'BRCGS', 'SENASA']
};

for (const product of products) {
  const { error: prodError } = await supabase
    .from('products')
    .insert({
      id: product.id,
      producer_id: producerId,
      name: product.name,
      slug: product.slug,
      category: product.category,
      variety: product.variety,
      description: product.description,
      caliber: product.caliber,
      packaging: product.packaging,
      min_order_kg: product.min_order_kg,
      price_usd_kg: product.price_usd_kg,
      season_start: product.season_start,
      season_end: product.season_end,
      storage_temp_c: product.storage_temp_c,
      shelf_life_days: product.shelf_life_days,
      is_featured: false
    });
  
  if (prodError) {
    console.error('Error inserting', product.name, prodError.message);
    continue;
  }
  
  await supabase.from('product_producers').insert({
    product_id: product.id,
    producer_id: producerId
  });
  
  let certCount = 0;
  for (const certName of certsBySlug[product.slug]) {
    const { data: certs } = await supabase.from('certifications').select('id').eq('name', certName);
    if (certs && certs.length > 0) {
      await supabase.from('product_certifications').insert({
        product_id: product.id,
        certification_id: certs[0].id
      });
      certCount++;
    }
  }
  
  console.log('✅', product.name, ':', certCount, 'certificaciones');
}
