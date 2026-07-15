// ============================================================
// REEMPLAZAR IMÁGENES — 4 PRODUCTOS ESPECÍFICOS
// ------------------------------------------------------------
// Aceite de Palta Extra Virgen Río Allmay
// Chirimoya Cumbe
// Maracuyá IQF Chavín
// Palta Hass Westfalia
//
// Fotos seleccionadas de Pexels (verificadas HTTP 200):
//
// Uso:
//   node db/scripts/fix_4_products_images.js --dry-run
//   node db/scripts/fix_4_products_images.js
// ============================================================
import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';
import fs from 'fs';
import path from 'path';
import https from 'https';
config();

const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY, { auth: { persistSession: false } });

const DRY_RUN = process.argv.includes('--dry-run');

const PRODUCTS = [
  {
    id: 'c9999999-9999-9999-9999-999999999998',
    name: 'Aceite de Palta Extra Virgen Río Allmay',
    images: [
      { pexelsId: 11341893, alt: 'Botella de aceite de palta junto a palta cortada sobre bambú' },
      { pexelsId: 8490090, alt: 'Botella de aceite aromático sobre madera con elementos naturales' },
      { pexelsId: 10112469, alt: 'Palta hass fresca madura close-up textura natural' },
      { pexelsId: 7156088, alt: 'Palta hass cortada por la mitad mostrando pulpa cremosa' },
    ],
  },
  {
    id: 'b1981e56-4e09-4288-8228-504541cc3838',
    name: 'Chirimoya Cumbe',
    images: [
      { pexelsId: 4491683, alt: 'Chirimoya tropical sobre fondo blanco' },
      { pexelsId: 4491695, alt: 'Chirimoya close-up con textura escamosa' },
      { pexelsId: 4491696, alt: 'Chirimoya entera con hojas verdes' },
      { pexelsId: 4352098, alt: 'Chirimoyas maduras empiladas sobre fondo blanco' },
    ],
  },
  {
    id: 'd3000005-0000-0000-0000-000000000005',
    name: 'Maracuyá IQF Chavín',
    images: [
      { pexelsId: 5945945, alt: 'Maracuyá cortada por la mitad con pulpa amarilla y semillas' },
      { pexelsId: 28882154, alt: 'Maracuyá recién cortada close-up con semillas jugosas' },
      { pexelsId: 4992608, alt: 'Maracuyá fresca amarilla y verde sobre fondo natural' },
      { pexelsId: 3821177, alt: 'Maracuyá entera y cortada con hojas verdes' },
    ],
  },
  {
    id: 'd0000005-0000-0000-0000-000000000005',
    name: 'Palta Hass Westfalia',
    images: [
      { pexelsId: 29183610, alt: 'Palta hass cortada por la mitad mostrando pulpa verde vibrante' },
      { pexelsId: 29183609, alt: 'Mano sosteniendo mitades de palta hass maduras' },
      { pexelsId: 7703319, alt: 'Palta hass madura sobre fondo de piedra texturizada' },
      { pexelsId: 4352098, alt: 'Pile de paltas hass maduras frescas sobre fondo blanco' },
    ],
  },
];

function download(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      if (res.statusCode === 301 || res.statusCode === 302) {
        return download(res.headers.location).then(resolve).catch(reject);
      }
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => resolve(Buffer.concat(chunks)));
      res.on('error', reject);
    }).on('error', reject);
  });
}

async function deleteExistingImages(productId) {
  const { data: existing } = await sb.from('product_images').select('id, url').eq('product_id', productId);
  if (!existing || existing.length === 0) return 0;
  for (const img of existing) {
    const urlParts = img.url.split('/product-images/');
    if (urlParts.length === 2) {
      const filePath = urlParts[1];
      await sb.storage.from('product-images').remove([filePath]);
    }
    await sb.from('product_images').delete().eq('id', img.id);
  }
  return existing.length;
}

(async () => {
  console.log('\n╔══════════════════════════════════════════════════════════╗');
  console.log('║  REEMPLAZAR IMÁGENES — 4 PRODUCTOS                     ║');
  console.log('╚══════════════════════════════════════════════════════════╝\n');
  if (DRY_RUN) console.log('⚠️  MODO DRY-RUN: no se subirá ni borrará nada.\n');

  let totalReplaced = 0;

  for (const product of PRODUCTS) {
    console.log(`\n--- ${product.name} ---`);

    // Eliminar imágenes existentes
    if (!DRY_RUN) {
      const deleted = await deleteExistingImages(product.id);
      if (deleted > 0) console.log(`  Eliminadas ${deleted} imágenes anteriores.`);
    } else {
      console.log('  DRY: eliminaría imágenes existentes');
    }

    // Subir nuevas imágenes
    for (let i = 0; i < product.images.length; i++) {
      const img = product.images[i];
      const url = `https://images.pexels.com/photos/${img.pexelsId}/pexels-photo-${img.pexelsId}.jpeg`;
      const storagePath = `${product.id}/${i}_${img.pexelsId}.jpeg`;

      console.log(`  [${i}] Descargando ${img.pexelsId}...`);

      if (DRY_RUN) {
        console.log(`    DRY: subiría a product-images/${storagePath}`);
        totalReplaced++;
        continue;
      }

      try {
        const buf = await download(url);
        console.log(`  [${i}] Subiendo a ${storagePath}... (${(buf.length / 1024).toFixed(0)} KB)`);

        const { error: upErr } = await sb.storage
          .from('product-images')
          .upload(storagePath, buf, { contentType: 'image/jpeg', upsert: true });
        if (upErr) { console.error(`    ❌ upload:`, upErr.message); continue; }

        const publicUrl = `${process.env.SUPABASE_URL}/storage/v1/object/public/product-images/${storagePath}`;

        const { error: insErr } = await sb.from('product_images').insert({
          product_id: product.id,
          url: publicUrl,
          alt_text: img.alt,
          position: i,
        });
        if (insErr) { console.error(`    ❌ insert:`, insErr.message); continue; }

        console.log(`    OK -> ${publicUrl}`);
        totalReplaced++;
      } catch (e) {
        console.error(`    ❌ Error:`, e.message);
      }
    }
  }

  // Verificación final
  console.log('\n--- Verificación ---');
  for (const product of PRODUCTS) {
    const { data: imgs } = await sb.from('product_images')
      .select('position, alt_text')
      .eq('product_id', product.id)
      .order('position');
    const count = (imgs || []).length;
    const status = count >= 4 ? '✓' : '⚠️';
    console.log(`${status} ${product.name}: ${count}/4 imágenes`);
    for (const img of (imgs || [])) {
      console.log(`  pos=${img.position} "${img.alt_text}"`);
    }
  }

  console.log(`\n${DRY_RUN ? '⚠️  DRY-RUN' : '✅'} Total imágenes: ${totalReplaced}`);
})().catch((e) => { console.error('\n❌', e.message); process.exit(1); });
