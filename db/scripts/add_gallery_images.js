import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';
import fs from 'fs';
import path from 'path';
import https from 'https';
config();

const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY, { auth: { persistSession: false } });
const DRY_RUN = process.argv.includes('--dry-run');
const BUCKET = 'product-images';
const TMP = '/tmp/product-images';

const PRODUCTS = [
  {
    product_id: '5a0ff76d-ae91-4b25-9ebf-14b6877f902a',
    name: 'Aguaymanto Deshidratado',
    images: [
      { id: 5103296, alt: 'Physalis golden berries fresh close-up' },
      { id: 5945737, alt: 'Golden berries physalis fresh fruit' },
      { id: 8105063, alt: 'Physalis cape gooseberry fruit' },
      { id: 7227373, alt: 'Dried physalis fruits with calyx' },
    ],
  },
  {
    product_id: '2d0db293-3b44-4973-8499-9d12105615c2',
    name: 'Arándano Westfalia',
    images: [
      { id: 13876879, alt: 'Fresh blueberries macro shot' },
      { id: 5923037, alt: 'Close-up fresh blueberries' },
      { id: 13400930, alt: 'Blueberries with green leaves' },
      { id: 4750587, alt: 'Fresh blueberries ripe texture' },
    ],
  },
  {
    product_id: '38b9b52e-1d8d-423b-98eb-4b72485be085',
    name: 'Mango Kent Deshidratado',
    images: [
      { id: 6157056, alt: 'Fresh mango slices on board' },
      { id: 8211179, alt: 'Mango slices and juice glass' },
      { id: 13893775, alt: 'Ripe mango sliced close-up' },
      { id: 918643, alt: 'Fresh mango fruit arrangement' },
    ],
  },
  {
    product_id: '0f52fd8c-8813-4333-a749-0eff4d12dd78',
    name: 'Piña Deshidratada',
    images: [
      { id: 4499210, alt: 'Dried pineapple rings in bowl' },
      { id: 1674574, alt: 'Fresh pineapple slices' },
      { id: 5507701, alt: 'Pineapple fresh fruit slices' },
      { id: 30759940, alt: 'Pineapple tropical fruit fresh' },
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

  // Step 1: Delete existing images for these products (positions 0-3)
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
  }

  // Step 2: Download, upload, insert
  for (const prod of PRODUCTS) {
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

  // Step 3: Verify counts
  console.log('\n--- Verification ---');
  for (const prod of PRODUCTS) {
    const { data } = await sb.from('product_images').select('position').eq('product_id', prod.product_id).order('position');
    console.log(`${prod.name}: ${data?.length || 0}/4 images (positions: ${data?.map(d => d.position).join(', ')})`);
  }

  fs.rmSync(TMP, { recursive: true, force: true });
  console.log(DRY_RUN ? '\nDry run complete.' : '\nAll done.');
})();
