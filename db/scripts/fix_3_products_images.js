import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';
import fs from 'fs';
import path from 'path';
import https from 'https';
config();

const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY, { auth: { persistSession: false } });
const DRY_RUN = process.argv.includes('--dry-run');
const BUCKET = 'product-images';
const TMP = '/tmp/fix-3-products';

const PRODUCTS = [
  {
    product_id: 'c9999999-9999-9999-9999-999999999998',
    name: 'Aceite de Palta Extra Virgen Río Allmay',
    images: [
      { id: 11341893, alt: 'Botella de aceite de palta extra virgen junto a palta cortada sobre bambú' },
      { id: 8490090, alt: 'Botella de aceite de palta sobre madera con elementos naturales y luz solar' },
      { id: 4871159, alt: 'Aceite de palta extra virgen en botella de vidrio verde' },
      { id: 4033163, alt: 'Palta fresca y botella de aceite de palta prensado en frío' },
    ],
  },
  {
    product_id: 'b1981e56-4e09-4288-8228-504541cc3838',
    name: 'Chirimoya Cumbe',
    images: [
      { id: 15589107, alt: 'Chirimoya verde vibrante en árbol con luz natural' },
      { id: 4491683, alt: 'Chirimoyas frescas con textura escamosa característica' },
      { id: 4491687, alt: 'Chirimoya entera con hojas verdes frescas' },
      { id: 4491695, alt: 'Chirimoya cortada mostrando pulpa blanca cremosa' },
    ],
  },
  {
    product_id: 'd3000005-0000-0000-0000-000000000005',
    name: 'Maracuyá IQF Chavín',
    images: [
      { id: 1325627, alt: 'Maracuyá fresca con cáscara morada y textura natural' },
      { id: 4992487, alt: 'Maracuyá cortada por la mitad mostrando semillas jugosas' },
      { id: 4992608, alt: 'Fruta maracuyá tropical sobre fondo natural' },
      { id: 3821177, alt: 'Maracuyá entera y cortada en tabla de madera' },
    ],
  },
];

function download(url) {
  return new Promise((resolve, reject) => {
    const file = path.join(TMP, path.basename(url));
    const stream = fs.createWriteStream(file);
    https.get(url, (res) => {
      if (res.statusCode !== 200) return reject(new Error(`HTTP ${res.statusCode} for ${url}`));
      res.pipe(stream);
      stream.on('finish', () => { stream.close(); resolve(file); });
    }).on('error', reject);
  });
}

(async () => {
  fs.mkdirSync(TMP, { recursive: true });
  let totalReplaced = 0;

  for (const prod of PRODUCTS) {
    const { data: existing } = await sb.from('product_images').select('id, url').eq('product_id', prod.product_id).order('position');
    if (existing && existing.length) {
      console.log(`${DRY_RUN ? 'DRY ' : ''}Eliminar ${existing.length} imágenes existentes para ${prod.name}`);
      if (!DRY_RUN) {
        for (const img of existing) {
          await sb.from('product_images').delete().eq('id', img.id);
        }
      }
    }

    console.log(`\n--- ${prod.name} ---`);
    for (let i = 0; i < prod.images.length; i++) {
      const img = prod.images[i];
      const url = `https://images.pexels.com/photos/${img.id}/pexels-photo-${img.id}.jpeg`;
      const storagePath = `${prod.product_id}/${i}_${img.id}.jpeg`;
      
      console.log(`  [${i}] Descargando ${img.id}...`);
      if (DRY_RUN) { console.log(`    DRY: subiría a ${BUCKET}/${storagePath}`); continue; }

      try {
        const localPath = await download(url);
        const bytes = fs.readFileSync(localPath);
        
        console.log(`  [${i}] Subiendo a ${storagePath}...`);
        const { error: upErr } = await sb.storage.from(BUCKET).upload(storagePath, bytes, {
          contentType: 'image/jpeg',
          upsert: true,
        });
        if (upErr) { console.error(`    Error upload: ${upErr.message}`); continue; }

        const { data: { publicUrl } } = sb.storage.from(BUCKET).getPublicUrl(storagePath);
        
        console.log(`  [${i}] Insertando product_images (posición=${i})...`);
        const { error: insErr } = await sb.from('product_images').insert({
          product_id: prod.product_id,
          url: publicUrl,
          alt_text: img.alt,
          position: i,
        });
        if (insErr) { console.error(`    Error insert: ${insErr.message}`); continue; }
        
        console.log(`    OK -> ${publicUrl}`);
        totalReplaced++;
      } catch (e) {
        console.error(`    Error: ${e.message}`);
      }
    }
  }

  console.log('\n--- Verificación final ---');
  for (const prod of PRODUCTS) {
    const { data } = await sb.from('product_images').select('position,alt_text,url').eq('product_id', prod.product_id).order('position');
    const allValid = data?.every(d => d.url && d.url.includes('pexels'));
    console.log(`${prod.name}: ${data?.length || 0}/4 imágenes ${allValid ? 'OK' : 'WARNING'}`);
    data?.forEach(d => console.log(`  pos=${d.position} "${d.alt_text}"`));
  }

  fs.rmSync(TMP, { recursive: true, force: true });
  console.log(`\n${DRY_RUN ? 'Simulación completada.' : `Listo. Total reemplazadas: ${totalReplaced}`}`);
})();