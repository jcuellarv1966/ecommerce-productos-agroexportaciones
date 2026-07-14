/*
 * Intenta descargar los logos OFICIALES desde Wikimedia Commons (vía API + Special:FilePath)
 * para cada certificación. Donde no haya un archivo oficial, se conserva el badge SVG generado.
 *
 * Ejecutar: node scripts/fetch-official-logos.cjs
 */
const fs = require('fs');
const path = require('path');

const TARGETS = [
  { slug: 'global-gap', q: 'Global GAP logo' },
  { slug: 'senasa', q: 'SENASA Perú logo' },
  { slug: 'organico-usda', q: 'USDA organic seal' },
  { slug: 'organico-eu', q: 'European Union organic farming logo' },
  { slug: 'organico', q: 'organic agriculture logo' },
  { slug: 'fair-trade', q: 'Fairtrade logo' },
  { slug: 'haccp', q: 'HACCP logo' },
  { slug: 'brc', q: 'BRC certification logo' },
  { slug: 'campo-limpio', q: 'Campo Limpio logo' },
  { slug: 'for-life', q: 'Fair for Life logo' },
  { slug: 'gmp', q: 'Good Manufacturing Practice logo' },
  { slug: 'grasp', q: 'GLOBALG.A.P. GRASP logo' },
  { slug: 'huella-de-carbono', q: 'carbon footprint logo' },
  { slug: 'kosher', q: 'Kosher symbol' },
  { slug: 'leaf-marque', q: 'LEAF Marque logo' },
  { slug: 'rainforest-alliance', q: 'Rainforest Alliance logo' },
  { slug: 'smeta', q: 'Sedex SMETA logo' },
  { slug: 'spring', q: 'GLOBALG.A.P. SPRING logo' },
];

const DIRS = [
  path.resolve(__dirname, '..', 'admin', 'public', 'certifications', 'logos'),
  path.resolve(__dirname, '..', 'client', 'public', 'certifications', 'logos'),
];

const EXT_BY_MIME = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/svg+xml': 'svg',
  'image/gif': 'gif',
};

async function searchCommons(query) {
  const url = 'https://commons.wikimedia.org/w/api.php?action=query&generator=search'
    + '&gsrsearch=' + encodeURIComponent(query)
    + '&gsrnamespace=6&gsrlimit=8&prop=imageinfo&iiprop=url|mime&format=json';
  const res = await fetch(url, { headers: { 'User-Agent': 'AgroAncash/1.0 (logos)' } });
  const json = await res.json();
  const pages = json.query?.pages || {};
  for (const p of Object.values(pages)) {
    const ii = p.imageinfo && p.imageinfo[0];
    if (ii && ii.mime && EXT_BY_MIME[ii.mime]) return ii;
  }
  return null;
}

async function download(url, dest) {
  const res = await fetch(url, { headers: { 'User-Agent': 'AgroAncash/1.0 (logos)' } });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(dest, buf);
}

(async () => {
  const results = {};
  for (const t of TARGETS) {
    try {
      const info = await searchCommons(t.q);
      if (!info) { results[t.slug] = 'no-encontrado'; continue; }
      const ext = EXT_BY_MIME[info.mime];
      const destName = `${t.slug}.${ext}`;
      for (const dir of DIRS) {
        const prevSvg = path.join(dir, `${t.slug}.svg`);
        if (fs.existsSync(prevSvg)) fs.unlinkSync(prevSvg);
        await download(info.url, path.join(dir, destName));
      }
      results[t.slug] = destName + ' <- ' + info.url;
    } catch (e) {
      results[t.slug] = 'error: ' + e.message;
    }
  }
  console.log(JSON.stringify(results, null, 2));
})();
