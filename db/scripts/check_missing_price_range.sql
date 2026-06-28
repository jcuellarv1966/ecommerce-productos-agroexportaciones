-- Productos activos sin rango de precios
SELECT
  slug,
  name,
  variety,
  category,
  price_usd_kg AS fob,
  weekly_change,
  monthly_volume
FROM public.products
WHERE is_active = true
  AND price_range IS NULL
ORDER BY category, name;
