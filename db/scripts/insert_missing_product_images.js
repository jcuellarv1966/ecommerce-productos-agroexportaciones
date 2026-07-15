import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';
config();

const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY, { auth: { persistSession: false } });

const DRY_RUN = process.argv.includes('--dry-run');

const IMAGES = [
  {
    product_id: '38b9b52e-1d8d-423b-98eb-4b72485be085',
    name: 'Mango Kent Deshidratado',
    url: 'https://images.pexels.com/photos/6157056/pexels-photo-6157056.jpeg',
  },
  {
    product_id: '5a0ff76d-ae91-4b25-9ebf-14b6877f902a',
    name: 'Aguaymanto Deshidratado',
    url: 'https://images.pexels.com/photos/5103296/pexels-photo-5103296.jpeg',
  },
  {
    product_id: '0f52fd8c-8813-4333-a749-0eff4d12dd78',
    name: 'Piña Deshidratada',
    url: 'https://images.pexels.com/photos/4499210/pexels-photo-4499210.jpeg',
  },
  {
    product_id: '2d0db293-3b44-4973-8499-9d12105615c2',
    name: 'Arándano Westfalia',
    url: 'https://images.pexels.com/photos/1207288/pexels-photo-1207288.jpeg',
  },
];

(async () => {
  for (const img of IMAGES) {
    const { data: existing, error: selErr } = await sb
      .from('product_images')
      .select('id, position')
      .eq('product_id', img.product_id);
    if (selErr) throw new Error(`${img.name}: ${selErr.message}`);
    if (existing && existing.length) {
      console.log(`SKIP  ${img.name} — already has ${existing.length} image(s)`);
      continue;
    }
    console.log(`${DRY_RUN ? 'DRY   ' : 'INSERT'} ${img.name} -> ${img.url}`);
    if (DRY_RUN) continue;
    const { error: insErr } = await sb.from('product_images').insert({
      product_id: img.product_id,
      url: img.url,
      alt_text: img.name,
      position: 0,
    });
    if (insErr) throw new Error(`${img.name}: ${insErr.message}`);
  }
  console.log(DRY_RUN ? '\nDry run complete.' : '\nInserts complete.');
})();
