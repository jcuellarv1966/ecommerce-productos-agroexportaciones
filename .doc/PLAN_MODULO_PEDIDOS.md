# Plan de Implementación: Módulo de Pedidos & Exportación

## 1. DIAGNÓSTICO — Estado Actual

### Lo que ya existe
| Componente | Estado | Detalle |
|---|---|---|
| **Carrito (cart)** | ✅ Implementado | `CartContext` + `carrito_items` table + `CartPage`, multi-producer, Incoterm por item |
| **Incoterms** | ✅ Implementado | 10 Incoterms definidos en `cartService.js` + `IncotermSelector` + documentos por término |
| **Inquiries (cotizaciones simples)** | ✅ Implementado | `inquiryService.js` + `QuoteModal` + `inquiries` table |
| **Tablas legado (orders/order_items)** | ⚠️ Existen pero son SERIAL | Migrations 001-006, no integradas con UUID del resto del sistema |
| **Pagos (payments)** | ⚠️ Solo tabla | `payments` table existe (SERIAL), sin integración Stripe/Culqi |
| **Documentos exportación** | ⚠️ Solo tabla | `export_documents` table existe, sin generación de PDF |
| **Checkout** | ❌ No existe | `CartPage` guarda en localStorage y redirige a `/checkout` (ruta no definida) |
| **Pasarela de pago** | ❌ No integrada | Sin SDKs de Stripe ni Culqi en `package.json` |
| **Notificaciones Realtime** | ❌ No implementadas | `@supabase/realtime-js` está en dependencias pero sin uso |
| **Órdenes como flujo B2B** | ❌ No implementado | No hay flujo cotización → respuesta → aprobación |

### Brechas clave
1. **Las tablas `orders`, `order_items`, `quotes`, `payments`, `export_documents` usan `SERIAL`** — incompatibles con el esquema UUID del resto de la app
2. **No existe backend propio** — todo es cliente directo a Supabase; Stripe/Culqi requieren endpoints seguros (Edge Functions o backend)
3. **Sin Edge Functions** — necesarias para procesar pagos de forma segura (secret keys)
4. **Sin generación de PDF** — `pdfkit` está en devDependencies pero sin uso

---

## 2. ARQUITECTURA PROPUESTA

```
┌─────────────────────────────────────────────────┐
│                 FRONTEND (React)                  │
│  CartPage → CheckoutPage → PaymentPage            │
│  MyOrdersPage / QuoteDetailPage                    │
│  ExportDocumentsPage                               │
│  CartContext + NotificationsContext (Realtime)     │
└──────────────────────┬──────────────────────────┘
                       │ Supabase SDK
┌──────────────────────▼──────────────────────────┐
│              SUPABASE (self-hosted)               │
│  ┌───────────┐  ┌──────────┐  ┌──────────────┐  │
│  │ PostgreSQL │  │ Realtime │  │ Edge Functions│  │
│  │ (nuevas    │  │ (broadcast│  │ - stripe-webhook │
│  │  tablas)   │  │  notif.) │  │ - culgi-webhook  │
│  └───────────┘  └──────────┘  │ - generate-doc │  │
│                                └──────────────┘  │
└──────────────────────┬──────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────┐
│            PASARELAS DE PAGO                      │
│  Stripe (USD/internacional)                       │
│  Culqi (PEN/nacional Perú)                        │
└─────────────────────────────────────────────────┘
```

---

## 3. PLAN DE IMPLEMENTACIÓN POR FASES

### FASE 1: Migración de Esquema BD (SQL)

**Objetivo:** Reemplazar tablas legado SERIAL con tablas UUID, agregar nuevos campos.

#### Nueva migración: `101_create_orders_modern.sql`

