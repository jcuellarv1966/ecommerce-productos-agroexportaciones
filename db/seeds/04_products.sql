-- ============================================================
-- Poblar tabla: products
-- Catálogo de 8 productos agrícolas de exportación
-- ============================================================

INSERT INTO public.products (
  id, producer_id, name, slug, category, variety, description, 
  caliber, packaging, min_order_kg, price_usd_kg, 
  season_start, season_end, storage_temp_c, shelf_life_days, is_featured
) VALUES
  (
    'c1111111-1111-1111-1111-111111111111', '3f2f59cf-b965-4ca3-ba1c-edda276fd247', 
    'Palta Hass', 'palta-hass', 'frutas', 'Hass Orgánica', 
    'Nuestra Palta Hass proviene de fundos certificados en el valle del Santa, donde las condiciones de suelo y clima permiten un nivel de materia seca óptimo (24-28%) que garantiza una excelente maduración en destino. Cosechada manualmente y seleccionada por calibre y peso, cumple con los más altos estándares de exportación a Europa, Norteamérica y Asia.',
    '12-14-16-18', 'Cajas cartón corrugado 4 kg neto', 20000, 3.85, 
    3, 7, 6.0, 30, true
  ),
  (
    'c2222222-2222-2222-2222-222222222222', 'abdff1ec-9d86-4747-bb6d-b7ff89062226', 
    'Mango Kent', 'mango-kent', 'frutas', 'Kent Exportación', 
    'Mango Kent de pulpa jugosa, sin fibra y con grados Brix entre 14-16°, cultivado en la irrigación de Casma. Tratamiento hidrotérmico certificado para acceso a mercados de EE.UU., Japón y Chile. Empacado en cajas de 4 kg con almohadilla y tratada con fungicida post-cosecha.',
    '6-8-10', 'Cajas cartón 4 kg con almohadilla', 20000, 2.20, 
    11, 3, 9.0, 25, true
  ),
  (
    'c3333333-3333-3333-3333-333333333333', 'cd2dc3b4-33ce-4ea4-95b7-636ca10694ab', 
    'Arándanos', 'arandanos-biloxi', 'frutas', 'Biloxi', 
    'Arándanos Biloxi de calibre jumbo (18mm+), firmeza superior a 200 g/mm y vida de anaquel extendida. Cosechados a mano en el Callejón de Huaylas, con cadena de frío continua desde campo hasta puerto de embarque. Ideales para el mercado asiático y europeo.',
    'Jumbo 18mm+', 'Clamshells 125g x 8 en caja 1kg', 500, 7.40, 
    8, 12, 0.5, 35, true
  ),
  (
    'c4444444-4444-4444-4444-444444444444', 'f10becab-103c-49e1-8335-19bbdab39df3', 
    'Espárragos Verdes', 'esparragos-verdes', 'hortalizas', 'UC-157', 
    'Espárrago verde variedad UC-157, calibres L (12-16mm) y XL (16mm+), cortado en fresco y seleccionado manualmente. Empaque en manojos de 1 lb con banda de identificación y empacado en cajas de 5 kg. Mantenimiento de cadena de frío a 2°C para preservar frescura durante tránsito transpacífico.',
    'L 12-16mm · XL 16mm+', 'Manojos 1 lb · Caja 5 kg', 10000, 4.10, 
    1, 12, 3.0, 18, false
  ),
  (
    'c5555555-5555-5555-5555-555555555555', '7f9d4771-5def-4390-96a7-6ddf39dfb30b', 
    'Quinua Blanca', 'quinua-blanca', 'granos', 'INIA 433 - Santa Ana', 
    'Quinua blanca orgánica de la variedad INIA 433 "Santa Ana", cultivada en los Andes de Ancash a más de 3,200 msnm. Granos de 2.0-2.2 mm, contenido de saponina < 0.06%, humedad < 10%. Certificada para exportación a EE.UU., Europa y Canadá como producto orgánico y fair trade.',
    '2.0 - 2.2 mm', 'Sacos de polipropileno 25/50 kg', 5000, 4.95, 
    5, 9, 20.0, 730, true
  ),
  (
    'c6666666-6666-6666-6666-666666666666', 'dde6d4a4-9ca3-48c6-bf22-2eb0b23f4227', 
    'Café Orgánico', 'cafe-organico', 'otros', 'Típica y Caturra', 
    'Café arábigo cultivado bajo sombra a 1,800 msnm en la selva de Ancash. Tueste medio con perfil de notas a chocolate, caramelo y nuez, puntuación SCA 84-86. Disponible en grano entero, molido, o verde para tostado en destino. Certificaciones Orgánico, Fair Trade y Rainforest Alliance.',
    'Grano 14-18 screen', 'Sacos GrainPro 60 kg', 1000, 6.80, 
    1, 12, 20.0, 365, false
  ),
  (
    'c7777777-7777-7777-7777-777777777777', 'dde6d4a4-9ca3-48c6-bf22-2eb0b23f4227', 
    'Cacao Fino', 'cacao-fino', 'otros', 'Criollo y Trinitario', 
    'Cacao fino de aroma, mezcla de variedades Criollo y Trinitario, fermentado durante 6 días en cajas de madera y secado al sol hasta 7% de humedad. Perfil sensorial floral, frutal y nuez. Ideal para chocolatería bean-to-bar premium. Certificación Orgánico y trazabilidad por lote.',
    'Grano entero, > 100 beans/100g', 'Sacos GrainPro 50 kg', 500, 8.90, 
    3, 7, 20.0, 730, false
  ),
  (
    'c8888888-8888-8888-8888-888888888888', '7f9d4771-5def-4390-96a7-6ddf39dfb30b', 
    'Chía Orgánica', 'chia-organica', 'otros', 'Negra - Salvia hispanica', 
    'Chía negra orgánica (Salvia hispanica) cultivada en los Andes de Conchucos, a 3,000 msnm. Semilla con 92% de pureza, humedad < 8%, alto contenido de Omega 3 (ALA > 18g/100g) y antioxidantes. Certificada Orgánica EU/USDA para mercados de Norteamérica, Europa y Oceanía.',
    'Malla 16-20', 'Sacos de papel 25 kg', 1000, 5.20, 
    6, 10, 20.0, 730, false
  )
ON CONFLICT (id) DO UPDATE SET
  producer_id = EXCLUDED.producer_id,
  name = EXCLUDED.name,
  slug = EXCLUDED.slug,
  category = EXCLUDED.category,
  variety = EXCLUDED.variety,
  description = EXCLUDED.description,
  caliber = EXCLUDED.caliber,
  packaging = EXCLUDED.packaging,
  min_order_kg = EXCLUDED.min_order_kg,
  price_usd_kg = EXCLUDED.price_usd_kg,
  season_start = EXCLUDED.season_start,
  season_end = EXCLUDED.season_end,
  storage_temp_c = EXCLUDED.storage_temp_c,
  shelf_life_days = EXCLUDED.shelf_life_days,
  is_featured = EXCLUDED.is_featured,
  updated_at = NOW();

-- Verificación
SELECT name, category, price_usd_kg FROM public.products ORDER BY name;
