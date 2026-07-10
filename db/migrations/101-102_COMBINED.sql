-- ============================================================
-- MIGRACIONES COMBINADAS 101 + 102
-- Módulo de Pedidos & Exportación - AgroAncash
--
-- EJECUTAR EN: Supabase SQL Editor
-- (http://ecommerceproductosagropecuarios-supabase-85e154-62-72-8-25.sslip.io:3000)
--
-- Este archivo combina:
--   101: Tablas modernas (orders, order_items, quotes, payments,
--        export_documents, notifications)
--   102: Triggers de notificaciones automáticas
-- ============================================================

BEGIN;

-- ============================================================
-- TIPOS ENUMERADOS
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
-- TABLA orders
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
CREATE INDEX IF NOT EXISTS idx_orders_buyer ON public.orders(buyer_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(status);

-- ============================================================
-- TABLA order_items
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
CREATE INDEX IF NOT EXISTS idx_order_items_order ON public.order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_producer ON public.order_items(producer_id);

-- ============================================================
-- TABLA quotes (cotizaciones)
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
CREATE INDEX IF NOT EXISTS idx_quotes_order ON public.quotes(order_id);
CREATE INDEX IF NOT EXISTS idx_quotes_producer ON public.quotes(producer_id);

-- ============================================================
-- TABLA payments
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
CREATE INDEX IF NOT EXISTS idx_payments_order ON public.payments(order_id);

-- ============================================================
-- TABLA export_documents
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
CREATE INDEX IF NOT EXISTS idx_export_documents_order ON public.export_documents(order_id);

-- ============================================================
-- TABLA notifications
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
CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications(user_id, is_read);

-- ============================================================
-- TABLA carrito_items (crear si no existe)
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
-- ROW LEVEL SECURITY (RLS)
-- ============================================================
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quotes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.export_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- orders (drop first for idempotency)
DROP POLICY IF EXISTS "orders_select_own" ON public.orders;
CREATE POLICY "orders_select_own" ON public.orders FOR SELECT USING (
  buyer_id = auth.uid() OR
  EXISTS (SELECT 1 FROM public.order_items oi
          JOIN public.producers p ON p.id = oi.producer_id
          WHERE oi.order_id = orders.id AND p.profile_id = auth.uid()) OR
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);
DROP POLICY IF EXISTS "orders_insert_buyer" ON public.orders;
CREATE POLICY "orders_insert_buyer" ON public.orders FOR INSERT WITH CHECK (buyer_id = auth.uid());
DROP POLICY IF EXISTS "orders_update_own" ON public.orders;
CREATE POLICY "orders_update_own" ON public.orders FOR UPDATE USING (
  buyer_id = auth.uid() OR
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- order_items
DROP POLICY IF EXISTS "order_items_select_own" ON public.order_items;
CREATE POLICY "order_items_select_own" ON public.order_items FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.orders WHERE id = order_id AND buyer_id = auth.uid()) OR
  producer_id IN (SELECT id FROM public.producers WHERE profile_id = auth.uid()) OR
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);
DROP POLICY IF EXISTS "order_items_insert_buyer" ON public.order_items;
CREATE POLICY "order_items_insert_buyer" ON public.order_items FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.orders WHERE id = order_id AND buyer_id = auth.uid())
);

-- quotes
DROP POLICY IF EXISTS "quotes_select_own" ON public.quotes;
CREATE POLICY "quotes_select_own" ON public.quotes FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.orders WHERE id = order_id AND buyer_id = auth.uid()) OR
  producer_id IN (SELECT id FROM public.producers WHERE profile_id = auth.uid()) OR
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);
DROP POLICY IF EXISTS "quotes_insert_producer" ON public.quotes;
CREATE POLICY "quotes_insert_producer" ON public.quotes FOR INSERT WITH CHECK (
  producer_id IN (SELECT id FROM public.producers WHERE profile_id = auth.uid())
);
DROP POLICY IF EXISTS "quotes_update_producer" ON public.quotes;
CREATE POLICY "quotes_update_producer" ON public.quotes FOR UPDATE USING (
  producer_id IN (SELECT id FROM public.producers WHERE profile_id = auth.uid())
);

-- payments
DROP POLICY IF EXISTS "payments_select_own" ON public.payments;
CREATE POLICY "payments_select_own" ON public.payments FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.orders WHERE id = order_id AND buyer_id = auth.uid()) OR
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- export_documents
DROP POLICY IF EXISTS "export_docs_select_own" ON public.export_documents;
CREATE POLICY "export_docs_select_own" ON public.export_documents FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.orders WHERE id = order_id AND buyer_id = auth.uid()) OR
  EXISTS (SELECT 1 FROM public.order_items oi
          JOIN public.producers p ON p.id = oi.producer_id
          WHERE oi.order_id = order_id AND p.profile_id = auth.uid()) OR
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- notifications
DROP POLICY IF EXISTS "notifications_select_own" ON public.notifications;
CREATE POLICY "notifications_select_own" ON public.notifications FOR SELECT USING (user_id = auth.uid());
DROP POLICY IF EXISTS "notifications_update_own" ON public.notifications;
CREATE POLICY "notifications_update_own" ON public.notifications FOR UPDATE USING (user_id = auth.uid());

-- ============================================================
-- TRIGGERS updated_at
-- ============================================================
DROP TRIGGER IF EXISTS trg_orders_updated_at ON public.orders;
CREATE TRIGGER trg_orders_updated_at BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_quotes_updated_at ON public.quotes;
CREATE TRIGGER trg_quotes_updated_at BEFORE UPDATE ON public.quotes
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_payments_updated_at ON public.payments;
CREATE TRIGGER trg_payments_updated_at BEFORE UPDATE ON public.payments
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_export_docs_updated_at ON public.export_documents;
CREATE TRIGGER trg_export_docs_updated_at BEFORE UPDATE ON public.export_documents
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================
-- FUNCIONES Y TRIGGERS DE NOTIFICACIÓN (Migración 102)
-- ============================================================

