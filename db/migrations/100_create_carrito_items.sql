-- ============================================================
-- MIGRACIÓN 100: Tabla carrito_items
-- Carrito de compras con múltiples productores
-- ============================================================
-- Fecha: Julio 2026
-- Descripción: Crea la tabla carrito_items para persistir el
--              carrito de compras de los compradores B2B.
-- ============================================================

BEGIN;

-- ============================================================
-- 1. TABLA carrito_items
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
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(buyer_id, product_id)
);

-- ============================================================
-- 2. ÍNDICES
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_carrito_items_buyer ON public.carrito_items(buyer_id);
CREATE INDEX IF NOT EXISTS idx_carrito_items_product ON public.carrito_items(product_id);

-- ============================================================
-- 3. RLS (Row Level Security)
-- ============================================================
ALTER TABLE public.carrito_items ENABLE ROW LEVEL SECURITY;

-- Solo el comprador puede ver sus items
CREATE POLICY "buyers_view_own_cart" ON public.carrito_items
  FOR SELECT USING (auth.uid() = buyer_id);

-- Solo el comprador puede insertar en su carrito
CREATE POLICY "buyers_insert_own_cart" ON public.carrito_items
  FOR INSERT WITH CHECK (auth.uid() = buyer_id);

-- Solo el comprador puede actualizar sus items
CREATE POLICY "buyers_update_own_cart" ON public.carrito_items
  FOR UPDATE USING (auth.uid() = buyer_id);

-- Solo el comprador puede eliminar sus items
CREATE POLICY "buyers_delete_own_cart" ON public.carrito_items
  FOR DELETE USING (auth.uid() = buyer_id);

-- ============================================================
-- 4. TRIGGER para updated_at
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_carrito_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS on_carrito_updated ON public.carrito_items;
CREATE TRIGGER on_carrito_updated
  BEFORE UPDATE ON public.carrito_items
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_carrito_updated_at();

COMMIT;
