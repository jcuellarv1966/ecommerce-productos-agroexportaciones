import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';
import fs from 'fs';
import path from 'path';
import https from 'https';
config();

const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY, { auth: { persistSession: false } });
const DRY_RUN = process.argv.includes('--dry-run');
const BUCKET = 'product-images';
const TMP = '/tmp/fix-images';

const PRODUCTS = [
  {
    product_id: 'd0000006-0000-0000-0000-000000000006',
    name: 'Mango Kent Westfalia',
    images: [
      { id: 16282515, alt: 'Mango kent fresco entero' },
      { id: 7529893, alt: 'Mango kent cortado mitad' },
      { id: 4418675, alt: 'Mango kent rodajas doradas' },
      { id: 5629821, alt: 'Mango kent maduro natural' },
    ],
  },
  {
    product_id: 'b1981e56-4e09-4288-8228-504541cc3838',
    name: 'Chirimoya Cumbe',
    images: [
      { id: 4491687, alt: 'Chirimoya custard apple entera' },
      { id: 4491683, alt: 'Chirimoya cortada mitad' },
      { id: 4491696, alt: 'Chirimoya con pulpa blanca' },
      { id: 4491695, alt: 'Chirimoya fresca trozos' },
    ],
  },
  {
    product_id: 'd1064453-e1e9-4bae-b401-71e54b31f873',
    name: 'Palta Hass Estanislao del Chimú',
    images: [
      { id: 1435927, alt: 'Palta hass entera y cortada' },
      { id: 4397899, alt: 'Palta hass mitad con semilla' },
      { id: 1327838, alt: 'Palta hass fresca cortada' },
      { id: 209268, alt: 'Palta hass madura preparada' },
    ],
  },
  {
    product_id: 'd0000005-0000-0000-0000-000000000005',
    name: 'Palta Hass Westfalia',
    images: [
      { id: 1435927, alt: 'Palta hass entera y cortada' },
      { id: 4397899, alt: 'Palta hass mitad con semilla' },
      { id: 209268, alt: 'Palta hass madura preparada' },
      { id: 4110005, alt: 'Palta hass fresca tabla' },
    ],
  },
  {
    product_id: 'c9999999-9999-9999-9999-999999999991',
    name: 'Palta Hass Río Allmay',
    images: [
      { id: 1435927, alt: 'Palta hass entera y cortada' },
      { id: 4397899, alt: 'Palta hass mitad con semilla' },
      { id: 1327838, alt: 'Palta hass fresca cortada' },
      { id: 4110005, alt: 'Palta hass fresca tabla' },
    ],
  },
  {
    product_id: '92a83266-dc63-4638-ab65-8a1741ad78d2',
    name: 'Uva Red Globe Estanislao del Chimú',
    images: [
      { id: 1098537, alt: 'Uvas red globe racimo fresco' },
      { id: 3987269, alt: 'Uvas red globe mano sosteniendo' },
      { id: 6944878, alt: 'Uvas red globe vid con hojas' },
      { id: 18875416, alt: 'Uvas red globe mercado' },
    ],
  },
  {
    product_id: 'd0000014-0000-0000-0000-000000000014',
    name: 'Arándano de Sierra Athos',
    images: [
      { id: 13876879, alt: 'Arándano fresco macro' },
      { id: 5923037, alt: 'Arándano close-up maduro' },
      { id: 13400930, alt: 'Arándano con hojas verdes' },
      { id: 4750587, alt: 'Arándano fresco textura' },
    ],
  },
  {
    product_id: 'c9999999-9999-9999-9999-999999999998',
    name: 'Aceite de Palta Extra Virgen Río Allmay',
    images: [
      { id: 4397899, alt: 'Palta hass cortada mitad' },
      { id: 3756560, alt: 'Aceite de palta extra virgen' },
      { id: 1327838, alt: 'Palta hass fresca cortada' },
      { id: 209268, alt: 'Palta hass preparada' },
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

  for (const prod of PRODUCTS) {
    const { data: existing } = await sb.from('product_images').select('id, url').eq('product_id', prod.product_id).order('position');
    if (existing && existing.length) {
      console.log(`${DRY_RUN ? 'DRY ' : ''}Delete ${existing.length} existing images for ${prod.name}`);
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
      
      console.log(`  [${i}] Download ${img.id}...`);
      if (DRY_RUN) { console.log(`    DRY: would upload to ${BUCKET}/${storagePath}`); continue; }

      const localPath = await download(url);
      const bytes = fs.readFileSync(localPath);
      
      console.log(`  [${i}] Upload to ${storagePath}...`);
      const { error: upErr } = await sb.storage.from(BUCKET).upload(storagePath, bytes, {
        contentType: 'image/jpeg',
        upsert: true,
      });
      if (upErr) { console.error(`    Upload error: ${upErr.message}`); continue; }

      const { data: { publicUrl } } = sb.storage.from(BUCKET).getPublicUrl(storagePath);
      
      console.log(`  [${i}] Insert product_images (position=${i})...`);
      const { error: insErr } = await sb.from('product_images').insert({
        product_id: prod.product_id,
        url: publicUrl,
        alt_text: img.alt,
        position: i,
      });
      if (insErr) { console.error(`    Insert error: ${insErr.message}`); continue; }
      
      console.log(`    OK -> ${publicUrl}`);
    }
  }

  console.log('\n--- Verification ---');
  for (const prod of PRODUCTS) {
    const { data } = await sb.from('product_images').select('position,alt_text').eq('product_id', prod.product_id).order('position');
    console.log(`${prod.name}: ${data?.length || 0}/4 images`);
    data?.forEach(d => console.log(`  pos=${d.position} alt="${d.alt_text}"`));
  }

  fs.rmSync(TMP, { recursive: true, force: true });
  console.log(DRY_RUN ? '\nDry run complete.' : '\nAll done.');
})();