```sql
-- ============================================================
-- MIGRACIÓN 101: Tablas modernas de Órdenes y Exportación
-- Reemplaza migrations 001-006 (legacy SERIAL) con esquema UUID
-- ============================================================

-- ENUM: order_status
CREATE TYPE order_status AS ENUM (
  'cart', 'quote_requested', 'quote_sent', 'quote_accepted',
  'quote_declined', 'payment_pending', 'payment_completed',
  'documentation', 'shipped', 'delivered', 'cancelled'
);

-- ENUM: payment_provider
CREATE TYPE payment_provider AS ENUM ('stripe', 'culqi');

-- ENUM: payment_status
CREATE TYPE payment_status AS ENUM ('pending', 'processing', 'succeeded', 'failed', 'refunded');

-- 1. orders
CREATE TABLE public.orders (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  buyer_id        UUID NOT NULL REFERENCES public.profiles(id),
  status          order_status NOT NULL DEFAULT 'quote_requested',
  currency        TEXT NOT NULL DEFAULT 'USD',
  subtotal_usd    NUMERIC(12,2) NOT NULL DEFAULT 0,
  freight_usd     NUMERIC(12,2) DEFAULT 0,
  insurance_usd   NUMERIC(12,2) DEFAULT 0,
  total_usd       NUMERIC(12,2) NOT NULL DEFAULT 0,
  incoterm        TEXT NOT NULL DEFAULT 'FOB',
  incoterm_place  TEXT,
  destination_country  TEXT,
  destination_port     TEXT,
  shipping_notes       TEXT,
  payment_provider     payment_provider,
  paid_at         TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. order_items
CREATE TABLE public.order_items (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id      UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id    UUID NOT NULL REFERENCES public.products(id),
  producer_id   UUID NOT NULL REFERENCES public.producers(id),
  quantity_kg   NUMERIC(10,2) NOT NULL CHECK (quantity_kg > 0),
  unit_price_usd NUMERIC(10,4) NOT NULL CHECK (unit_price_usd >= 0),
  total_price_usd NUMERIC(12,2) GENERATED ALWAYS AS (quantity_kg * unit_price_usd) STORED,
  incoterm      TEXT NOT NULL DEFAULT 'FOB',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. quotes (Nueva versión: cotización → respuesta → aprobación)
CREATE TABLE public.quotes (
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

-- 4. payments (versión moderna UUID)
CREATE TABLE public.payments (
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

-- 5. export_documents (versión moderna UUID)
CREATE TABLE public.export_documents (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id      UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  doc_type      TEXT NOT NULL CHECK (doc_type IN (
                  'commercial_invoice','packing_list','certificate_of_origin',
                  'phytosanitary_cert','insurance_cert','bill_of_lading',
                  'export_declaration','customs_form'
                )),
  doc_number    TEXT,
  file_url      TEXT,
  file_data     JSONB,          -- Datos estructurados para generar PDF
  status        TEXT NOT NULL DEFAULT 'pending'
                  CHECK (status IN ('pending','generated','sent','verified')),
  generated_at  TIMESTAMPTZ,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. notifications (Tabla de notificaciones persistidas)
CREATE TABLE public.notifications (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id       UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title         TEXT NOT NULL,
  body          TEXT,
  type          TEXT NOT NULL DEFAULT 'info'
                  CHECK (type IN ('info','success','warning','error')),
  reference_type TEXT,           -- 'order','quote','payment','document'
  reference_id   UUID,
  is_read       BOOLEAN NOT NULL DEFAULT FALSE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. carrito_items: agregar columna order_id opcional
ALTER TABLE public.carrito_items ADD COLUMN IF NOT EXISTS order_id UUID REFERENCES public.orders(id);
ALTER TABLE public.carrito_items ADD COLUMN IF NOT EXISTS destination_country TEXT;
ALTER TABLE public.carrito_items ADD COLUMN IF NOT EXISTS destination_port TEXT;
ALTER TABLE public.carrito_items ADD COLUMN IF NOT EXISTS freight_estimate NUMERIC(12,2);
ALTER TABLE public.carrito_items ADD COLUMN IF NOT EXISTS insurance_estimate NUMERIC(12,2);

-- Índices
CREATE INDEX idx_orders_buyer ON public.orders(buyer_id);
CREATE INDEX idx_orders_status ON public.orders(status);
CREATE INDEX idx_order_items_order ON public.order_items(order_id);
CREATE INDEX idx_quotes_order ON public.quotes(order_id);
CREATE INDEX idx_payments_order ON public.payments(order_id);
CREATE INDEX idx_export_documents_order ON public.export_documents(order_id);
CREATE INDEX idx_notifications_user ON public.notifications(user_id, is_read);

-- RLS: orders
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "orders_select_own" ON public.orders FOR SELECT USING (
  buyer_id = auth.uid() OR
  EXISTS (SELECT 1 FROM public.order_items oi
          JOIN public.producers p ON p.id = oi.producer_id
          WHERE oi.order_id = id AND p.profile_id = auth.uid()) OR
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "orders_insert_buyer" ON public.orders FOR INSERT WITH CHECK (
  buyer_id = auth.uid()
);
CREATE POLICY "orders_update_own" ON public.orders FOR UPDATE USING (
  buyer_id = auth.uid() OR
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- RLS: order_items
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "order_items_select_own" ON public.order_items FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.orders WHERE id = order_id AND buyer_id = auth.uid()) OR
  producer_id IN (SELECT id FROM public.producers WHERE profile_id = auth.uid()) OR
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- RLS: quotes
ALTER TABLE public.quotes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "quotes_select_own" ON public.quotes FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.orders WHERE id = order_id AND buyer_id = auth.uid()) OR
  producer_id IN (SELECT id FROM public.producers WHERE profile_id = auth.uid()) OR
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "quotes_insert_producer" ON public.quotes FOR INSERT WITH CHECK (
  producer_id IN (SELECT id FROM public.producers WHERE profile_id = auth.uid())
);
CREATE POLICY "quotes_update_producer" ON public.quotes FOR UPDATE USING (
  producer_id IN (SELECT id FROM public.producers WHERE profile_id = auth.uid())
);

-- RLS: payments
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "payments_select_own" ON public.payments FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.orders WHERE id = order_id AND buyer_id = auth.uid()) OR
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- RLS: export_documents
ALTER TABLE public.export_documents ENABLE ROW LEVEL SECURITY;
CREATE POLICY "export_docs_select_own" ON public.export_documents FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.orders WHERE id = order_id AND buyer_id = auth.uid()) OR
  EXISTS (SELECT 1 FROM public.order_items oi
          JOIN public.producers p ON p.id = oi.producer_id
          WHERE oi.order_id = order_id AND p.profile_id = auth.uid()) OR
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- RLS: notifications
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "notifications_select_own" ON public.notifications FOR SELECT USING (
  user_id = auth.uid()
);
CREATE POLICY "notifications_update_own" ON public.notifications FOR UPDATE USING (
  user_id = auth.uid()
);
CREATE POLICY "notifications_insert_system" ON public.notifications FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Trigger actualización updated_at
CREATE TRIGGER trg_orders_updated_at BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER trg_payments_updated_at BEFORE UPDATE ON public.payments
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER trg_quotes_updated_at BEFORE UPDATE ON public.quotes
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER trg_export_docs_updated_at BEFORE UPDATE ON public.export_documents
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
```

