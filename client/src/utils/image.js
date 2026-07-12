const svg1 = "data:image/svg+xml;charset=UTF-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 300'%3E%3Crect fill='%23E7E5DE' width='400' height='300'/%3E%3Ctext x='50%25' y='46%25' text-anchor='middle' fill='%235C6360' font-family='Arial, sans-serif' font-size='20' font-weight='600'%3EImagen no disponible%3C/text%3E";
const svg2 = "%3Ctext x='50%25' y='58%25' text-anchor='middle' fill='%238A8F8C' font-family='Arial, sans-serif' font-size='14'%3EProducto agrícola%3C/text%3E%3C/svg%3E";
export const PLACEHOLDER_IMAGE = svg1 + svg2;

const nsvg1 = "data:image/svg+xml;charset=UTF-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 300'%3E%3Crect fill='%23E7E5DE' width='400' height='300'/%3E%3Ctext x='50%25' y='46%25' text-anchor='middle' fill='%235C6360' font-family='Arial, sans-serif' font-size='20' font-weight='600'%3EImagen no disponible%3C/text%3E";
const nsvg2 = "%3Ctext x='50%25' y='58%25' text-anchor='middle' fill='%238A8F8C' font-family='Arial, sans-serif' font-size='14'%3ESala de prensa%3C/text%3E%3C/svg%3E";
export const PLACEHOLDER_NEWS = nsvg1 + nsvg2;

export function handleImageError(e, fallback) {
  const img = e.currentTarget;
  if (fallback && img.src !== fallback) {
    img.src = fallback;
  } else {
    img.src = PLACEHOLDER_IMAGE;
    img.onerror = null;
  }
}

export function handleImageErrorChain(e, fallbacks = []) {
  const img = e.currentTarget;
  for (const fb of fallbacks) {
    if (fb && img.src !== fb) {
      img.src = fb;
      return;
    }
  }
  img.src = PLACEHOLDER_IMAGE;
  img.onerror = null;
}
