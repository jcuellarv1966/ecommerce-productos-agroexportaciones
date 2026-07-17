# E-commerce Productos Agroexportaciones - Ancash

Plataforma B2B de comercio electrónico para agroexportaciones del departamento de Ancash, Perú. Conecta productores agrícolas locales con compradores nacionales e internacionales.

## Características Principales

- **Catálogo de productos** con fichas técnicas de exportación (variedad, calibre, empaque, temperatura, vida útil)
- **Sistema de cotizaciones** B2B con gestión de estados
- **Carrito de compras** y checkout con pagos integrados
- **Pagos internacionales** (Stripe - USD) y **nacionales** (Culqi - PEN/USD)
- **Generación de documentos** de exportación (Factura Comercial, Packing List) en PDF
- **Panel de administración** con dashboard y estadísticas
- **Directorio de productores** con verificación y certificaciones
- **Noticias y eventos** del sector agroexportador
- **Dashboard con datos SUNAT** de exportaciones reales

## Tecnologías

| Capa | Tecnología |
|------|------------|
| Frontend | React 19, Vite 6, Tailwind CSS 3 |
| Backend | Node.js, Express 5 |
| Base de datos | PostgreSQL (Supabase) |
| Autenticación | Supabase Auth |
| Almacenamiento | Supabase Storage + Cloudinary |
| Pagos | Stripe (internacional) + Culqi (nacional) |
| Documentos | PDFKit |
| Despliegue | Docker + Nginx |

## Estructura del Proyecto

```
├── client/                 # Frontend principal (React + Vite)
│   ├── src/
│   │   ├── backend/        # Servicios de capa de datos (18 servicios)
│   │   ├── components/     # Componentes UI reutilizables
│   │   ├── context/        # AuthContext, CartContext, NotificationContext
│   │   ├── hooks/          # useStripe, useCulqi, useRealtimeNotifications
│   │   ├── pages/          # 30 páginas (Catálogo, Checkout, Admin, etc.)
│   │   └── utils/          # Utilidades (formato, exportación, imágenes)
│   └── certifications/     # PDFs de certificaciones de productos
├── admin/                  # Panel de administración (React independiente)
├── api/                    # Backend Express (Node.js)
│   └── server.js           # Servidor principal
├── db/                     # Base de datos
│   ├── supabase_schema.sql # Schema principal
│   ├── migrations/         # 100+ migraciones SQL
│   ├── seeds/              # Datos iniciales
│   └── scripts/            # Scripts ETL y utilitarios
├── documents/              # Documentación legal/regulatoria
├── scripts/                # Scripts utilitarios (57 archivos)
├── supabase/               # Configuración Supabase
│   ├── functions/          # Edge Functions
│   └── migrations/
├── Dockerfile              # Multi-stage build (frontend + API)
├── Dockerfile.api          # Build solo API
└── nginx.conf              # Reverse proxy
```

## Requisitos Previos

- Node.js 20+ (recomendado: 22)
- npm o pnpm
- Supabase (self-hosted o cloud)
- Cuenta de Stripe (para pagos internacionales)
- Cuenta de Culqi (para pagos nacionales)
- Cuenta de Cloudinary (para imágenes)

## Instalación

1. **Clonar el repositorio:**
   ```bash
   git clone <repository-url>
   cd ecommerce-productos-agroexportaciones
   ```

2. **Instalar dependencias:**
   ```bash
   npm install
   ```

3. **Configurar variables de entorno:**
   ```bash
   cp .env.example .env
   ```
   Editar `.env` con tus credenciales:
   - `SUPABASE_URL` - URL de tu instancia Supabase
   - `SUPABASE_SERVICE_ROLE_KEY` - Service Role Key de Supabase
   - `VITE_SUPABASE_ANON_KEY` - Anonymous Key de Supabase
   - `STRIPE_SECRET_KEY` - Secret Key de Stripe
   - `VITE_STRIPE_PUBLISHABLE_KEY` - Publishable Key de Stripe
   - `CULQI_SECRET_KEY` - Secret Key de Culqi
   - `VITE_CULQI_PUBLIC_KEY` - Public Key de Culqi
   - `VITE_CLOUDINARY_CLOUD_NAME` - Cloud Name de Cloudinary
   - `VITE_CLOUDINARY_UPLOAD_PRESET` - Upload Preset de Cloudinary