#### Migración 102: Funciones de notificación Realtime

```sql
-- ============================================================
-- MIGRACIÓN 102: Notificaciones automáticas vía Realtime
-- ============================================================

-- Función: notificar cuando cambia estado de orden
CREATE OR REPLACE FUNCTION public.notify_order_change()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.notifications (user_id, title, body, type, reference_type, reference_id)
  VALUES (
    NEW.buyer_id,
    CASE NEW.status
      WHEN 'quote_sent' THEN 'Cotización recibida'
      WHEN 'quote_accepted' THEN 'Cotización aceptada'
      WHEN 'payment_completed' THEN 'Pago confirmado'
      WHEN 'shipped' THEN 'Pedido enviado'
      ELSE 'Estado de orden actualizado'
    END,
    'Tu orden ' || NEW.id || ' cambió a: ' || NEW.status,
    CASE
      WHEN NEW.status IN ('quote_sent', 'payment_completed') THEN 'success'
      WHEN NEW.status IN ('cancelled') THEN 'error'
      ELSE 'info'
    END,
    'order', NEW.id
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trg_notify_order_change
  AFTER UPDATE OF status ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.notify_order_change();

-- Función: notificar nueva cotización al comprador
CREATE OR REPLACE FUNCTION public.notify_new_quote()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.notifications (user_id, title, body, type, reference_type, reference_id)
  SELECT
    o.buyer_id,
    'Nueva cotización recibida',
    'Un productor ha respondido a tu solicitud de cotización',
    'success', 'quote', NEW.id
  FROM public.orders o WHERE o.id = NEW.order_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trg_notify_new_quote
  AFTER INSERT ON public.quotes
  FOR EACH ROW EXECUTE FUNCTION public.notify_new_quote();
```

