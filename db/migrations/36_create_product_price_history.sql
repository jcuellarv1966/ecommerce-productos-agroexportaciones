-- ============================================================
-- Migration: Crear tabla de historial de precios de productos
-- Motivo: Mantener un registro histórico de los cambios de
--         precio_usd_kg y price_cif_kg en la tabla products.
-- ============================================================

-- 1. Crear tabla de historial
CREATE TABLE IF NOT EXISTS public.product_price_history (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id      UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  price_usd_kg    NUMERIC(10, 4),
  price_cif_kg    NUMERIC(10, 4),
  changed_by      UUID REFERENCES public.profiles(id),
  changed_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_price_history_product
  ON public.product_price_history (product_id, changed_at DESC);

COMMENT ON TABLE public.product_price_history
  IS 'Historial de cambios de precio de productos. Cada fila representa el valor ANTERIOR antes de una actualización.';

-- 2. Función trigger: guarda el precio anterior antes de cada UPDATE
CREATE OR REPLACE FUNCTION public.log_price_change()
RETURNS TRIGGER AS $$
BEGIN
  IF (OLD.price_usd_kg IS DISTINCT FROM NEW.price_usd_kg)
     OR (OLD.price_cif_kg IS DISTINCT FROM NEW.price_cif_kg) THEN
    INSERT INTO public.product_price_history (product_id, price_usd_kg, price_cif_kg)
    VALUES (OLD.id, OLD.price_usd_kg, OLD.price_cif_kg);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Asociar trigger a la tabla products
DROP TRIGGER IF EXISTS trg_log_price_change ON public.products;

CREATE TRIGGER trg_log_price_change
  BEFORE UPDATE OF price_usd_kg, price_cif_kg ON public.products
  FOR EACH ROW
  EXECUTE FUNCTION public.log_price_change();

-- 4. Backfill: precargar el precio actual de cada producto como
--    primer registro histórico (con la fecha de su última actualización)
INSERT INTO public.product_price_history (product_id, price_usd_kg, price_cif_kg, changed_at)
SELECT id, price_usd_kg, price_cif_kg, updated_at
FROM public.products
WHERE (price_usd_kg IS NOT NULL OR price_cif_kg IS NOT NULL)
  AND NOT EXISTS (
    SELECT 1 FROM public.product_price_history pph
    WHERE pph.product_id = products.id
  );
