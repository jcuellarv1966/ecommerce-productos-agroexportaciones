#!/usr/bin/env node
/**
 * Migración 116: Descargar imágenes de Pexels y subirlas a Supabase Storage
 * (bucket: product-images). Esto elimina la dependencia de hotlinking externo
 * y garantiza que las imágenes se muestren correctamente en admin y client.
 *
 * Uso: node db/scripts/run_migration_116_upload_to_storage.js
 */

import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';
import fs from 'fs';
import path from 'path';
import os from 'os';

config();

const SUPABASE_URL = process.env.SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY;

if (!SUPABASE_URL || !SERVICE_KEY) {
  console.error('Faltan SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en .env');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_KEY);
const BUCKET = 'product-images';
const TMP_DIR = path.join(os.tmpdir(), 'product-images-tmp');

if (!fs.existsSync(TMP_DIR)) fs.mkdirSync(TMP_DIR, { recursive: true });

async function downloadImage(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  const buf = Buffer.from(await res.arrayBuffer());
  const ext = url.includes('.png') ? 'png' : 'jpeg';
  const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
  const filePath = path.join(TMP_DIR, fileName);
  fs.writeFileSync(filePath, buf);
  return filePath;
}

async function uploadToStorage(productId, filePath, position, pexelsId) {
  const fileExt = path.extname(filePath);
  const storagePath = `${productId}/${position}_${pexelsId}${fileExt}`;
  const fileData = fs.readFileSync(filePath);
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(storagePath, fileData, {
      contentType: fileExt === '.png' ? 'image/png' : 'image/jpeg',
      upsert: true,
    });
  if (error) throw new Error(`Upload error: ${error.message}`);
  const { data } = supabase.storage.from(BUCKET).getPublicUrl(storagePath);
  return data.publicUrl;
}

async function main() {
  console.log('📦 Migración 116: Subir imágenes a Supabase Storage...');

  const { data: images, error } = await supabase
    .from('product_images')
    .select('id, product_id, url, position')
    .like('url', '%images.pexels.com%');

  if (error) {
    console.error('❌ Error leyendo imágenes:', error.message);
    process.exit(1);
  }

  console.log(`   Imágenes Pexels a migrar: ${images.length}`);
  let success = 0;
  let fail = 0;

  for (const img of images) {
    try {
      const match = img.url.match(/photos\/(\d+)\//);
      const pexelsId = match ? match[1] : 'unknown';
      const localPath = await downloadImage(img.url);
      const publicUrl = await uploadToStorage(img.product_id, localPath, img.position, pexelsId);
      const { error: updErr } = await supabase
        .from('product_images')
        .update({ url: publicUrl })
        .eq('id', img.id);
      if (updErr) throw new Error(updErr.message);
      fs.unlinkSync(localPath);
      success++;
      if (success % 20 === 0) console.log(`   ✅ ${success}/${images.length} migradas`);
    } catch (err) {
      fail++;
      console.error(`   ❌ Error img ${img.id}: ${err.message}`);
    }
  }

  console.log('\n=== RESUMEN MIGRACIÓN 116 ===');
  console.log(`✅ Migradas: ${success}`);
  console.log(`❌ Fallidas: ${fail}`);
  console.log(`Total: ${images.length}`);
}

main().catch(console.error);