---

### FASE 2: Backend Services (src/backend/)

**Archivos a crear:**

| Archivo | Propósito |
|---|---|
| `src/backend/orderService.js` | CRUD de órdenes, transición de estados |
| `src/backend/quoteService.js` | Cotizaciones: solicitar, responder, aceptar/rechazar |
| `src/backend/paymentService.js` | Integración Stripe + Culqi |
| `src/backend/documentService.js` | Generación de documentos exportación |
| `src/backend/notificationService.js` | Marcar leídas, obtener notificaciones |
| `src/backend/index.js` | Actualizar barrel exports |

#### `orderService.js` — Lógica de negocio

```
createOrder(buyerId, cartItems, shippingInfo) → order
  - Calcula total según incoterm (FOB = subtotal, CIF = subtotal + freight + insurance)
  - Crea order_items desde carrito
  - Limpia carrito del comprador
  - Retorna order con items

getMyOrders(userId) → orders[]
  - Lista órdenes del comprador con items y quotes

getMyProducerOrders(producerId) → orders[]
  - Para productores: órdenes que contienen sus productos

updateOrderStatus(orderId, status) → order
  - Transiciones válidas: cart→quote_requested, quote_accepted→payment_pending, etc.

calculateTotals(items, incoterm, destination)
  - FOB: subtotal
  - CFR: subtotal + freight estimado
  - CIF: subtotal + freight + insurance
  - DDP: subtotal + freight + insurance + aranceles estimados
```

#### `quoteService.js` — Flujo cotización

```
requestQuote(orderId, buyerId) → quote
  - Crea solicitud de cotización (status: pending)

respondToQuote(orderId, producerId, amount, validUntil, notes) → quote
  - Productor responde con precio y vigencia
  - Actualiza order.status → 'quote_sent'

acceptQuote(quoteId, buyerId) → quote
  - Comprador acepta cotización
  - Actualiza order.status → 'quote_accepted'
  - Crea registro payment pendiente

declineQuote(quoteId, buyerId) → quote
  - Comprador rechaza
  - order.status → 'quote_requested' (para nueva cotización)
```

#### `paymentService.js` — Pasarelas

```
initStripePayment(orderId, buyerId) → clientSecret
  - Crea PaymentIntent en Stripe API via Edge Function
  - Registra payment pendiente en BD
  - Retorna client_secret para Payment Element

confirmStripePayment(orderId, paymentIntentId) → payment
  - Verifica payment_intent.id via Edge Function
  - Actualiza payment y order.status

initCulqiPayment(orderId, buyerId) → { token, amount, currency }
  - Culqi es modal-side: el frontend tokeniza la tarjeta
  - El backend recibe token y crea cargo vía Edge Function
  - Retorna datos necesarios para modal Culqi

processCulqiCharge(orderId, culqiToken, amount) → payment
  - Llama a Edge Function que hace POST a api.culqi.com/v2/charges
  - Actualiza payment.status y order.status
```

---

### FASE 3: Edge Functions (Supabase)

Se requieren 3 Edge Functions para procesamiento seguro del lado del servidor:

#### `functions/stripe-payment/index.ts`
```
POST /stripe-payment/create-intent
  - Recibe: { orderId, amount, currency }
  - Crea PaymentIntent con Stripe SDK
  - Retorna: { clientSecret }

POST /stripe-payment/confirm
  - Recibe: { orderId, paymentIntentId }
  - Verifica PaymentIntent en Stripe
  - Actualiza payment y order en BD
  - Retorna: { success }
```

#### `functions/culqi-payment/index.ts`
```
POST /culqi-payment/charge
  - Recibe: { orderId, sourceId (token), amount, email }
  - Hace POST a api.culqi.com/v2/charges con private key
  - Actualiza payment y order en BD
  - Retorna: { id, status }
```

#### `functions/generate-document/index.ts`
```
POST /generate-document
  - Recibe: { orderId, docType }
  - Consulta datos de orden, items, productor
  - Genera PDF con pdfkit (factura comercial o packing list)
  - Sube PDF a Supabase Storage bucket 'export-documents'
  - Actualiza export_documents.file_url
  - Retorna: { url }
```

---

### FASE 4: Frontend — Nuevos Componentes y Páginas

