-- ============================================================
-- MIGRACIÓN 102: Triggers de Notificaciones Automáticas
-- Genera notificaciones en la tabla notifications cuando hay
-- cambios de estado en órdenes y cotizaciones.
-- Las notificaciones se sincronizan en tiempo real vía
-- Supabase Realtime (Broadcast desde BD).
-- ============================================================
-- Fecha: Julio 2026
-- Depende: Migración 101 (tabla notifications)
-- ============================================================

BEGIN;

-- ============================================================
-- 1. Notificar cambio de estado en orders
-- ============================================================
CREATE OR REPLACE FUNCTION public.notify_order_change()
RETURNS TRIGGER AS $$
BEGIN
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

  -- También notificar a los productores involucrados
  INSERT INTO public.notifications (user_id, title, body, type, reference_type, reference_id)
  SELECT
    p.profile_id,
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
  WHERE oi.order_id = NEW.id
  AND p.profile_id IS NOT NULL;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_notify_order_change ON public.orders;
CREATE TRIGGER trg_notify_order_change
  AFTER UPDATE OF status ON public.orders
  FOR EACH ROW
  WHEN (OLD.status IS DISTINCT FROM NEW.status)
  EXECUTE FUNCTION public.notify_order_change();

-- ============================================================
-- 2. Notificar nueva cotización emitida por productor
-- ============================================================
CREATE OR REPLACE FUNCTION public.notify_new_quote()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.notifications (user_id, title, body, type, reference_type, reference_id)
  SELECT
    o.buyer_id,
    'Nueva cotización recibida 💰',
    'Un productor ha respondido a tu solicitud con un monto de $' || NEW.amount_usd,
    'success',
    'quote', NEW.id
  FROM public.orders o
  WHERE o.id = NEW.order_id;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_notify_new_quote ON public.quotes;
CREATE TRIGGER trg_notify_new_quote
  AFTER INSERT ON public.quotes
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_new_quote();

-- ============================================================
-- 3. Notificar cuando se genera un documento de exportación
-- ============================================================
CREATE OR REPLACE FUNCTION public.notify_export_document()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'generated' AND (OLD.status IS DISTINCT FROM 'generated' OR OLD IS NULL) THEN
    INSERT INTO public.notifications (user_id, title, body, type, reference_type, reference_id)
    SELECT
      o.buyer_id,
      'Documento de exportación listo 📄',
      'Tu ' || replace(NEW.doc_type::text, '_', ' ') || ' está disponible para descargar',
      'info',
      'document', NEW.id
    FROM public.orders o
    WHERE o.id = NEW.order_id;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_notify_export_document ON public.export_documents;
CREATE TRIGGER trg_notify_export_document
  AFTER INSERT OR UPDATE OF status ON public.export_documents
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_export_document();

-- ============================================================
-- 4. Notificar pago exitoso
-- ============================================================
CREATE OR REPLACE FUNCTION public.notify_payment_success()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'succeeded' AND (OLD.status IS DISTINCT FROM 'succeeded') THEN
    INSERT INTO public.notifications (user_id, title, body, type, reference_type, reference_id)
    SELECT
      o.buyer_id,
      'Pago confirmado ✓',
      'El pago de $' || NEW.amount || ' fue procesado exitosamente',
      'success',
      'payment', NEW.id
    FROM public.orders o
    WHERE o.id = NEW.order_id;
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

-- ============================================================
-- 5. Habilitar Realtime para tabla notifications
-- IMPORTANTE: Ejecutar también en el SQL Editor de Supabase:
-- ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
-- ============================================================

COMMIT;
