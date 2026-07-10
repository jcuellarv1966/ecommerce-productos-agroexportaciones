-- ============================================================
-- MIGRACIÓN 101: Tablas modernas de Órdenes y Exportación
-- Reemplaza las tablas legado (migrations 001-006) con esquema UUID
-- Incluye: orders, order_items, quotes, payments, export_documents,
--          notifications, y campos extendidos en carrito_items
-- ============================================================
-- Fecha: Julio 2026
-- Requiere: uuid-ossp extension (ya creada en schema base)
-- ============================================================

BEGIN;

-- ============================================================
-- 1. TIPOS ENUMERADOS
-- ============================================================
DO $$ BEGIN
  CREATE TYPE order_status AS ENUM (
    'cart', 'quote_requested', 'quote_sent', 'quote_accepted',
    'quote_declined', 'payment_pending', 'payment_completed',
    'documentation', 'shipped', 'delivered', 'cancelled'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE payment_provider AS ENUM ('stripe', 'culqi');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE payment_status AS ENUM ('pending', 'processing', 'succeeded', 'failed', 'refunded');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- ============================================================
-- 2. TABLA orders
-- ============================================================
CREATE TABLE IF NOT EXISTS public.orders (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  buyer_id          UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  status            order_status NOT NULL DEFAULT 'quote_requested',
  currency          TEXT NOT NULL DEFAULT 'USD',
  subtotal_usd      NUMERIC(12,2) NOT NULL DEFAULT 0,
  freight_usd       NUMERIC(12,2) DEFAULT 0,
  insurance_usd     NUMERIC(12,2) DEFAULT 0,
  total_usd         NUMERIC(12,2) NOT NULL DEFAULT 0,
  incoterm          TEXT NOT NULL DEFAULT 'FOB',
  incoterm_place    TEXT,
  destination_country  TEXT,
  destination_port     TEXT,
  shipping_notes       TEXT,
  payment_provider     payment_provider,
  paid_at           TIMESTAMPTZ,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.orders IS 'Órdenes de compra/exportación B2B con soporte multi-productor e Incoterms.';

CREATE INDEX IF NOT EXISTS idx_orders_buyer ON public.orders(buyer_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(status);

-- ============================================================
-- 3. TABLA order_items
-- ============================================================
CREATE TABLE IF NOT EXISTS public.order_items (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id        UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id      UUID NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
  producer_id     UUID NOT NULL REFERENCES public.producers(id) ON DELETE RESTRICT,
  quantity_kg     NUMERIC(10,2) NOT NULL CHECK (quantity_kg > 0),
  unit_price_usd  NUMERIC(10,4) NOT NULL CHECK (unit_price_usd >= 0),
  total_price_usd NUMERIC(12,2) GENERATED ALWAYS AS (quantity_kg * unit_price_usd) STORED,
  incoterm        TEXT NOT NULL DEFAULT 'FOB',
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.order_items IS 'Items individuales de cada orden, vinculados a producto y productor.';

CREATE INDEX IF NOT EXISTS idx_order_items_order ON public.order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_producer ON public.order_items(producer_id);

-- ============================================================
-- 4. TABLA quotes (cotizaciones)
-- Flujo: solicitud → respuesta del productor → aprobación/rechazo
-- ============================================================
CREATE TABLE IF NOT EXISTS public.quotes (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id        UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  producer_id     UUID NOT NULL REFERENCES public.producers(id),
  amount_usd      NUMERIC(12,2) NOT NULL,
  currency        TEXT NOT NULL DEFAULT 'USD',
  status          TEXT NOT NULL DEFAULT 'pending'
                    CHECK (status IN ('pending','accepted','declined','countered')),
  valid_until     DATE,
  notes           TEXT,
  responded_at    TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.quotes IS 'Cotizaciones enviadas por productores en respuesta a solicitudes de compra.';

CREATE INDEX IF NOT EXISTS idx_quotes_order ON public.quotes(order_id);
CREATE INDEX IF NOT EXISTS idx_quotes_producer ON public.quotes(producer_id);

-- ============================================================
-- 5. TABLA payments
-- Soporta Stripe (internacional USD) y Culqi (nacional PEN)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.payments (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id            UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  provider            payment_provider NOT NULL,
  provider_payment_id TEXT,
  provider_order_id   TEXT,
  amount              NUMERIC(12,2) NOT NULL,
  currency            TEXT NOT NULL,
  status              payment_status NOT NULL DEFAULT 'pending',
  metadata            JSONB DEFAULT '{}',
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.payments IS 'Registros de pago procesados via Stripe o Culqi.';

CREATE INDEX IF NOT EXISTS idx_payments_order ON public.payments(order_id);
CREATE INDEX IF NOT EXISTS idx_payments_provider ON public.payments(provider);

-- ============================================================
-- 6. TABLA export_documents
-- Documentos de exportación: factura comercial, packing list, etc.
-- ============================================================
CREATE TABLE IF NOT EXISTS public.export_documents (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id      UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  doc_type      TEXT NOT NULL CHECK (doc_type IN (
                  'commercial_invoice','packing_list','certificate_of_origin',
                  'phytosanitary_cert','insurance_cert','bill_of_lading',
                  'export_declaration','customs_form'
                )),
  doc_number    TEXT,
  file_url      TEXT,
  file_data     JSONB,
  status        TEXT NOT NULL DEFAULT 'pending'
                  CHECK (status IN ('pending','generated','sent','verified')),
  generated_at  TIMESTAMPTZ,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.export_documents IS 'Documentos generados para cada orden de exportación.';

CREATE INDEX IF NOT EXISTS idx_export_documents_order ON public.export_documents(order_id);

-- ============================================================
-- 7. TABLA notifications
-- Notificaciones persistentes para usuarios (vía Realtime)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.notifications (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title           TEXT NOT NULL,
  body            TEXT,
  type            TEXT NOT NULL DEFAULT 'info'
                    CHECK (type IN ('info','success','warning','error')),
  reference_type  TEXT,
  reference_id    UUID,
  is_read         BOOLEAN NOT NULL DEFAULT FALSE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.notifications IS 'Notificaciones de sistema para compradores y productores.';

CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications(user_id, is_read);

-- ============================================================
-- 8. TABLA carrito_items (si no existe, migración 100)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.carrito_items (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  buyer_id      UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  product_id    UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  quantity_kg   NUMERIC(10,2) NOT NULL CHECK (quantity_kg > 0),
  unit_price    NUMERIC(10,4) NOT NULL CHECK (unit_price >= 0),
  incoterm      TEXT NOT NULL DEFAULT 'FOB'
                CHECK (incoterm IN ('EXW','FCA','FOB','CFR','CIF','CPT','CIP','DAP','DPU','DDP')),
  incoterm_place TEXT,
  notes         TEXT,
  order_id      UUID REFERENCES public.orders(id),
  destination_country TEXT,
  destination_port TEXT,
  freight_estimate NUMERIC(12,2),
  insurance_estimate NUMERIC(12,2),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(buyer_id, product_id)
);

CREATE INDEX IF NOT EXISTS idx_carrito_items_buyer ON public.carrito_items(buyer_id);
CREATE INDEX IF NOT EXISTS idx_carrito_items_product ON public.carrito_items(product_id);

-- RLS para carrito_items
ALTER TABLE public.carrito_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "buyers_view_own_cart" ON public.carrito_items;
CREATE POLICY "buyers_view_own_cart" ON public.carrito_items
  FOR SELECT USING (auth.uid() = buyer_id);
DROP POLICY IF EXISTS "buyers_insert_own_cart" ON public.carrito_items;
CREATE POLICY "buyers_insert_own_cart" ON public.carrito_items
  FOR INSERT WITH CHECK (auth.uid() = buyer_id);
DROP POLICY IF EXISTS "buyers_update_own_cart" ON public.carrito_items;
CREATE POLICY "buyers_update_own_cart" ON public.carrito_items
  FOR UPDATE USING (auth.uid() = buyer_id);
DROP POLICY IF EXISTS "buyers_delete_own_cart" ON public.carrito_items;
CREATE POLICY "buyers_delete_own_cart" ON public.carrito_items
  FOR DELETE USING (auth.uid() = buyer_id);

DROP TRIGGER IF EXISTS on_carrito_updated ON public.carrito_items;
CREATE TRIGGER on_carrito_updated
  BEFORE UPDATE ON public.carrito_items
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================
-- 9. ROW LEVEL SECURITY (RLS)
-- ============================================================

-- ----- orders -----
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "orders_select_own" ON public.orders;
CREATE POLICY "orders_select_own" ON public.orders
  FOR SELECT USING (
    buyer_id = auth.uid() OR
    EXISTS (SELECT 1 FROM public.order_items oi
            JOIN public.producers p ON p.id = oi.producer_id
            WHERE oi.order_id = orders.id AND p.profile_id = auth.uid()) OR
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );
DROP POLICY IF EXISTS "orders_insert_buyer" ON public.orders;
CREATE POLICY "orders_insert_buyer" ON public.orders
  FOR INSERT WITH CHECK (buyer_id = auth.uid());
DROP POLICY IF EXISTS "orders_update_own" ON public.orders;
CREATE POLICY "orders_update_own" ON public.orders
  FOR UPDATE USING (
    buyer_id = auth.uid() OR
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- ----- order_items -----
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "order_items_select_own" ON public.order_items;
CREATE POLICY "order_items_select_own" ON public.order_items
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.orders WHERE id = order_id AND buyer_id = auth.uid()) OR
    producer_id IN (SELECT id FROM public.producers WHERE profile_id = auth.uid()) OR
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );
DROP POLICY IF EXISTS "order_items_insert_buyer" ON public.order_items;
CREATE POLICY "order_items_insert_buyer" ON public.order_items
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.orders WHERE id = order_id AND buyer_id = auth.uid())
  );

-- ----- quotes -----
ALTER TABLE public.quotes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "quotes_select_own" ON public.quotes;
CREATE POLICY "quotes_select_own" ON public.quotes
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.orders WHERE id = order_id AND buyer_id = auth.uid()) OR
    producer_id IN (SELECT id FROM public.producers WHERE profile_id = auth.uid()) OR
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );
DROP POLICY IF EXISTS "quotes_insert_producer" ON public.quotes;
CREATE POLICY "quotes_insert_producer" ON public.quotes
  FOR INSERT WITH CHECK (
    producer_id IN (SELECT id FROM public.producers WHERE profile_id = auth.uid())
  );
DROP POLICY IF EXISTS "quotes_update_producer" ON public.quotes;
CREATE POLICY "quotes_update_producer" ON public.quotes
  FOR UPDATE USING (
    producer_id IN (SELECT id FROM public.producers WHERE profile_id = auth.uid())
  );

-- ----- payments -----
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "payments_select_own" ON public.payments;
CREATE POLICY "payments_select_own" ON public.payments
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.orders WHERE id = order_id AND buyer_id = auth.uid()) OR
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- ----- export_documents -----
ALTER TABLE public.export_documents ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "export_docs_select_own" ON public.export_documents;
CREATE POLICY "export_docs_select_own" ON public.export_documents
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.orders WHERE id = order_id AND buyer_id = auth.uid()) OR
    EXISTS (SELECT 1 FROM public.order_items oi
            JOIN public.producers p ON p.id = oi.producer_id
            WHERE oi.order_id = order_id AND p.profile_id = auth.uid()) OR
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- ----- notifications -----
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "notifications_select_own" ON public.notifications;
CREATE POLICY "notifications_select_own" ON public.notifications
  FOR SELECT USING (user_id = auth.uid());
DROP POLICY IF EXISTS "notifications_update_own" ON public.notifications;
CREATE POLICY "notifications_update_own" ON public.notifications
  FOR UPDATE USING (user_id = auth.uid());

-- ============================================================
-- 10. TRIGGERS para updated_at
-- ============================================================
DROP TRIGGER IF EXISTS trg_orders_updated_at ON public.orders;
CREATE TRIGGER trg_orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_quotes_updated_at ON public.quotes;
CREATE TRIGGER trg_quotes_updated_at
  BEFORE UPDATE ON public.quotes
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_payments_updated_at ON public.payments;
CREATE TRIGGER trg_payments_updated_at
  BEFORE UPDATE ON public.payments
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_export_docs_updated_at ON public.export_documents;
CREATE TRIGGER trg_export_docs_updated_at
  BEFORE UPDATE ON public.export_documents
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================
-- 11. HABILITAR REALTIME PARA notifications
-- ============================================================
-- Requiere ejecución adicional en el panel de Supabase:
-- ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
-- Para broadcast desde triggers, ver migración 102.

COMMIT;
