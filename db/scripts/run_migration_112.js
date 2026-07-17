#!/usr/bin/env node
/**
 * Script para ejecutar la migración 112 (Productos y Certificaciones)
 * Usa la API REST de Supabase para ejecutar INSERT statements
 *
 * Uso: node db/scripts/run_migration_112.js
 */

import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';

config();

const SUPABASE_URL = process.env.SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY;

if (!SUPABASE_URL || !SERVICE_KEY) {
  console.error('Faltan SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en .env');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_KEY);

const newProducts = [
  // EDIFLOR - Aceites de palta
  {
    id: 'e1000001-0000-0000-0000-000000000001',
    producer: 'Asociación de Agricultores Innovadores de Áncash (EDIFLOR)',
    name: 'Aceite de Palta Extra Virgen NutriAvo',
    slug: 'aceite-palta-nutriavo',
    category: 'procesados',
    variety: 'Extra Virgen Premium',
    description: 'Aceite de palta 100% puro, prensado en frío, alto contenido de omega-3, vitamina E y luteína. Punto de humeo superior a 200°C. Producto premium de EDIFLOR.',
    caliber: '500 ml / 250 ml',
    packaging: 'Botella vidrio con caja premium',
    min_order_kg: 100,
    price_usd_kg: 12.00,
    season_start: 3,
    season_end: 12,
    storage_temp_c: 18.0,
    shelf_life_days: 540,
    certs: ['Global GAP', 'SENASA', 'HACCP', 'BRCGS', 'Orgánico (USDA)', 'Orgánico (EU)']
  },
  {
    id: 'e1000001-0000-0000-0000-000000000002',
    producer: 'Asociación de Agricultores Innovadores de Áncash (EDIFLOR)',
    name: 'Aceite de Palta Aromatizado NutriAvo',
    slug: 'aceite-palta-aromatizado-nutriavo',
    category: 'procesados',
    variety: 'Aromatizado (Romero / Hierbas Finas / Especias)',
    description: 'Línea de aceites de palta aromatizados de la marca NutriAvo®. Prensado en frío, 100% natural. Ideal para ensaladas, carnes y pastas.',
    caliber: '500 ml',
    packaging: 'Botella vidrio con caja premium',
    min_order_kg: 100,
    price_usd_kg: 14.00,
    season_start: 3,
    season_end: 12,
    storage_temp_c: 18.0,
    shelf_life_days: 540,
    certs: ['Global GAP', 'SENASA', 'HACCP', 'BRCGS']
  },
  // Agronesis - Productos
  {
    id: 'a3000001-0000-0000-0000-000000000001',
    producer: 'Agronesis del Perú S.A.C.',
    name: 'Frambuesa Fresca',
    slug: 'frambuesa-fresca-agronesis',
    category: 'frutas',
    variety: 'Heritage / Heritage Gold',
    description: 'Frambuesa fresca variedad Heritage cultivada en Caraz, Callejón de Huaylas, a 2,291 msnm. Grados Brix 10-12, color rojo brillante. Certificada BRC, SMETA y COC.',
    caliber: '12-16 mm',
    packaging: 'Clamshell 125g x 12 en caja 1.5 kg',
    min_order_kg: 200,
    price_usd_kg: 8.50,
    season_start: 11,
    season_end: 3,
    storage_temp_c: 0.5,
    shelf_life_days: 14,
    certs: ['SENASA', 'Global GAP', 'HACCP', 'BRCGS', 'SMETA']
  },
  {
    id: 'a3000001-0000-0000-0000-000000000002',
    producer: 'Agronesis del Perú S.A.C.',
    name: 'Pulpa de Frutas Alyssol',
    slug: 'pulpa-frutas-alysol',
    category: 'procesados',
    variety: 'Pulpa Congelada (Arándano / Frambuesa / Aguaymanto)',
    description: 'Pulpa de frutas congelada 100% natural, sin azúcar ni conservantes. Marca Alyssol de Agronesis del Perú. Ideal para industria de jugos, yogures, postres y helados.',
    caliber: '1 kg / 5 kg',
    packaging: 'Bolsa al vacío en caja cartón',
    min_order_kg: 500,
    price_usd_kg: 4.50,
    season_start: 4,
    season_end: 11,
    storage_temp_c: -18.0,
    shelf_life_days: 730,
    certs: ['SENASA', 'BRCGS', 'HACCP', 'Global GAP']
  },
  {
    id: 'a3000001-0000-0000-0000-000000000003',
    producer: 'Agronesis del Perú S.A.C.',
    name: 'Mermelada de Frutos del Bosque Alyssol',
    slug: 'mermelada-frutos-bosque-alysol',
    category: 'procesados',
    variety: 'Mermelada Artesanal (Frambuesa / Aguaymanto / Zarzamora)',
    description: 'Mermelada artesanal de frutos del bosque de la marca Alyssol. Elaborada con fruta fresca del Callejón de Huaylas, baja en azúcar. Sin colorantes ni conservantes artificiales.',
    caliber: '250 g / 500 g',
    packaging: 'Frasco de vidrio con etiqueta artesanal',
    min_order_kg: 200,
    price_usd_kg: 6.00,
    season_start: 4,
    season_end: 11,
    storage_temp_c: 22.0,
    shelf_life_days: 365,
    certs: ['SENASA', 'BRCGS', 'HACCP']
  },
  {
    id: 'a3000001-0000-0000-0000-000000000004',
    producer: 'Agronesis del Perú S.A.C.',
    name: 'Néctar de Frutos del Bosque Alyssol',
    slug: 'nectar-frutos-bosque-alysol',
    category: 'procesados',
    variety: 'Néctar (Frambuesa / Aguaymanto / Zarzamora)',
    description: 'Néctar de frutos del bosque 100% natural, sin conservantes artificiales. Marca Alyssol de Agronesis del Perú. Ideal para bebidas frías y calientes.',
    caliber: '500 ml / 1 L',
    packaging: 'Botella plástico o vidrio',
    min_order_kg: 200,
    price_usd_kg: 3.50,
    season_start: 4,
    season_end: 11,
    storage_temp_c: 22.0,
    shelf_life_days: 180,
    certs: ['SENASA', 'BRCGS', 'HACCP']
  },
  // Green Vegetables - Productos
  {
    id: 'g2000001-0000-0000-0000-000000000001',
    producer: 'Green Vegetables & Flowers S.A.C.',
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
    shelf_life_days: 21,
    certs: ['Global GAP', 'HACCP', 'BRCGS', 'SENASA', 'BASC', 'FSMA PSR']
  },
  {
    id: 'g2000001-0000-0000-0000-000000000002',
    producer: 'Green Vegetables & Flowers S.A.C.',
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
    shelf_life_days: 14,
    certs: ['Global GAP', 'HACCP', 'BRCGS', 'SENASA']
  },
  {
    id: 'g2000001-0000-0000-0000-000000000003',
    producer: 'Green Vegetables & Flowers S.A.C.',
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
    shelf_life_days: 10,
    certs: ['Global GAP', 'HACCP', 'BRCGS', 'SENASA']
  },
  // Athos - Productos adicionales
  {
    id: 'a0000008-0000-0000-0000-000000000001',
    producer: 'Exportadora Frutícola del Sur S.A. (Athos)',
    name: 'Granada Wonderful Athos',
    slug: 'granada-wonderful-athos',
    category: 'frutas',
    variety: 'Wonderful',
    description: 'Granada variedad Wonderful cultivada en Callejón de Huaylas por Grupo Athos. Fruta de cáscara roja intensa, granos carnosos y dulces, alto contenido de antioxidantes.',
    caliber: '250-400 g por fruta',
    packaging: 'Cajas cartón 4.5 kg neto',
    min_order_kg: 1000,
    price_usd_kg: 3.20,
    season_start: 2,
    season_end: 5,
    storage_temp_c: 5.0,
    shelf_life_days: 60,
    certs: ['BRCGS', 'Global GAP', 'HACCP', 'SENASA', 'SMETA', 'FSMA PSR']
  },
  {
    id: 'a0000008-0000-0000-0000-000000000002',
    producer: 'Exportadora Frutícola del Sur S.A. (Athos)',
    name: 'Espárrago Verde Athos',
    slug: 'esparrago-verde-athos',
    category: 'hortalizas',
    variety: 'UC-157 / Green Giant',
    description: 'Espárrago verde fresco de exportación cultivado en Huarmey, Ancash, por Grupo Athos. 35+ años de experiencia en exportación de espárragos.',
    caliber: '16-20 mm / 17-20 cm',
    packaging: 'Manojo 500 g con goma elástica',
    min_order_kg: 500,
    price_usd_kg: 4.80,
    season_start: 6,
    season_end: 11,
    storage_temp_c: 2.0,
    shelf_life_days: 21,
    certs: ['BRCGS', 'Global GAP', 'HACCP', 'SENASA', 'SMETA', 'FSMA PSR']
  },
  // Estanislao del Chimú - Palta Zutano
  {
    id: 'd1000001-0000-0000-0000-000000000001',
    producer: 'Sociedad Agraria Estanislao del Chimú S.A.C.',
    name: 'Palta Zutano Estanislao del Chimú',
    slug: 'palta-zutano-estanislao',
    category: 'frutas',
    variety: 'Zutano',
    description: 'Palta Zutano de exportación cultivada en Fundo Huacablanca, Cascajal, Santa. Cáscara verde lisa, pulpa cremosa de sabor suave. Exportación a Europa y USA.',
    caliber: '170-250 g por fruta',
    packaging: 'Cajas cartón 4.5 kg neto (4x4)',
    min_order_kg: 1000,
    price_usd_kg: 2.50,
    season_start: 4,
    season_end: 9,
    storage_temp_c: 5.0,
    shelf_life_days: 21,
    certs: ['Global GAP', 'GRASP', 'HACCP', 'BRCGS', 'SENASA', 'SMETA']
  },
];

