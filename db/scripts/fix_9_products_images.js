import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';
import fs from 'fs';
import path from 'path';
import https from 'https';
config();

const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY, { auth: { persistSession: false } });
const DRY_RUN = process.argv.includes('--dry-run');
const BUCKET = 'product-images';
const TMP = '/tmp/fix-9-products';

const PRODUCTS = [
  {
    product_id: 'c9999999-9999-9999-9999-999999999998',
    name: 'Aceite de Palta Extra Virgen Río Allmay',
    images: [
      { id: 11341893, alt: 'Botella de vidrio de aceite de palta junto a palta cortada sobre bambú' },
      { id: 8490090, alt: 'Botella de aceite natural sobre madera con elementos botánicos' },
      { id: 4397899, alt: 'Palta cortada con aceite de palta extra virgen' },
      { id: 1213710, alt: 'Ensalada fresca con aceite de palta' },
    ],
  },
  {
    product_id: 'b1981e56-4e09-4288-8228-504541cc3838',
    name: 'Chirimoya Cumbe',
    images: [
      { id: 4491687, alt: 'Chirimoya entera fresca' },
      { id: 4491683, alt: 'Chirimoya cortada mitad' },
      { id: 4491696, alt: 'Chirimoya con pulpa blanca' },
      { id: 4491695, alt: 'Chirimoya fresca trozos' },
    ],
  },
  {
    product_id: 'd3000005-0000-0000-0000-000000000005',
    name: 'Maracuyá IQF Chavín',
    images: [
      { id: 1325627, alt: 'Maracuyá entera fresca' },
      { id: 4992487, alt: 'Maracuyá cortada mitad' },
      { id: 4992608, alt: 'Maracuyá con pulpa' },
      { id: 3821177, alt: 'Maracuyá fresca tropical' },
    ],
  },
  {
    product_id: 'd0000013-0000-0000-0000-000000000013',
    name: 'Palta Hass APROPACH',
    images: [
      { id: 10112469, alt: 'Palta hass fresca entera' },
      { id: 7156088, alt: 'Palta hass cortada mitad con semilla' },
      { id: 3540652, alt: 'Palta hass madura sobre tabla' },
      { id: 4352098, alt: 'Palta hass fresca natural' },
    ],
  },
  {
    product_id: 'd1000003-0000-0000-0000-000000000003',
    name: 'Palta Hass Congelada IQF Chavín',
    images: [
      { id: 33089684, alt: 'Palta hass close-up fresca' },
      { id: 33089686, alt: 'Palta hass cortada fresca' },
      { id: 33089685, alt: 'Palta hass entera natural' },
      { id: 29183608, alt: 'Palta hass fresca preparada' },
    ],
  },
  {
    product_id: 'd1064453-e1e9-4bae-b401-71e54b31f873',
    name: 'Palta Hass Estanislao del Chimú',
    images: [
      { id: 29183609, alt: 'Palta hass fresca premium' },
      { id: 29183610, alt: 'Palta hass cortada con pulpa verde' },
      { id: 31747250, alt: 'Palta hass madura sobre madera' },
      { id: 25244620, alt: 'Palta hass fresca calidad superior' },
    ],
  },
  {
    product_id: 'd1000007-0000-0000-0000-000000000007',
    name: 'Palta Hass Fundo Los Paltos',
    images: [
      { id: 31833143, alt: 'Palta hass agricultura premium' },
      { id: 31853381, alt: 'Palta hass fresca cosecha' },
      { id: 33702904, alt: 'Palta hass natural orgánica' },
      { id: 35558434, alt: 'Palta hass fresca directo del fundo' },
    ],
  },
  {
    product_id: 'c9999999-9999-9999-9999-999999999991',
    name: 'Palta Hass Río Allmay',
    images: [
      { id: 15856212, alt: 'Palta hass fresca río Allmay' },
      { id: 22815314, alt: 'Palta hass calidad premium' },
      { id: 10112469, alt: 'Palta hass entera natural' },
      { id: 7156088, alt: 'Palta hass cortada fresca' },
    ],
  },
  {
    product_id: 'd0000005-0000-0000-0000-000000000005',
    name: 'Palta Hass Westfalia',
    images: [
      { id: 4239314, alt: 'Palta hass Westfalia premium' },
      { id: 2629523, alt: 'Palta hass entera calidad exportación' },
      { id: 3076899, alt: 'Palta hass fresca madura' },
      { id: 5330898, alt: 'Palta hass natural premium' },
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

  console.log('\n--- Verificación ---');
  for (const prod of PRODUCTS) {
    const { data } = await sb.from('product_images').select('position,alt_text,url').eq('product_id', prod.product_id).order('position');
    const allValid = data?.every(d => d.url && d.url.includes('pexels'));
    console.log(`${prod.name}: ${data?.length || 0}/4 imágenes ${allValid ? 'OK' : 'WARNING'}`);
    data?.forEach(d => console.log(`  pos=${d.position} "${d.alt_text}"`));
  }

  fs.rmSync(TMP, { recursive: true, force: true });
  console.log(`\n${DRY_RUN ? 'Simulación completada.' : `Listo. Total reemplazadas: ${totalReplaced}`}`);
})();
