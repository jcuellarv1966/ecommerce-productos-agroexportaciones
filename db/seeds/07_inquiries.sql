-- ============================================================
-- Poblar tabla: inquiries
-- Solicitudes de cotización y transacciones (mock data)
-- ============================================================

INSERT INTO public.inquiries (
  product_id,
  contact_name,
  contact_email,
  contact_company,
  contact_country,
  message,
  quantity_kg,
  destination,
  status,
  admin_notes,
  created_at,
  updated_at
) VALUES
  (
    'c1111111-1111-1111-1111-111111111111', -- Palta Hass
    'Contacto de Compra',
    'compras@anayfruits.com',
    'Añay Peruvian Fruits',
    'Perú',
    'Solicitud para exportación a España. Incoterm: EXW.',
    5034,
    'España',
    'closed',
    'Transacción AGX-2026-0318 concretada. Precio USD 4.10/kg.',
    '2026-03-18 10:00:00-05',
    '2026-03-18 10:00:00-05'
  ),
  (
    'c1111111-1111-1111-1111-111111111111', -- Palta Hass
    'Gerencia de Compras',
    'import@peruvianorganic.com',
    'Peruvian Organic Farms E.I.R.L.',
    'Perú',
    'Cotización para exportar a Países Bajos.',
    35000,
    'Países Bajos',
    'closed',
    'Transacción AGX-2026-0410 concretada. FOB Callao USD 3.95/kg.',
    '2026-04-10 10:00:00-05',
    '2026-04-10 10:00:00-05'
  ),
  (
    'c2222222-2222-2222-2222-222222222222', -- Mango Kent
    'Supply Chain Manager',
    'logistica@tierrabrava.com',
    'Corporación Tierra Brava S.A.C.',
    'Perú',
    'Solicitud de mango Kent para múltiples destinos europeos.',
    19600,
    'Francia, España, Rusia, Países Bajos',
    'closed',
    'Transacción AGX-2026-0205 concretada. FOB Callao USD 2.29/kg.',
    '2026-02-05 10:00:00-05',
    '2026-02-05 10:00:00-05'
  ),
  (
    'c1111111-1111-1111-1111-111111111111', -- Palta Hass
    'Director de Importaciones',
    'imports@talsaayni.com',
    'Talsa / Ayni',
    'Europa',
    'Requerimiento de Palta Hass para el II Almuerzo Agroexportador.',
    28000,
    'Francia, Reino Unido, Alemania',
    'closed',
    'Transacción AGX-2026-0422 concretada. FOB Callao USD 4.25/kg.',
    '2026-04-22 10:00:00-05',
    '2026-04-22 10:00:00-05'
  ),
  (
    'c2222222-2222-2222-2222-222222222222', -- Mango Kent
    'Purchasing Agent',
    'agent@virufrozen.com',
    'Viru Frozen Foods',
    'Estados Unidos',
    'Cotización para mango Kent en trozos congelados.',
    42000,
    'EE.UU., Japón',
    'closed',
    'Transacción AGX-2026-0118 concretada. CIF Long Beach USD 2.05/kg.',
    '2026-01-18 10:00:00-05',
    '2026-01-18 10:00:00-05'
  ),
  (
    'c3333333-3333-3333-3333-333333333333', -- Arándanos Biloxi
    'Sourcing Manager',
    'sourcing@hortifrut.com',
    'Hortifrut / ProArándanos',
    'Hong Kong',
    'Cotización para envío marítimo de Arándanos.',
    9800,
    'China, Hong Kong',
    'closed',
    'Transacción AGX-2026-0506 concretada. FOB Paita USD 7.40/kg.',
    '2026-05-06 10:00:00-05',
    '2026-05-06 10:00:00-05'
  ),
  -- Solicitudes pendientes de prueba
  (
    'c5555555-5555-5555-5555-555555555555', -- Quinua Blanca
    'Buyer QA',
    'buyer@organicfoods.ca',
    'Organic Foods Canada',
    'Canadá',
    'Nos gustaría cotizar 1 contenedor de 20 pies de quinua blanca. Por favor enviarnos especificaciones técnicas de humedad.',
    5000,
    'Toronto, Canadá',
    'pending',
    NULL,
    NOW(),
    NOW()
  ),
  (
    'c7777777-7777-7777-7777-777777777777', -- Cacao Fino
    'Chocolatier Master',
    'master@swisschoco.ch',
    'Swiss Premium Chocolates',
    'Suiza',
    'Interesados en muestras de su cacao criollo para nueva línea bean-to-bar.',
    500,
    'Zúrich, Suiza',
    'reviewed',
    'En proceso de envío de muestras por DHL.',
    NOW() - INTERVAL '2 days',
    NOW()
  )
;

-- Verificación
SELECT contact_company, quantity_kg, destination, status FROM public.inquiries ORDER BY created_at DESC;