#### 4.1 CheckoutPage (`src/pages/CheckoutPage.jsx`)
```
Ruta: /checkout
Flujo:
  1. Revisar items del carrito (agrupados por productor)
  2. Seleccionar Incoterm general (o mantener por-item)
  3. Ingresar datos de envío: país destino, puerto, notas
  4. Ver cálculo de totales según Incoterm (FOB/CFR/CIF/DDP)
  5. Confirmar y crear orden → redirige a /payment/:orderId
```

**Integración:**
- Leer carrito de `CartContext`
- `orderService.createOrder()` al confirmar
- Limpiar carrito post-creación

#### 4.2 PaymentPage (`src/pages/PaymentPage.jsx`)
```
Ruta: /payment/:orderId
Flujo:
  1. Mostrar resumen de orden y total
  2. Si buyer country ≠ Perú → Stripe Payment Element
  3. Si buyer country = Perú → Culqi Custom Checkout (con Yape)
  4. Post-pago exitoso → redirect a /orders/:orderId
```

**Stripe Integration:**
- Usar `@stripe/react-stripe-js` con `ElementsProvider`
- `@stripe/stripe-js` para `loadStripe()`
- `PaymentElement` para recolectar datos de tarjeta
- Stripe public key en `VITE_STRIPE_PUBLISHABLE_KEY`

**Culqi Integration:**
- Cargar script dinámico `https://js.culqi.com/checkout-js` vía hook `useCulqi`
- Modal Culqi Checkout Custom
- Tokenizar → enviar a Edge Function para cargo

#### 4.3 MyOrdersPage (`src/pages/MyOrdersPage.jsx`)
```
Ruta: /my-orders
Muestra: lista de órdenes del comprador actual
Cada orden: ID, fecha, estado, total, incoterm, productores
Acciones: Ver detalle, Ir a pagar (si pendiente)
```

#### 4.4 OrderDetailPage (`src/pages/OrderDetailPage.jsx`)
```
Ruta: /orders/:orderId
Muestra:
  - Resumen de orden con items por productor
  - Timeline de estados
  - Cotizaciones recibidas (por productor)
  - Botón: Aceptar cotización / Rechazar
  - Documentos de exportación generados (descargar PDF)
  - Estado del pago
```

#### 4.5 ProducerOrdersPage (`src/pages/ProducerOrdersPage.jsx`)
```
Ruta: /producer/orders (para rol producer)
Muestra: órdenes que contienen productos de este productor
Acciones: Responder cotización (monto, vigencia, notas)
```

#### 4.6 NotificationsDropdown (`src/components/NotificationsDropdown.jsx`)
```
Integrado en Navbar
Muestra: últimas 5 notificaciones no leídas
Conexión Realtime: suscripción a tabla notifications del usuario
Indicador de badge con count no leídas
Marcar como leídas al hacer clic
```

#### 4.7 DocumentViewer (`src/components/ExportDocumentViewer.jsx`)
```
Visualiza/descarga documentos de exportación
PDF embebido o link de descarga desde Supabase Storage
```

### Componentes compartidos nuevos:
| Componente | Ruta |
|---|---|
| `OrderTimeline.jsx` | `src/components/orders/` |
| `QuoteCard.jsx` | `src/components/orders/` |
| `PaymentMethodSelector.jsx` | `src/components/orders/` |
| `DocumentChecklist.jsx` | `src/components/orders/` |
| `ShippingForm.jsx` | `src/components/orders/` |

---

### FASE 5: Hooks Personalizados

#### `useRealtimeNotifications.js`
```js
- Se suscribe a canal 'notifications:{userId}' vía Supabase Realtime
- Escucha eventos broadcast desde BD (vía trigger notify_order_change)
- Mantiene estado local de notificaciones no leídas
- Cleanup al desmontar
```

#### `useCulqi.js`
```js
- Carga dinámicamente script Culqi JS
- Expone función `openCulqiCheckout(config, onToken, onError)`
- Maneja ciclo de vida del modal
```

#### `useStripe.js`
```js
- Inicializa Stripe con publishable key desde env
- Wrapper sobre @stripe/react-stripe-js ElementsProvider
- Apoyo para crear PaymentIntent via Edge Function
```

---

### FASE 6: Contextos

