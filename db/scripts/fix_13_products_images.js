import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';
import fs from 'fs';
import path from 'path';
import https from 'https';
config();

const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY, { auth: { persistSession: false } });
const DRY_RUN = process.argv.includes('--dry-run');
const BUCKET = 'product-images';
const TMP = '/tmp/fix-13-images';

const PRODUCTS = [
  {
    product_id: 'c9999999-9999-9999-9999-999999999998',
    name: 'Aceite de Palta Extra Virgen Río Allmay',
    images: [
      { id: 4397899, alt: 'Botellas de aceite verde' },
      { id: 3756560, alt: 'Aceite de palta extra virgen' },
      { id: 1435927, alt: 'Aceite natural en botella' },
      { id: 1327838, alt: 'Aceite verde artesanal' },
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
    product_id: 'd3000002-0000-0000-0000-000000000002',
    name: 'Frejol Fresco',
    images: [
      { id: 4983086, alt: 'Frejol fresco verde' },
      { id: 5352037, alt: 'Frejol verde en rama' },
      { id: 33256553, alt: 'Frejol fresco close-up' },
      { id: 30893268, alt: 'Frejol verde natural' },
    ],
  },
  {
    product_id: 'd1000001-0000-0000-0000-000000000001',
    name: 'Mango Kent Congelado IQF Chavín',
    images: [
      { id: 13893775, alt: 'Mango kent congelado trozos' },
      { id: 918643, alt: 'Mango kent cortado cubos' },
      { id: 11876965, alt: 'Mango kent fresco trozos' },
      { id: 2667738, alt: 'Mango kent maduro rodajas' },
    ],
  },
  {
    product_id: '38b9b52e-1d8d-423b-98eb-4b72485be085',
    name: 'Mango Kent Deshidratado',
    images: [
      { id: 13893775, alt: 'Mango deshidratado trozos' },
      { id: 918643, alt: 'Mango deshidratado laminas' },
      { id: 11876965, alt: 'Mango seco natural' },
      { id: 2667738, alt: 'Mango deshidratado textura' },
    ],
  },
  {
    product_id: 'd0000012-0000-0000-0000-000000000012',
    name: 'Mango Kent Tratamiento HT',
    images: [
      { id: 2667738, alt: 'Mango kent maduro entero' },
      { id: 3821177, alt: 'Mango kent tratamiento' },
      { id: 3688761, alt: 'Mango kent fresco mitad' },
      { id: 11876965, alt: 'Mango kent natural' },
    ],
  },
  {
    product_id: 'd3000005-0000-0000-0000-000000000005',
    name: 'Maracuyá IQF Chavín',
    images: [
      { id: 1325627, alt: 'Maracuya entera fresca' },
      { id: 4992487, alt: 'Maracuya cortada mitad' },
      { id: 4992608, alt: 'Maracuya con pulpa' },
      { id: 3821177, alt: 'Maracuya fresca trozos' },
    ],
  },
  {
    product_id: 'd0000013-0000-0000-0000-000000000013',
    name: 'Palta Hass APROPACH',
    images: [
      { id: 4397899, alt: 'Palta hass entera verde' },
      { id: 2629523, alt: 'Palta hass cortada mitad' },
      { id: 4239314, alt: 'Palta hass fresca tabla' },
      { id: 11248762, alt: 'Palta hass preparada' },
    ],
  },
  {
    product_id: 'd1000003-0000-0000-0000-000000000003',
    name: 'Palta Hass Congelada IQF Chavín',
    images: [
      { id: 2629523, alt: 'Palta hass congelada cubos' },
      { id: 3076899, alt: 'Palta hass IQF trozos' },
      { id: 5330898, alt: 'Palta hass congelada natural' },
      { id: 4239314, alt: 'Palta hass fresca preparada' },
    ],
  },
  {
    product_id: 'd1064453-e1e9-4bae-b401-71e54b31f873',
    name: 'Palta Hass Estanislao del Chimú',
    images: [
      { id: 4239314, alt: 'Palta hass entera fresca' },
      { id: 33256553, alt: 'Palta hass cortada mitad' },
      { id: 4397899, alt: 'Palta hass con semilla' },
      { id: 2629523, alt: 'Palta hass madura natural' },
    ],
  },
  {
    product_id: 'd1000007-0000-0000-0000-000000000007',
    name: 'Palta Hass Fundo Los Paltos',
    images: [
      { id: 11248762, alt: 'Palta hass fresca entera' },
      { id: 2629523, alt: 'Palta hass cortada' },
      { id: 4239314, alt: 'Palta hass natural' },
      { id: 4397899, alt: 'Palta hass mitad' },
    ],
  },
  {
    product_id: 'c9999999-9999-9999-9999-999999999991',
    name: 'Palta Hass Río Allmay',
    images: [
      { id: 33256553, alt: 'Palta hass fresca close-up' },
      { id: 3076899, alt: 'Palta hass entera natural' },
      { id: 4239314, alt: 'Palta hass cortada preparada' },
      { id: 4397899, alt: 'Palta hass verde' },
    ],
  },
  {
    product_id: 'd0000005-0000-0000-0000-000000000005',
    name: 'Palta Hass Westfalia',
    images: [
      { id: 2629523, alt: 'Palta hass entera premium' },
      { id: 4239314, alt: 'Palta hass cortada fresca' },
      { id: 3076899, alt: 'Palta hass madura' },
      { id: 4397899, alt: 'Palta hass natural' },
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

      try {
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
        totalReplaced++;
      } catch (e) {
        console.error(`    Error: ${e.message}`);
      }
    }
  }

  console.log('\n--- Verification ---');
  for (const prod of PRODUCTS) {
    const { data } = await sb.from('product_images').select('position,alt_text,url').eq('product_id', prod.product_id).order('position');
    const allValid = data?.every(d => d.url && d.url.includes('pexels'));
    console.log(`${prod.name}: ${data?.length || 0}/4 images ${allValid ? 'OK' : 'WARNING'}`);
    data?.forEach(d => console.log(`  pos=${d.position} "${d.alt_text}"`));
  }

  fs.rmSync(TMP, { recursive: true, force: true });
  console.log(`\n${DRY_RUN ? 'Dry run complete.' : `Done. Total replaced: ${totalReplaced}`}`);
})();
