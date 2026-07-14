const SUPABASE_HOST = 'agroexportaciones-ancash-supabase.educadigital.cloud';

export function proxyUrl(url) {
  if (!url || typeof url !== 'string') return url;
  if (import.meta.env.DEV && url.includes(SUPABASE_HOST)) {
    return url.replace(`https://${SUPABASE_HOST}`, '/supabase');
  }
  return url;
}

export function generateSlug(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[áàäâ]/g, 'a')
    .replace(/[éèëê]/g, 'e')
    .replace(/[íìïî]/g, 'i')
    .replace(/[óòöô]/g, 'o')
    .replace(/[úùüû]/g, 'u')
    .replace(/[ñ]/g, 'n')
    .replace(/[ç]/g, 'c')
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}