#### `NotificationContext.jsx`
```js
Provider que:
  - Mantiene lista de notificaciones
  - Usa useRealtimeNotifications hook
  - Expone: notifications, unreadCount, markAsRead, markAllAsRead
  - Persiste conteo no leídas en localStorage
```

---

### FASE 7: Configuración y Dependencias

#### package.json — Nuevas dependencias
```json
"dependencies": {
  "@stripe/react-stripe-js": "^6.7.0",
  "@stripe/stripe-js": "^6.0.0",
  // @supabase/realtime-js y @supabase/supabase-js ya existentes
}
```

#### .env — Nuevas variables
```env
# Stripe (Internacional)
VITE_STRIPE_PUBLISHABLE_KEY=pk_live_xxx
STRIPE_SECRET_KEY=sk_live_xxx

# Culqi (Nacional Perú)
VITE_CULQI_PUBLIC_KEY=pk_live_xxx
CULQI_SECRET_KEY=sk_live_xxx

# Supabase Edge Functions URL
VITE_SUPABASE_FUNCTIONS_URL=https://ecommerceproductosagropecuarios-supabase-85e154-62-72-8-25.sslip.io/functions/v1
```

#### Supabase Storage — Nuevo bucket
```
Bucket: export-documents (público solo para owner/admin)
```

#### Supabase Realtime — Publicación
```sql
-- Habilitar Realtime para tabla notifications
-- Ejecutar en SQL Editor de Supabase:
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;

-- Para broadcast de cambios de orden via trigger (ya cubierto en Fase 1)
```

---

### FASE 8: Navegación (App.jsx)

**Nuevas rutas a agregar:**
```jsx
<Route path="checkout" element={<CheckoutPage />} />
<Route path="payment/:orderId" element={<PaymentPage />} />
<Route path="my-orders" element={<MyOrdersPage />} />
<Route path="orders/:orderId" element={<OrderDetailPage />} />
<Route path="producer/orders" element={<ProducerOrdersPage />} />
<Route path="producer/orders/:orderId" element={<ProducerOrderDetailPage />} />
```

**Actualizar Navbar:**
- Agregar "Mis Órdenes" cuando user.role = 'buyer'
- Agregar "Pedidos Recibidos" cuando user.role = 'producer'
- Badge de notificaciones en ícono de campana

---

## 4. FLUJO COMPLETO DE USUARIO (BUYER)

```
1. Catálogo → Agregar productos al carrito (con Incoterm por item)
2. CartPage → Revisar items, cantidades, Incoterms
3. Click "Solicitar Cotización" (requiere login)
4. CheckoutPage → Formulario de envío: país, puerto, notas
5. Confirmar → Se crea ORDER (status: quote_requested)
   - Se envía notificación al productor vía Realtime
6. (Productor) ProducerOrdersPage → Ve la orden
7. (Productor) Click "Responder Cotización" → QuoteForm
   - Ingresa monto USD, validez, notas
   - ORDER.status → quote_sent
   - NOTIFICATION al comprador
8. Comprador OrderDetailPage → Ve cotización recibida
9. Comprador → Acepta cotización
   - ORDER.status → quote_accepted
10. PaymentPage → Elige Stripe (USD/intl) o Culqi (PEN/nac)
11. Pago exitoso → ORDER.status → payment_completed
    - NOTIFICATION al productor
12. Generación automática de docs de exportación
13. (Admin/Productor) Sube documentos a export_documents
14. Comprador descarga documentos desde OrderDetailPage
15. Seguimiento: shipped → delivered
```

---

## 5. ESTRUCTURA DE ARCHIVOS A CREAR/MODIFICAR

### CREAR (18 archivos)

```
db/migrations/101_create_orders_modern.sql
db/migrations/102_create_notification_triggers.sql

src/backend/orderService.js
src/backend/quoteService.js
src/backend/paymentService.js
src/backend/notificationService.js

src/pages/CheckoutPage.jsx
src/pages/PaymentPage.jsx
src/pages/MyOrdersPage.jsx
src/pages/OrderDetailPage.jsx
src/pages/ProducerOrdersPage.jsx
src/pages/ProducerOrderDetailPage.jsx

src/hooks/useRealtimeNotifications.js
src/hooks/useCulqi.js
src/context/NotificationContext.jsx

src/components/orders/OrderTimeline.jsx
src/components/orders/QuoteCard.jsx
src/components/orders/PaymentMethodSelector.jsx
src/components/orders/ShippingForm.jsx
src/components/orders/DocumentChecklist.jsx
```