-- 1. Notificar cambio de estado en orders
CREATE OR REPLACE FUNCTION public.notify_order_change()
RETURNS TRIGGER AS $$
BEGIN
  -- Notificar al comprador
  INSERT INTO public.notifications (user_id, title, body, type, reference_type, reference_id)
  VALUES (
    NEW.buyer_id,
    CASE NEW.status
      WHEN 'quote_sent'      THEN 'Cotización recibida'
      WHEN 'quote_accepted'  THEN 'Cotización aceptada'
      WHEN 'quote_declined'  THEN 'Cotización declinada'
      WHEN 'payment_pending' THEN 'Pago pendiente'
      WHEN 'payment_completed' THEN 'Pago confirmado ✓'
      WHEN 'shipped'         THEN 'Pedido enviado 🚢'
      WHEN 'delivered'       THEN 'Pedido entregado ✓'
      WHEN 'cancelled'       THEN 'Pedido cancelado'
      ELSE 'Estado de orden actualizado'
    END,
    'Tu orden #' || substring(NEW.id::text, 1, 8) || ' cambió a: ' || replace(NEW.status::text, '_', ' '),
    CASE
      WHEN NEW.status IN ('quote_sent', 'quote_accepted', 'payment_completed', 'delivered') THEN 'success'
      WHEN NEW.status IN ('cancelled', 'quote_declined') THEN 'error'
      ELSE 'info'
    END,
    'order', NEW.id
  );
  -- Notificar a los productores
  INSERT INTO public.notifications (user_id, title, body, type, reference_type, reference_id)
  SELECT p.profile_id,
    CASE NEW.status
      WHEN 'quote_accepted'  THEN 'Cotización aceptada por comprador'
      WHEN 'payment_completed' THEN 'Pago confirmado para tu pedido'
      WHEN 'cancelled'       THEN 'Pedido cancelado por comprador'
      ELSE 'Orden actualizada'
    END,
    'La orden #' || substring(NEW.id::text, 1, 8) || ' fue actualizada a: ' || replace(NEW.status::text, '_', ' '),
    CASE
      WHEN NEW.status IN ('quote_accepted', 'payment_completed') THEN 'success'
      WHEN NEW.status IN ('cancelled') THEN 'error'
      ELSE 'info'
    END,
    'order', NEW.id
  FROM public.order_items oi
  JOIN public.producers p ON p.id = oi.producer_id
  WHERE oi.order_id = NEW.id AND p.profile_id IS NOT NULL;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_notify_order_change ON public.orders;
CREATE TRIGGER trg_notify_order_change
  AFTER UPDATE OF status ON public.orders
  FOR EACH ROW
  WHEN (OLD.status IS DISTINCT FROM NEW.status)
  EXECUTE FUNCTION public.notify_order_change();

-- 2. Notificar nueva cotización
CREATE OR REPLACE FUNCTION public.notify_new_quote()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.notifications (user_id, title, body, type, reference_type, reference_id)
  SELECT o.buyer_id,
    'Nueva cotización recibida 💰',
    'Un productor ha respondido a tu solicitud con un monto de $' || NEW.amount_usd,
    'success',
    'quote', NEW.id
  FROM public.orders o WHERE o.id = NEW.order_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_notify_new_quote ON public.quotes;
CREATE TRIGGER trg_notify_new_quote
  AFTER INSERT ON public.quotes
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_new_quote();

-- 3. Notificar documento de exportación generado
CREATE OR REPLACE FUNCTION public.notify_export_document()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'generated' AND (OLD.status IS DISTINCT FROM 'generated' OR OLD IS NULL) THEN
    INSERT INTO public.notifications (user_id, title, body, type, reference_type, reference_id)
    SELECT o.buyer_id,
      'Documento de exportación listo 📄',
      'Tu ' || replace(NEW.doc_type::text, '_', ' ') || ' está disponible para descargar',
      'info',
      'document', NEW.id
    FROM public.orders o WHERE o.id = NEW.order_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_notify_export_document ON public.export_documents;
CREATE TRIGGER trg_notify_export_document
  AFTER INSERT OR UPDATE OF status ON public.export_documents
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_export_document();

-- 4. Notificar pago exitoso
CREATE OR REPLACE FUNCTION public.notify_payment_success()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'succeeded' AND (OLD.status IS DISTINCT FROM 'succeeded') THEN
    INSERT INTO public.notifications (user_id, title, body, type, reference_type, reference_id)
    SELECT o.buyer_id,
      'Pago confirmado ✓',
      'El pago de $' || NEW.amount || ' fue procesado exitosamente',
      'success',
      'payment', NEW.id
    FROM public.orders o WHERE o.id = NEW.order_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_notify_payment ON public.payments;
CREATE TRIGGER trg_notify_payment
  AFTER UPDATE OF status ON public.payments
  FOR EACH ROW
  WHEN (OLD.status IS DISTINCT FROM NEW.status AND NEW.status = 'succeeded')
  EXECUTE FUNCTION public.notify_payment_success();

COMMIT;

-- ============================================================
-- POST-INSTALACIÓN (ejecutar después del COMMIT)
-- ============================================================
-- ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
-- ALTER PUBLICATION supabase_realtime ADD TABLE public.orders;
-- ============================================================
