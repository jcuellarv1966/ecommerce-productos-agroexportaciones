import fs from 'fs';
import { fileURLToPath } from 'url';

const env = {};
fs.readFileSync(new URL('../admin/.env', import.meta.url), 'utf8')
  .split('\n').forEach(l => {
    if (!l.trim() || l.startsWith('#')) return;
    const i = l.indexOf('=');
    if (i < 0) return;
    env[l.slice(0, i).trim()] = l.slice(i + 1).trim();
  });

const KEY = env.SUPABASE_SERVICE_ROLE_KEY || env.VITE_SUPABASE_ANON_KEY;

// nombre BD -> slug logo
const map = {
  'Orgánico (JAS)': 'organico-jas',
  'FSMA PSR': 'fsma-psr',
  'FSMA 204 (Trazabilidad)': 'fsma-204-trazabilidad',
  'FSSC 22000': 'fssc-22000',
  'ISO 22000': 'iso-22000',
  'ISO 14001': 'iso-14001',
  'Huella de Carbono (ISO 14064-1)': 'huella-de-carbono-iso-14064-1',
  'SA8000': 'sa8000',
  'Regenerativa (RA)': 'regenerativa-ra',
  'RTPO Peru': 'rtpo-peru',
  'Halal': 'halal',
  'Gluten Free': 'gluten-free',
  'EUDR Compliance': 'eudr-compliance',
};

const base = env.VITE_SUPABASE_URL.startsWith('/')
  ? 'https://agroexportaciones-ancash-supabase.educadigital.cloud'
  : env.VITE_SUPABASE_URL;

const res = await fetch(base + '/rest/v1/certifications?select=id,name,logo_url', {
  headers: { apikey: KEY, Authorization: `Bearer ${KEY}` },
});
const rows = await res.json();

let updated = 0;
for (const r of rows) {
  if (r.logo_url) continue;
  const slug = map[r.name];
  if (!slug) {
    console.log('Sin mapeo:', r.name);
    continue;
  }
  const logo = `/certifications/logos/${slug}.svg`;
  const u = await fetch(base + `/rest/v1/certifications?id=eq.${r.id}`, {
    method: 'PATCH',
    headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    body: JSON.stringify({ logo_url: logo }),
  });
  const txt = await u.text();
  if (u.ok) updated++;
  else console.log('Error', r.name, u.status, txt);
}
console.log('Actualizadas:', updated);
