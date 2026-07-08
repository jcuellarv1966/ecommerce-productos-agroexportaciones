-- Migración para añadir campos de detalle a la tabla sector_partnerships

-- 1. Añadir columnas
ALTER TABLE sector_partnerships
ADD COLUMN IF NOT EXISTS slug TEXT UNIQUE,
ADD COLUMN IF NOT EXISTS description TEXT,
ADD COLUMN IF NOT EXISTS objectives JSONB,
ADD COLUMN IF NOT EXISTS impact_metrics JSONB,
ADD COLUMN IF NOT EXISTS image_url TEXT,
ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'Activo';

-- 2. Actualizar datos existentes
UPDATE sector_partnerships
SET 
  slug = 'antamina-huarmey',
  description = 'La alianza entre la Compañía Minera Antamina y los sectores público y privado para el desarrollo agrícola en la provincia de Huarmey es un modelo de articulación exitoso con más de 16 años de trayectoria. Se centra en fortalecer la competitividad de la agricultura local, especialmente en cultivos de exportación como palta, mango, espárrago, vid y fresas, mediante innovación tecnológica y sostenibilidad.',
  objectives = '["Innovación mediante riego tecnificado (riego por goteo) y bombeo solar", "Asistencia técnica en Buenas Prácticas Agrícolas (BPA)", "Gestión responsable de envases vacíos (Campo Limpio)", "Recuperación ambiental mediante el Bosque de Huarmey"]'::jsonb,
  impact_metrics = '[{"label": "Años de trayectoria", "value": "16+"}, {"label": "Familias beneficiadas", "value": "300+"}, {"label": "Reconocimiento", "value": "AGROFEST 2026"}]'::jsonb,
  image_url = 'https://images.unsplash.com/photo-1592982537447-6f2334208fb6?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
  status = 'Activo'
WHERE name = 'Antamina';

UPDATE sector_partnerships
SET 
  slug = 'adex-mincetur-asia',
  description = 'Iniciativa conjunta para posicionar la oferta agroexportadora peruana en el mercado asiático, con especial énfasis en súperalimentos y frutas frescas originarias de la sierra y costa peruana. El proyecto articula misiones comerciales, inteligencia de mercados y acompañamiento a empresas exportadoras para sortear barreras no arancelarias.',
  objectives = '["Apertura de protocolos fitosanitarios para 3 nuevos productos en China y Corea", "Misiones comerciales directas en ferias asiáticas", "Capacitación a Mipymes en normatividad asiática"]'::jsonb,
  impact_metrics = '[{"label": "Nuevos mercados", "value": "4"}, {"label": "Proyección USD", "value": "$12M+"}]'::jsonb,
  image_url = 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
  status = 'En progreso'
WHERE name = 'ADEX · MINCETUR';

UPDATE sector_partnerships
SET 
  slug = 'senasa-agroperu-digital',
  description = 'Programa de modernización estatal enfocado en la trazabilidad y certificación fitosanitaria digital. El proyecto piloto en Áncash busca reducir los tiempos de emisión de certificados para exportación y aumentar la transparencia en la cadena de frío y empaque de los productos perecibles.',
  objectives = '["Digitalización al 100% de la certificación de exportación", "Trazabilidad blockchain desde el fundo hasta puerto", "Reducción de mermas por retrasos burocráticos"]'::jsonb,
  impact_metrics = '[{"label": "Valles implementados", "value": "5"}, {"label": "Reducción de tiempo", "value": "40%"}]'::jsonb,
  image_url = 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
  status = 'Implementación piloto'
WHERE name = 'SENASA · Agroperú';

UPDATE sector_partnerships
SET 
  slug = 'comexperu-midagri-palta',
  description = 'Alianza estratégica orientada a consolidar el posicionamiento de la Palta Hass peruana en Europa. A través de campañas de marketing directo a consumidores, supermercados y distribuidores, el proyecto resalta las propiedades nutricionales, la calidad y las certificaciones sostenibles de las paltas de valles andinos.',
  objectives = '["Aumento de participación de mercado en Alemania y Francia", "Campaña publicitaria unificada ''Peruvian Hass''", "Asesoría para certificación Fair Trade"]'::jsonb,
  impact_metrics = '[{"label": "Inversión conjunta", "value": "$2.5M"}, {"label": "Crecimiento proyectado EU", "value": "+15%"}]'::jsonb,
  image_url = 'https://images.unsplash.com/photo-1519999482648-25049ddd37b1?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
  status = 'Activo'
WHERE name = 'ComexPerú · MIDAGRI';
