import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);
const APPLY = process.argv.includes('--apply');

// IDs de certifications (tabla certifications)
const C = {
  SENASA: '18623f0e-fb4f-468b-b5e5-fb5a68440155',
  GRASP: '6538772f-b062-4103-b1f8-6aa8551cdf82',
  HACCP: 'c2a47198-fecc-48b8-9f97-202520d5199f',
  BRC: '2b870322-46f0-4a3d-a44c-3891bf240540',
  GLOBALGAP: 'd5b554e7-c81d-4747-8dab-f02a8e16de0b',
  SMETA: 'cade6733-adbb-460c-b7b8-f1148dc5c7f6',
  SPRING: '9b22acb7-9249-42bf-9b77-4fc382821861',
  ORGANICO_EU: '87ec0fef-cd22-4f38-b1cb-3808ce5f8bc1',
  FAIRTRADE: '2a1f0154-caf5-45aa-a0c3-b4ed9b4ed2b8',
  RAINFOREST: '595a86b4-ff5d-41de-9fca-919f5b1eaaf2',
  GMP: '9db5b0ba-a725-4d0c-98e9-ec21881cd04c',
};

// Set estándar verificado para agroexportación peruana (fuentes: SENASA, GLOBALG.A.P.,
// frutygreen, ingenieroagroindustrial, AgroUnica, tesis UNALM Ancash).
const FRUIT_CORE = [C.GLOBALGAP, C.GRASP, C.HACCP, C.BRC, C.SENASA, C.SMETA];

const ASSIGN = {
  'palta-hass-conchucos': FRUIT_CORE,
  'mango-kent-misate': FRUIT_CORE,
  'chirimoya-cumbe-conchucos': FRUIT_CORE,
  'arandano-o-blue-berry': [...FRUIT_CORE, C.SPRING],
  'arandano-mv-berries': [...FRUIT_CORE, C.SPRING],
  'cafe-arabigo-especial': [C.ORGANICO_EU, C.FAIRTRADE, C.RAINFOREST, C.GLOBALGAP, C.HACCP, C.SENASA, C.GMP],
  'cacao-fino-aroma-conchucos': [C.ORGANICO_EU, C.FAIRTRADE, C.RAINFOREST, C.HACCP, C.SENASA, C.GMP],
};

const { data: certs } = await supabase.from('certifications').select('id, name');
const cname = new Map(certs.map(c => [c.id, c.name]));

let total = 0;
for (const [slug, ids] of Object.entries(ASSIGN)) {
  const { data: p } = await supabase.from('products').select('id').eq('slug', slug).limit(1);
  const pid = p[0].id;
  console.log(`\n${slug}: ${ids.length} certificaciones`);
  ids.forEach(id => console.log('  - ' + cname.get(id)));
  if (APPLY) {
    const { error: de } = await supabase.from('product_certifications').delete().eq('product_id', pid);
    if (de) { console.error('  ERROR delete', de.message); continue; }
    const rows = ids.map(certification_id => ({ product_id: pid, certification_id }));
    const { error: ie } = await supabase.from('product_certifications').insert(rows);
    if (ie) console.error('  ERROR insert', ie.message); else total += rows.length;
  }
}
console.log(`\n${APPLY ? 'Aplicado. Filas insertadas: ' + total : 'Simulación. Usa --apply para escribir.'}`);