4. **Ejecutar migraciones de base de datos:**
   - Abrir el SQL Editor de Supabase
   - Ejecutar `db/supabase_schema.sql` (schema inicial)
   - Ejecutar las migraciones en orden: `db/migrations/101_*.sql` hasta `db/migrations/109_*.sql`

5. **Ejecutar seeds iniciales:**
   ```bash
   # Ejecutar cada archivo seed en orden
   psql -f db/seeds/01_profiles.sql
   psql -f db/seeds/02_producers.sql
   # ... etc
   ```

## Desarrollo

**Iniciar en modo desarrollo:**
```bash
# Frontend (puerto 5173)
npm run dev

# Backend API (puerto 3001)
npm run dev:api

# Ambos simultáneamente
npm run dev:all
```

**Build de producción:**
```bash
npm run build
```

**Preview del build:**
```bash
npm run preview
```

## Scripts Disponibles

| Script | Descripción |
|--------|-------------|
| `npm run dev` | Iniciar servidor de desarrollo Vite |
| `npm run dev:api` | Iniciar servidor API Express |
| `npm run dev:all` | Iniciar frontend + backend |
| `npm run build` | Build de producción |
| `npm run lint` | Ejecutar ESLint |
| `npm run preview` | Preview del build |
| `npm run etl:sunat` | ETL datos SUNAT |
| `npm run etl:transactions` | ETL transacciones |

## Despliegue con Docker

**Build y ejecutar:**
```bash
docker-compose up -d
```

**O usar los Dockerfiles individuales:**
```bash
# Frontend + API
docker build -t agro-ecommerce .

# Solo API
docker build -f Dockerfile.api -t agro-api .
```

## Base de Datos

### Tablas Principales

- `profiles` - Perfiles de usuarios (admin, producer, buyer)
- `producers` - Productores agrícolas con datos de finca
- `certifications` - Catálogo de certificaciones (Global GAP, SENASA, Orgánico, etc.)
- `products` - Productos de exportación con ficha técnica
- `product_images` - Galería de imágenes por producto
- `product_certifications` - Relación producto-certificación
- `inquiries` - Solicitudes de cotización B2B
- `orders` - Órdenes de compra
- `order_items` - Detalles de órdenes
- `payments` - Registro de pagos
- `sunat_export_stats` - Estadísticas de exportación SUNAT

### Seguridad (RLS)

Todas las tablas tienen Row Level Security habilitado con políticas para:
- Lectura pública de catálogos (productos activos, productores verificados)
- Productores solo editan sus propios datos
- Compradores solo ven sus propias solicitudes
- Admins tienen acceso total

## API Endpoints

| Endpoint | Método | Descripción |
|----------|--------|-------------|
| `/api/stripe-payment/create-intent` | POST | Crear PaymentIntent de Stripe |
| `/api/stripe-payment/confirm` | POST | Confirmar pago Stripe |
| `/api/culqi-payment/charge` | POST | Procesar cargo con Culqi |
| `/api/generate-document` | POST | Generar PDF (Factura/Packing List) |

## Variables de Entorno

| Variable | Descripción | Requerida |
|----------|-------------|-----------|
| `SUPABASE_URL` | URL de instancia Supabase | Sí |
| `SUPABASE_SERVICE_ROLE_KEY` | Service Role Key | Sí |
| `VITE_SUPABASE_ANON_KEY` | Anonymous Key | Sí |
| `STRIPE_SECRET_KEY` | Secret Key de Stripe | Sí |
| `VITE_STRIPE_PUBLISHABLE_KEY` | Publishable Key de Stripe | Sí |
| `CULQI_SECRET_KEY` | Secret Key de Culqi | Sí |
| `VITE_CULQI_PUBLIC_KEY` | Public Key de Culqi | Sí |
| `VITE_CLOUDINARY_CLOUD_NAME` | Cloud Name de Cloudinary | Sí |
| `VITE_CLOUDINARY_UPLOAD_PRESET` | Upload Preset de Cloudinary | Sí |
| `PORT` | Puerto del servidor API (default: 3001) | No |

## Licencia

Proyecto privado - Todos los derechos reservados.
