-- ============================================================
-- MIGRACIÓN 14: Crear tabla de mercado (Market Transactions)
-- ============================================================

-- 1. Crear tabla para almacenar las transacciones anonimizadas de forma pública
CREATE TABLE IF NOT EXISTS public.market_transactions (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code            TEXT NOT NULL UNIQUE,          -- Código público (ej: AGX-2026-0123)
  date            DATE NOT NULL DEFAULT CURRENT_DATE,
  producer_id     UUID NOT NULL REFERENCES public.producers(id) ON DELETE CASCADE,
  product_id      UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  buyer_anonymized TEXT NOT NULL,                -- Ej: "Importador de Países Bajos"
  destination     TEXT NOT NULL,                 -- País de destino
  volume_kg       NUMERIC(12, 2) NOT NULL,
  price_usd_kg    NUMERIC(10, 4) NOT NULL,
  total_usd       NUMERIC(12, 2) NOT NULL,
  incoterm        TEXT DEFAULT 'FOB Callao',
  source          TEXT DEFAULT 'AgroAncash',
  inquiry_id      UUID REFERENCES public.inquiries(id) ON DELETE SET NULL, -- Referencia opcional a la solicitud original
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.market_transactions IS 'Transacciones reales anonimizadas para la Bolsa de Mercado pública.';

-- 2. Habilitar Seguridad a Nivel de Fila (RLS)
ALTER TABLE public.market_transactions ENABLE ROW LEVEL SECURITY;

-- 3. Crear política para permitir lectura pública
DROP POLICY IF EXISTS "Transacciones de mercado son visibles para todos" ON public.market_transactions;
CREATE POLICY "Transacciones de mercado son visibles para todos" 
ON public.market_transactions FOR SELECT 
USING (true);

-- No se permiten INSERT/UPDATE/DELETE públicos, solo admin o mediante triggers.

-- 4. Crear Trigger para insertar transacciones desde Inquiries cerradas
CREATE OR REPLACE FUNCTION public.fn_publish_market_transaction()
RETURNS TRIGGER AS $$
DECLARE
  v_producer_id UUID;
  v_price NUMERIC;
  v_total NUMERIC;
  v_code TEXT;
  v_buyer TEXT;
BEGIN
  -- Si el inquiry pasa a estado 'closed' (cerrado/contratado)
  IF NEW.status = 'closed' AND OLD.status != 'closed' THEN
    -- Obtener el productor del producto
    SELECT producer_id, price_usd_kg INTO v_producer_id, v_price FROM public.products WHERE id = NEW.product_id;
    
    IF v_producer_id IS NOT NULL THEN
      -- Calcular monto total (usar precio FOB referencial si no hay uno pactado en el mensaje)
      v_total := NEW.quantity_kg * COALESCE(v_price, 0);
      
      -- Generar código único corto basado en el ID del inquiry
      v_code := 'AGX-' || to_char(CURRENT_DATE, 'YYYY') || '-' || upper(substring(NEW.id::text from 1 for 4));
      
      -- Anonimizar comprador
      v_buyer := 'Importador de ' || COALESCE(NEW.destination, 'Mercado Internacional');

      -- Solo insertar si no existe
      IF NOT EXISTS (SELECT 1 FROM public.market_transactions WHERE inquiry_id = NEW.id) THEN
        INSERT INTO public.market_transactions (
          code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, inquiry_id
        ) VALUES (
          v_code, CURRENT_DATE, v_producer_id, NEW.product_id, v_buyer, COALESCE(NEW.destination, 'Internacional'), 
          NEW.quantity_kg, COALESCE(v_price, 0), v_total, NEW.id
        );
      END IF;
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_publish_market_transaction ON public.inquiries;
CREATE TRIGGER trg_publish_market_transaction
AFTER UPDATE OF status ON public.inquiries
FOR EACH ROW
EXECUTE FUNCTION public.fn_publish_market_transaction();

-- 5. Crear vista unificada v_market_transactions para facilitar consultas desde React
CREATE OR REPLACE VIEW public.v_market_transactions AS
SELECT
  mt.id,
  mt.code,
  mt.date,
  mt.producer_id,
  pr.farm_name AS producer_name,
  mt.product_id,
  p.name AS product_name,
  mt.buyer_anonymized AS buyer,
  mt.destination,
  mt.volume_kg,
  mt.price_usd_kg,
  mt.total_usd,
  mt.incoterm,
  mt.source
FROM public.market_transactions mt
JOIN public.producers pr ON pr.id = mt.producer_id
JOIN public.products p ON p.id = mt.product_id
ORDER BY mt.date DESC;

-- 6. Insertar Semilla (Seed) con los UUIDs reales de la base de datos
-- Productores reales:
--   3f2f59cf → Fundos Valle Fortaleza      → produce: Palta Hass (c1111111)
--   abdff1ec → Irrigación Casma-Sechín     → produce: Mango Kent (c2222222)
--   cd2dc3b4 → Fundos Callejón de Huaylas  → produce: Arándanos Biloxi (c3333333)
--   dde6d4a4 → Fincas Conchucos Alta       → produce: Café Orgánico / Cacao Fino
--   7f9d4771 → Parcelas Andinas Conchucos  → produce: Quinua / Chía
--   f10becab → Fundos Huarmey              → produce: Espárragos
--   22c747f9 → Parcelas Marco-Pamparomás   → produce: (general)
--   db3858bd → Fundos Provincia del Santa  → produce: (general)

INSERT INTO public.market_transactions (code, date, producer_id, product_id, buyer_anonymized, destination, volume_kg, price_usd_kg, total_usd, incoterm, source)
VALUES
  ('AGX-2026-0318', '2026-03-18',
   '3f2f59cf-b965-4ca3-ba1c-edda276fd247',
   'c1111111-1111-1111-1111-111111111111',
   'Importador de España', 'España', 5034, 4.10, 20639.40, 'EXW', 'Agromercado MIDAGRI'),

  ('AGX-2026-0410', '2026-04-10',
   '3f2f59cf-b965-4ca3-ba1c-edda276fd247',
   'c1111111-1111-1111-1111-111111111111',
   'Importador de Países Bajos', 'Países Bajos', 35000, 3.95, 138250.00, 'FOB Callao', 'Agromercado MIDAGRI'),

  ('AGX-2026-0205', '2026-02-05',
   'abdff1ec-9d86-4747-bb6d-b7ff89062226',
   'c2222222-2222-2222-2222-222222222222',
   'Importador de Francia y España', 'Francia · España', 19600, 2.29, 44884.00, 'FOB Callao', 'ComexPerú'),

  ('AGX-2026-0422', '2026-04-22',
   'cd2dc3b4-33ce-4ea4-95b7-636ca10694ab',
   'c1111111-1111-1111-1111-111111111111',
   'Importador de Francia y Reino Unido', 'Francia · Reino Unido', 28000, 4.25, 119000.00, 'FOB Callao', 'II Almuerzo Agroexportador 2026'),

  ('AGX-2026-0118', '2026-01-18',
   'abdff1ec-9d86-4747-bb6d-b7ff89062226',
   'c2222222-2222-2222-2222-222222222222',
   'Importador de EE.UU. y Japón', 'EE.UU. · Japón', 42000, 2.05, 86100.00, 'CIF Long Beach', 'ComexPerú'),

  ('AGX-2026-0506', '2026-05-06',
   'cd2dc3b4-33ce-4ea4-95b7-636ca10694ab',
   'c3333333-3333-3333-3333-333333333333',
   'Importador de China y Hong Kong', 'China · Hong Kong', 9800, 7.40, 72520.00, 'FOB Paita', 'Puerto Paita · TPE')

ON CONFLICT (code) DO UPDATE SET
  volume_kg    = EXCLUDED.volume_kg,
  price_usd_kg = EXCLUDED.price_usd_kg,
  total_usd    = EXCLUDED.total_usd;

