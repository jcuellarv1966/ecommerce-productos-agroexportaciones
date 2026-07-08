-- 84_update_partnership_images.sql
-- Actualizar image_url de sector_partnerships con fotos de Unsplash
-- más relevantes para cada alianza comercial.
-- Las imágenes son de dominio público bajo licencia Unsplash.
--
-- Ejecutar en Supabase SQL Editor (no funciona con anon key).

UPDATE sector_partnerships SET image_url =
  'https://images.unsplash.com/photo-1769660957771-9e4fd5f43971?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
WHERE slug = 'antamina-huarmey';

UPDATE sector_partnerships SET image_url =
  'https://images.unsplash.com/photo-1764322851677-b4264cf3dccc?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
WHERE slug = 'adex-agromercado-midagri';

UPDATE sector_partnerships SET image_url =
  'https://images.unsplash.com/photo-1726177551991-270f9e79b65e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
WHERE slug = 'agromercado-ediflor';

UPDATE sector_partnerships SET image_url =
  'https://images.unsplash.com/photo-1682126441711-cec26a61f720?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
WHERE slug = 'antamina-talsa-valle-fortaleza';

UPDATE sector_partnerships SET image_url =
  'https://images.unsplash.com/photo-1742734703262-13ce8c74c743?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
WHERE slug = 'adex-promperu-seoul-food-2026';

UPDATE sector_partnerships SET image_url =
  'https://images.unsplash.com/photo-1682126512687-7754d18c49ae?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
WHERE slug = 'senasa-midagri-accesos';

UPDATE sector_partnerships SET image_url =
  'https://images.unsplash.com/photo-1774929108070-b60d3879e071?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
WHERE slug = 'comexperu-midagri-palta-europa';

UPDATE sector_partnerships SET image_url =
  'https://images.unsplash.com/photo-1769144256181-698b8f807066?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
WHERE slug = 'promperu-mincetur-promo-asia-oceania';

SELECT slug, left(image_url, 60) AS image_preview FROM sector_partnerships ORDER BY slug;
