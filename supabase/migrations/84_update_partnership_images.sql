-- 84_update_partnership_images.sql
-- Actualizar image_url de sector_partnerships con fotos Unsplash verificadas (HTTP 200)
-- Enfocadas en frutas y productos agropecuarios pertinentes a cada alianza.
-- Ejecutar en Supabase SQL Editor.
-- Última actualización: 2026-07-08

-- Antamina · Huarmey: Mango en árbol (producto estrella de la alianza)
UPDATE sector_partnerships SET image_url =
  'https://images.unsplash.com/photo-1726177551991-270f9e79b65e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
WHERE slug = 'antamina-huarmey';

-- ADEX · Agromercado MIDAGRI: Frutas frescas en mercado
UPDATE sector_partnerships SET image_url =
  'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=800&q=80'
WHERE slug = 'adex-agromercado-midagri';

-- Agromercado MIDAGRI · EDIFLOR: Palta cortada al medio
UPDATE sector_partnerships SET image_url =
  'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?auto=format&fit=crop&w=800&q=80'
WHERE slug = 'agromercado-ediflor';

-- Antamina · TALSA · Valle Fortaleza: Paltas Hass en árbol
UPDATE sector_partnerships SET image_url =
  'https://images.unsplash.com/photo-1519162808019-7de1683fa2ad?auto=format&fit=crop&w=800&q=80'
WHERE slug = 'antamina-talsa-valle-fortaleza';

-- ADEX · PROMPERÚ · Seoul Food 2026: Superfoods / Quinua
UPDATE sector_partnerships SET image_url =
  'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=800&q=80'
WHERE slug = 'adex-promperu-seoul-food-2026';

-- SENASA · MIDAGRI · Acceso a Mercados: Arándanos frescos (producto priorizado en plan 2026)
UPDATE sector_partnerships SET image_url =
  'https://images.unsplash.com/photo-1498557850523-fd3d118b962e?auto=format&fit=crop&w=800&q=80'
WHERE slug = 'senasa-midagri-accesos';

-- ComexPerú · MIDAGRI · Palta Hass Europa: Paltas Hass cortadas premium con aceite
UPDATE sector_partnerships SET image_url =
  'https://images.unsplash.com/photo-1560506840-ec148e82a604?auto=format&fit=crop&w=800&q=80'
WHERE slug = 'comexperu-midagri-palta-europa';

-- PROMPERÚ · MINCETUR · Promo Asia y Oceanía: Frutas tropicales variadas
UPDATE sector_partnerships SET image_url =
  'https://images.unsplash.com/photo-1550828520-4cb496926fc9?auto=format&fit=crop&w=800&q=80'
WHERE slug = 'promperu-mincetur-promo-asia-oceania';

-- Verificar resultados
SELECT slug, left(image_url, 65) AS image_preview FROM sector_partnerships ORDER BY slug;
