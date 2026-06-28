-- ============================================================
-- Migration 40: Agregar changed_by = auth.uid() al trigger
--               de historial de precios
-- ============================================================
-- Ahora cada cambio de precio registra qué usuario lo hizo.
-- Requiere que auth.uid() tenga sesión (admin autenticado).
-- ============================================================

CREATE OR REPLACE FUNCTION public.log_price_change()
RETURNS TRIGGER AS $$
BEGIN
  IF (OLD.price_usd_kg IS DISTINCT FROM NEW.price_usd_kg)
     OR (OLD.price_cif_kg IS DISTINCT FROM NEW.price_cif_kg) THEN
    INSERT INTO public.product_price_history (product_id, price_usd_kg, price_cif_kg, changed_by)
    VALUES (OLD.id, OLD.price_usd_kg, OLD.price_cif_kg, auth.uid());
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- Verificación
-- ============================================================
SELECT '40_add_changed_by_to_price_trigger' AS tbl,
       prosrc AS function_source
FROM pg_proc
WHERE proname = 'log_price_change';