### MODIFICAR (7 archivos)

```
src/backend/index.js              → Agregar exports nuevos
src/App.jsx                       → Nuevas rutas
src/context/CartContext.jsx       → Agregar campos: destination, freight_estimate
src/components/Navbar.jsx         → Enlace Mis Órdenes, badge notificaciones
src/main.jsx                      → Envolver con NotificationProvider
src/services/cartService.js       → Agregar funciones de estimación flete/seguro
.env.example                      → Nuevas variables
package.json                      → @stripe/react-stripe-js, @stripe/stripe-js
```

---

## 6. DEPENDENCIAS EXTERNAS A INVESTIGAR/CONFIGURAR

| Servicio | Cuentas Requeridas | Costo |
|---|---|---|
| **Stripe** | Stripe account (activada) | 2.9% + $0.30 por transacción internacional |
| **Culqi** | Comercio Culqi (afiliarse) | 3.49% + S/0.50 por transacción nacional |
| **Supabase Edge Functions** | Ya configurado (self-hosted VPS) | Sin costo adicional |
| **PDF generation** | pdfkit (ya en devDependencies) | Gratuito |

---

## 7. PRIORIZACIÓN Y ESTIMACIÓN

| Fase | Archivos | Días estimados | Prioridad |
|---|---|---|---|
| **F1:** Migración BD (SQL) | 2 SQL files | 1 día | 🔴 Alta |
| **F2:** Backend Services | 4 JS files | 2 días | 🔴 Alta |
| **F3:** Edge Functions | 3 TS files | 2 días | 🔴 Alta |
| **F4a:** CheckoutPage | 1 page + ShippingForm | 1.5 días | 🔴 Alta |
| **F4b:** PaymentPage | 1 page + hooks | 2 días | 🔴 Alta |
| **F4c:** MyOrders + OrderDetail | 2 pages + componentes | 2 días | 🟡 Media |
| **F4d:** ProducerOrders | 2 pages + QuoteCard | 1.5 días | 🟡 Media |
| **F5:** Hooks (Realtime, Culqi) | 2 hooks | 1 día | 🟡 Media |
| **F6:** NotificationContext | 1 context | 1 día | 🟡 Media |
| **F7:** Config/Integración | múltiples | 1 día | 🔴 Alta |
| **F8:** Navegación + Navbar | App.jsx, Navbar | 0.5 días | 🟡 Media |
| **TOTAL ESTIMADO** | **~30 archivos** | **~15 días** | |

---

## 8. RIESGOS Y MITIGACIONES

| Riesgo | Mitigación |
|---|---|
| Stripe no soporta bien pagos B2B agrícolas desde Perú | Stripe procesa USD internacional sin problema; para PEN se usa Culqi como complemento |
| Edge Functions no funcionan en Supabase self-hosted | Alternativa: crear backend mínimo con Express en VPS junto a Supabase |
| pdfkit en frontend (no es ideal generar PDFs en cliente) | Edge Function `generate-document` corre en servidor Node; alternativa: usar `html2pdf.js` en cliente para documentos simples |
| WebSocket de Realtime bloqueado por proxy/Nginx | Verificar configuración Nginx para soporte WebSocket (ya existe `nginx.conf`) |
| Culqi requiere HTTPS en producción | Ya se usa HTTPS en producción con Nginx |

---

## 9. PRÓXIMOS PASOS INMEDIATOS

1. ✅ **Ejecutar migración SQL** `101_create_orders_modern.sql` en la base de datos
2. ✅ **Ejecutar migración SQL** `102_create_notification_triggers.sql`
3. ✅ **Instalar dependencias**: `npm install @stripe/react-stripe-js @stripe/stripe-js`
4. ✅ **Crear Edge Functions** de Stripe y Culqi
5. ✅ **Crear archivos backend** (orderService, quoteService, paymentService, etc.)
6. ✅ **Crear CheckoutPage** y conectar con CartContext
7. ✅ **Crear PaymentPage** con Stripe/Culqi selector
8. ✅ **Crear páginas de listado/detalle de órdenes**
9. ✅ **Implementar NotificationContext** y suscripción Realtime
10. ✅ **Actualizar navegación y probar flujo completo**
