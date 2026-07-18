import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';

config();

const sb = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY,
  { auth: { persistSession: false } }
);

const DRY_RUN = process.argv.includes('--dry-run');

const PRODUCT_ID = 'b2a13b0b-3f11-489d-9956-aad0381f5491';
const PRODUCT_NAME = 'Quinua Blanca';

// Imágenes gratuitas de Pexels (granos de quinua blanca reales)
const NEW_IMAGES = [
  { id: 7421202, alt: 'Quinua Blanca - Granos blancos esparcidos' },
  { id: 7421203, alt: 'Quinua Blanca - Granos en cuchara de madera' },
  { id: 7421446, alt: 'Quinua Blanca - Granos en cuchara fondo neutro' },
  { id: 5984917, alt: 'Quinua Blanca - Frasco con quinua orgánica' },
];

function pexelsUrl(id) {
  return `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg`;
}

(async () => {
  console.log(`\n=== ${DRY_RUN ? 'DRY RUN' : 'ACTUALIZANDO'} imágenes de "${PRODUCT_NAME}" ===\n`);

  // 1. Leer imágenes actuales
  const { data: existing, error: selErr } = await sb
    .from('product_images')
    .select('id, url, position, alt_text')
    .eq('product_id', PRODUCT_ID)
    .order('position');

  if (selErr) {
    console.error('Error al leer imágenes existentes:', selErr.message);
    process.exit(1);
  }

  console.log(`Imágenes actuales (${existing?.length || 0}):`);
  existing?.forEach((img) =>
    console.log(`  [${img.position}] ${img.alt_text || '(sin alt)'} -> ${img.url}`)
  );

  // 2. Eliminar imágenes actuales
  if (existing && existing.length) {
    console.log(`\n${DRY_RUN ? 'DRY ' : ''}Eliminando ${existing.length} imágenes actuales...`);
    if (!DRY_RUN) {
      const { error: delErr } = await sb
        .from('product_images')
        .delete()
        .eq('product_id', PRODUCT_ID);
      if (delErr) {
        console.error('Error al eliminar:', delErr.message);
        process.exit(1);
      }
    }
  }

  // 3. Insertar nuevas imágenes
  console.log(`\nInsertando ${NEW_IMAGES.length} nuevas imágenes:\n`);
  for (let i = 0; i < NEW_IMAGES.length; i++) {
    const img = NEW_IMAGES[i];
    const url = pexelsUrl(img.id);
    console.log(`  [${i}] ${img.alt} -> ${url}`);
    if (!DRY_RUN) {
      const { error: insErr } = await sb.from('product_images').insert({
        product_id: PRODUCT_ID,
        url,
        alt_text: img.alt,
        position: i,
      });
      if (insErr) {
        console.error(`    Error insertando [${i}]: ${insErr.message}`);
      }
    }
  }

  // 4. Verificación
  if (!DRY_RUN) {
    console.log('\n--- Verificación ---');
    const { data: verify } = await sb
      .from('product_images')
      .select('position, alt_text, url')
      .eq('product_id', PRODUCT_ID)
      .order('position');
    console.log(`${PRODUCT_NAME}: ${verify?.length || 0}/${NEW_IMAGES.length} imágenes`);
    verify?.forEach((d) => console.log(`  pos=${d.position} "${d.alt_text}" -> ${d.url}`));
  }

  console.log(`\n${DRY_RUN ? 'Dry run completado.' : 'Actualización completada.'}`);
})();
