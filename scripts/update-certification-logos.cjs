/*
 * Actualiza logo_url de las certificaciones en Supabase (rol admin / service_role).
 *
 * Requiere credenciales con permiso de escritura (RLS bloquea el rol anónimo):
 *   export SUPABASE_URL="https://<proyecto>.supabase.co"
 *   export SUPABASE_SERVICE_ROLE_KEY="<service_role_key>"
 * Ejecutar: node scripts/update-certification-logos.js
 *
 * Por defecto apunta a los badges SVG generados por
 * scripts/generate-certification-logos.cjs. Para usar logos OFICIALES,
 * reemplazar los archivos en client/public/certifications/logos/ (y admin/...)
 * por los oficiales y editar LOGO_PATHS con la extensión correcta.
 */
const { createClient } = require('../node_modules/@supabase/supabase-js/dist/index.cjs');

const SUPABASE_URL = process.env.SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error('Faltan variables: define SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const LOGO_PATHS = {
  'Global GAP': '/certifications/logos/global-gap.svg',
  'SENASA': '/certifications/logos/senasa.svg',
  'Orgánico (USDA)': '/certifications/logos/organico-usda.svg',
  'Orgánico (EU)': '/certifications/logos/organico-eu.svg',
  'Fair Trade': '/certifications/logos/fair-trade.svg',
  'HACCP': '/certifications/logos/haccp.svg',
  'BRC': '/certifications/logos/brc.svg',
  'Campo Limpio': '/certifications/logos/campo-limpio.svg',
  'For Life': '/certifications/logos/for-life.svg',
  'GMP': '/certifications/logos/gmp.svg',
  'Grasp': '/certifications/logos/grasp.svg',
  'GRASP': '/certifications/logos/grasp.svg',
  'Huella de Carbono': '/certifications/logos/huella-de-carbono.svg',
  'Kosher': '/certifications/logos/kosher.svg',
  'LEAF Marque': '/certifications/logos/leaf-marque.svg',
  'Rainforest Alliance': '/certifications/logos/rainforest-alliance.svg',
  'SMETA': '/certifications/logos/smeta.svg',
  'SPRING': '/certifications/logos/spring.svg',
};

(async () => {
  const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, { auth: { persistSession: false } });
  const { data: certs, error } = await supabase.from('certifications').select('id, name, logo_url');
  if (error) { console.error('Error leyendo certificaciones:', error.message); process.exit(1); }

  let updated = 0;
  for (const c of certs) {
    const path = LOGO_PATHS[c.name];
    if (!path) { console.log(`  · Sin mapa para "${c.name}", se omite`); continue; }
    if (c.logo_url === path) continue;
    const { error: e2 } = await supabase.from('certifications').update({ logo_url: path }).eq('id', c.id);
    if (e2) { console.error(`  ✗ ${c.name}: ${e2.message}`); continue; }
    console.log(`  ✓ ${c.name} -> ${path}`);
    updated++;
  }
  console.log(`\n${updated} certificaciones actualizadas de ${certs.length}.`);
})();
