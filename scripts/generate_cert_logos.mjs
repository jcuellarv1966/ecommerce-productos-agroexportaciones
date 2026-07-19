import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const dir = new URL('../admin/public/certifications/logos/', import.meta.url);

// [nombre BD, slug, color1, color2, inicial]
const missing = [
  ['Orgánico (JAS)', 'organico-jas', '#2E7D32', '#1B5E20', 'J'],
  ['FSMA PSR', 'fsma-psr', '#1565C0', '#0D47A1', 'F'],
  ['FSMA 204 (Trazabilidad)', 'fsma-204-trazabilidad', '#1565C0', '#0D47A1', '2'],
  ['FSSC 22000', 'fssc-22000', '#00897B', '#00695C', 'F'],
  ['ISO 22000', 'iso-22000', '#455A64', '#263238', 'I'],
  ['ISO 14001', 'iso-14001', '#558B2F', '#33691E', 'I'],
  ['Huella de Carbono (ISO 14064-1)', 'huella-de-carbono-iso-14064-1', '#00897B', '#00695C', 'C'],
  ['SA8000', 'sa8000', '#6A1B9A', '#4A148C', 'S'],
  ['Regenerativa (RA)', 'regenerativa-ra', '#2E7D32', '#1B5E20', 'R'],
  ['RTPO Peru', 'rtpo-peru', '#EF6C00', '#E65100', 'R'],
  ['Halal', 'halal', '#2E7D32', '#1B5E20', 'H'],
  ['Gluten Free', 'gluten-free', '#8D6E63', '#5D4037', 'G'],
  ['EUDR Compliance', 'eudr-compliance', '#1565C0', '#0D47A1', 'E'],
];

function svg(name, c1, c2, initial) {
  const short = name.length > 14 ? name.split(' ')[0] : name;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128" role="img">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${c1}"/>
      <stop offset="1" stop-color="${c2}"/>
    </linearGradient>
  </defs>
  <rect x="4" y="4" width="120" height="120" rx="26" fill="url(#g)"/>
  <circle cx="64" cy="50" r="34" fill="#ffffff" opacity="0.12"/>
  <text x="64" y="56" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="34" font-weight="800" fill="#ffffff">${initial}</text>
  <text x="64" y="92" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="13" font-weight="700" letter-spacing="0.3" fill="#ffffff">${short}</text>
</svg>
`;
}

let created = [];
for (const [name, slug, c1, c2, initial] of missing) {
  const file = new URL(slug + '.svg', dir);
  if (!fs.existsSync(file)) {
    fs.writeFileSync(file, svg(name, c1, c2, initial));
    created.push(slug);
  }
}
console.log('SVG creados:', created.join(', ') || 'ninguno (ya existían)');
