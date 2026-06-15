-- ============================================================
-- Poblar tabla: product_images
-- Imágenes de la galería de los productos agrícolas
-- ============================================================

INSERT INTO public.product_images (product_id, url, position) VALUES
  -- Palta Hass
  ('c1111111-1111-1111-1111-111111111111', 'https://images.unsplash.com/photo-1601039641847-7857b994d704?auto=format&fit=crop&w=1200&q=80', 0),
  ('c1111111-1111-1111-1111-111111111111', 'https://images.unsplash.com/photo-1519162808019-7de1683fa2ad?auto=format&fit=crop&w=1200&q=80', 1),
  ('c1111111-1111-1111-1111-111111111111', 'https://images.unsplash.com/photo-1611080626919-7cf5a9dbab5b?auto=format&fit=crop&w=1200&q=80', 2),

  -- Mango Kent
  ('c2222222-2222-2222-2222-222222222222', 'https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=1200&q=80', 0),
  ('c2222222-2222-2222-2222-222222222222', 'https://images.unsplash.com/photo-1591073113125-e46713c829ed?auto=format&fit=crop&w=1200&q=80', 1),
  ('c2222222-2222-2222-2222-222222222222', 'https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?auto=format&fit=crop&w=1200&q=80', 2),

  -- Arándanos Biloxi
  ('c3333333-3333-3333-3333-333333333333', 'https://images.unsplash.com/photo-1498557850523-fd3d118b962e?auto=format&fit=crop&w=1200&q=80', 0),
  ('c3333333-3333-3333-3333-333333333333', 'https://images.unsplash.com/photo-1502741338009-cac2772e18bc?auto=format&fit=crop&w=1200&q=80', 1),
  ('c3333333-3333-3333-3333-333333333333', 'https://images.unsplash.com/photo-1611080626919-7cf5a9dbab5b?auto=format&fit=crop&w=1200&q=80', 2),

  -- Espárragos Verdes
  ('c4444444-4444-4444-4444-444444444444', 'https://images.unsplash.com/photo-1515471209610-dae1c92d8777?auto=format&fit=crop&w=1200&q=80', 0),
  ('c4444444-4444-4444-4444-444444444444', 'https://images.unsplash.com/photo-1597362925123-77861d3fbac7?auto=format&fit=crop&w=1200&q=80', 1),

  -- Quinua Blanca
  ('c5555555-5555-5555-5555-555555555555', 'https://images.unsplash.com/photo-1623428187969-5da2dcea5ebf?auto=format&fit=crop&w=1200&q=80', 0),
  ('c5555555-5555-5555-5555-555555555555', 'https://images.unsplash.com/photo-1599058917212-d750089bc07e?auto=format&fit=crop&w=1200&q=80', 1),

  -- Café Orgánico
  ('c6666666-6666-6666-6666-666666666666', 'https://images.unsplash.com/photo-1497515114629-f71d768fd07c?auto=format&fit=crop&w=1200&q=80', 0),
  ('c6666666-6666-6666-6666-666666666666', 'https://images.unsplash.com/photo-1497935586351-b67a49e012bf?auto=format&fit=crop&w=1200&q=80', 1),

  -- Cacao Fino
  ('c7777777-7777-7777-7777-777777777777', 'https://images.unsplash.com/photo-1606312619070-d48b4c652a52?auto=format&fit=crop&w=1200&q=80', 0),
  ('c7777777-7777-7777-7777-777777777777', 'https://images.unsplash.com/photo-1481391319762-47dff72954d9?auto=format&fit=crop&w=1200&q=80', 1),

  -- Chía Orgánica
  ('c8888888-8888-8888-8888-888888888888', 'https://images.unsplash.com/photo-1623428187969-5da2dcea5ebf?auto=format&fit=crop&w=1200&q=80', 0),
  ('c8888888-8888-8888-8888-888888888888', 'https://images.unsplash.com/photo-1599058917212-d750089bc07e?auto=format&fit=crop&w=1200&q=80', 1);

-- Verificación
SELECT product_id, COUNT(*) as image_count FROM public.product_images GROUP BY product_id;