async function main() {
  console.log('🔧 Ejecutando migración 112 (Productos y Certificaciones)...');
  console.log(`   Total productos nuevos: ${newProducts.length}`);
  
  let successCount = 0;
  let errorCount = 0;
  
  for (const product of newProducts) {
    try {
      // 1. Get producer ID
      const { data: producers } = await supabase
        .from('producers')
        .select('id')
        .eq('farm_name', product.producer);
      
      if (!producers || producers.length === 0) {
        console.error(`❌ Productor no encontrado: ${product.producer}`);
        errorCount++;
        continue;
      }
      
      const producerId = producers[0].id;
      
      // 2. Insert product
      const { error: prodError } = await supabase
        .from('products')
        .upsert({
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
          is_featured: false,
          updated_at: new Date().toISOString()
        }, { onConflict: 'id' });
      
      if (prodError) {
        console.error(`❌ Error insertando ${product.name}:`, prodError.message);
        errorCount++;
        continue;
      }
      
      // 3. Link product to producer
      const { error: linkError } = await supabase
        .from('product_producers')
        .upsert({
          product_id: product.id,
          producer_id: producerId
        }, { onConflict: 'product_id,producer_id' });
      
      if (linkError) {
        console.error(`❌ Error vinculando ${product.name}:`, linkError.message);
      }
      
      // 4. Add certifications
      let certCount = 0;
      for (const certName of product.certs) {
        const { data: certs } = await supabase
          .from('certifications')
          .select('id')
          .eq('name', certName);
        
        if (certs && certs.length > 0) {
          const { error: certError } = await supabase
            .from('product_certifications')
            .upsert({
              product_id: product.id,
              certification_id: certs[0].id
            }, { onConflict: 'product_id,certification_id' });
          
          if (!certError) certCount++;
        }
      }
      
      console.log(`✅ ${product.name}: ${certCount} certificaciones asignadas`);
      successCount++;
      
    } catch (err) {
      console.error(`❌ Excepción procesando ${product.name}:`, err.message);
      errorCount++;
    }
  }
  
  console.log('\n=== RESUMEN MIGRACIÓN 112 ===');
  console.log(`✅ Productos insertados: ${successCount}`);
  console.log(`❌ Productos con error: ${errorCount}`);
  console.log(`Total procesados: ${newProducts.length}`);
}

main().catch(console.error);
