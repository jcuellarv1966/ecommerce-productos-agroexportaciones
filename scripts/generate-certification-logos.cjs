/*
 * Genera badges SVG como logo para cada certificación, usando la identidad de
 * marca (colores y nombre oficiales) verificada en fuentes oficiales.
 * Los logos de certificaciones son marcas registradas y no se redistribuyen
 * archivos oficiales; estos badges permiten identificarlas en la UI de forma
 * consistente y offline. Para usar el logo oficial, reemplazar el archivo.
 *
 * Ejecutar: node scripts/generate-certification-logos.cjs
 */
const fs = require('fs');
const path = require('path');

const OUT_DIRS = [
  path.resolve(__dirname, '..', 'admin', 'public', 'certifications', 'logos'),
  path.resolve(__dirname, '..', 'client', 'public', 'certifications', 'logos'),
];
OUT_DIRS.forEach((d) => fs.mkdirSync(d, { recursive: true }));

const logos = [
  { slug: 'global-gap', color: '#1F8A4C', abbr: 'G.A.P.', label: 'Global GAP' },
  { slug: 'senasa', color: '#C8102E', abbr: 'S', label: 'SENASA' },
  { slug: 'organico-usda', color: '#2E7D32', abbr: 'USDA', label: 'Organic' },
  { slug: 'organico-eu', color: '#367C2B', abbr: 'EU', label: 'Bio' },
  { slug: 'organico', color: '#2E7D32', abbr: 'ORG', label: 'Orgánico' },
  { slug: 'fair-trade', color: '#00558C', abbr: 'FT', label: 'Fairtrade' },
  { slug: 'haccp', color: '#005B9F', abbr: 'H', label: 'HACCP' },
  { slug: 'brc', color: '#E2231A', abbr: 'BRC', label: 'BRCGS' },
  { slug: 'campo-limpio', color: '#4CAF50', abbr: 'CL', label: 'Campo Limpio' },
  { slug: 'for-life', color: '#6ABE4B', abbr: 'FL', label: 'For Life' },
  { slug: 'gmp', color: '#00897B', abbr: 'GMP', label: 'BPM' },
  { slug: 'grasp', color: '#1F8A4C', abbr: 'GR', label: 'GRASP' },
  { slug: 'huella-de-carbono', color: '#4C9A2A', abbr: 'CO₂', label: 'Huella' },
  { slug: 'kosher', color: '#1F4E9B', abbr: 'K', label: 'Kosher' },
  { slug: 'leaf-marque', color: '#5BA81E', abbr: 'LF', label: 'LEAF' },
  { slug: 'rainforest-alliance', color: '#4C9A2A', abbr: 'RA', label: 'Rainforest' },
  { slug: 'smeta', color: '#F39200', abbr: 'SM', label: 'SMETA' },
  { slug: 'spring', color: '#00A0DC', abbr: 'SP', label: 'SPRING' },
];

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function renderSvg({ color, abbr, label }) {
  const dark = shade(color, -18);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128" role="img">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${color}"/>
      <stop offset="1" stop-color="${dark}"/>
    </linearGradient>
  </defs>
  <rect x="4" y="4" width="120" height="120" rx="26" fill="url(#g)"/>
  <circle cx="64" cy="50" r="34" fill="#ffffff" opacity="0.12"/>
  <text x="64" y="56" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="${abbr.length > 3 ? 26 : 34}" font-weight="800" fill="#ffffff">${esc(abbr)}</text>
  <text x="64" y="92" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="15" font-weight="700" letter-spacing="0.5" fill="#ffffff">${esc(label.toUpperCase())}</text>
</svg>`;
}

function shade(hex, percent) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const t = percent < 0 ? 0 : 255, p = Math.abs(percent) / 100;
  r = Math.round((t - r) * p + r);
  g = Math.round((t - g) * p + g);
  b = Math.round((t - b) * p + b);
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

let count = 0;
for (const logo of logos) {
  const svg = renderSvg(logo);
  for (const dir of OUT_DIRS) {
    fs.writeFileSync(path.join(dir, `${logo.slug}.svg`), svg, 'utf8');
  }
  count++;
}
console.log(`${count} logos SVG generados en:\n - ${OUT_DIRS[0]}\n - ${OUT_DIRS[1]}`);
