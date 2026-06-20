-- ============================================================
-- SCRIPT DE BASE DE DATOS - AGROANCASH EXPORTACIONES
-- Plataforma E-commerce Agrícola - Departamento de Ancash, Perú
-- Motor: PostgreSQL (Supabase)
-- ============================================================


-- ============================================================
-- PASO 1: EXTENSIONES NECESARIAS
-- ============================================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";      -- Generación de UUIDs
CREATE EXTENSION IF NOT EXISTS "pg_trgm";        -- Búsqueda de texto avanzada


-- ============================================================
-- PASO 2: TIPOS ENUMERADOS (ENUMS)
-- Definen los valores permitidos para ciertos campos.
-- ============================================================

-- Roles posibles de un usuario en la plataforma
CREATE TYPE user_role AS ENUM ('admin', 'producer', 'buyer');

-- Estado de una solicitud de cotización
CREATE TYPE inquiry_status AS ENUM ('pending', 'reviewed', 'quoted', 'closed', 'rejected');

-- Categorías de productos agrícolas disponibles
CREATE TYPE product_category AS ENUM ('frutas', 'hortalizas', 'granos', 'tuberculos', 'otros');

-- Valles y zonas productoras de Ancash
CREATE TYPE ancash_zone AS ENUM (
  'callejon_de_huaylas',
  'santa',
  'casma',
  'huarmey',
  'recuay',
  'sihuas',
  'corongo',
  'marañon'
);


-- ============================================================
-- PASO 3: TABLA DE PERFILES DE USUARIO
-- Extiende la tabla auth.users de Supabase con datos adicionales.
-- ============================================================
CREATE TABLE public.profiles (
  id            UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role          user_role NOT NULL DEFAULT 'buyer',
  full_name     TEXT NOT NULL,
  company_name  TEXT,                       -- Nombre de la empresa (importadora o productora)
  country       TEXT,                       -- País de origen (para compradores internacionales)
  phone         TEXT,
  avatar_url    TEXT,                       -- URL de imagen de perfil en Supabase Storage
  bio           TEXT,                       -- Descripción breve del productor o empresa
  is_verified   BOOLEAN NOT NULL DEFAULT FALSE,  -- Verificado por el administrador
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.profiles IS 'Perfiles extendidos de usuarios: administradores, productores y compradores.';


-- ============================================================
-- PASO 4: TABLA DE PRODUCTORES
-- Información específica de cada productor agrícola de Ancash.
-- ============================================================
CREATE TABLE public.producers (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id      UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  farm_name       TEXT NOT NULL,                -- Nombre del fundo / chacra
  zone            ancash_zone NOT NULL,          -- Zona de Ancash
  address         TEXT,                          -- Dirección detallada
  hectares        NUMERIC(8, 2),                 -- Área total en hectáreas
  founded_year    SMALLINT,                      -- Año de inicio de operaciones
  logo_url        TEXT,                          -- Logo del productor en Storage
  banner_url      TEXT,                          -- Imagen de portada del productor
  export_since    SMALLINT,                      -- Año desde que exporta
  social_media    JSONB DEFAULT '{}',            -- {"instagram": "...", "facebook": "..."}
  is_active       BOOLEAN NOT NULL DEFAULT TRUE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.producers IS 'Datos específicos de los productores agrícolas del departamento de Ancash.';


-- ============================================================
-- PASO 5: TABLA DE CERTIFICACIONES
-- Catálogo maestro de certificaciones de exportación disponibles.
-- ============================================================
CREATE TABLE public.certifications (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        TEXT NOT NULL UNIQUE,    -- Ej: "Global GAP", "SENASA", "Orgánico", "Fair Trade"
  description TEXT,
  logo_url    TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.certifications IS 'Catálogo de certificaciones internacionales de exportación.';

-- Datos iniciales de certificaciones frecuentes en exportación
INSERT INTO public.certifications (name, description) VALUES
  ('Global GAP', 'Certificación internacional de Buenas Prácticas Agrícolas.'),
  ('SENASA', 'Certificación fitosanitaria del Servicio Nacional de Sanidad Agraria del Perú.'),
  ('Orgánico (USDA)', 'Certificación orgánica reconocida por el mercado norteamericano.'),
  ('Orgánico (EU)', 'Certificación orgánica reconocida por la Unión Europea.'),
  ('Fair Trade', 'Certificación de Comercio Justo y prácticas laborales éticas.'),
  ('HACCP', 'Sistema de Análisis de Peligros y Puntos Críticos de Control.');


-- ============================================================
-- PASO 6: TABLA DE PRODUCTOS
-- El corazón del catálogo de exportación.
-- ============================================================
CREATE TABLE public.products (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  producer_id     UUID NOT NULL REFERENCES public.producers(id) ON DELETE CASCADE,
  name            TEXT NOT NULL,
  slug            TEXT NOT NULL UNIQUE,          -- URL amigable: "palta-hass-organica"
  category        product_category NOT NULL,
  variety         TEXT NOT NULL,                 -- Ej: "Hass", "Kent", "UC-157"
  description     TEXT,
  -- Ficha técnica de exportación
  caliber         TEXT,                          -- Ej: "12-14-16", "Jumbo"
  packaging       TEXT,                          -- Ej: "Caja cartón 4kg neto"
  min_order_kg    NUMERIC(10, 2),                -- Pedido mínimo en kilogramos
  price_usd_kg    NUMERIC(10, 4),                -- Precio referencial USD/kg (puede ser nulo)
  -- Disponibilidad estacional
  season_start    SMALLINT,                      -- Mes de inicio de temporada (1-12)
  season_end      SMALLINT,                      -- Mes de fin de temporada (1-12)
  -- Logística y conservación
  storage_temp_c  NUMERIC(4, 1),                 -- Temperatura de conservación en °C
  shelf_life_days SMALLINT,                      -- Vida útil en días post-cosecha
  -- Estado y visibilidad
  is_featured     BOOLEAN NOT NULL DEFAULT FALSE, -- Aparece en la sección destacada del Home
  is_active       BOOLEAN NOT NULL DEFAULT TRUE,  -- Visible en el catálogo público
  -- Metadatos
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.products IS 'Catálogo de productos agrícolas de exportación con ficha técnica completa.';

-- Índice para búsqueda de texto en el catálogo
CREATE INDEX idx_products_search ON public.products USING GIN (to_tsvector('spanish', name || ' ' || COALESCE(variety, '') || ' ' || COALESCE(description, '')));
CREATE INDEX idx_products_category ON public.products (category);
CREATE INDEX idx_products_producer ON public.products (producer_id);
CREATE INDEX idx_products_featured ON public.products (is_featured) WHERE is_featured = TRUE;


-- ============================================================
-- PASO 7: TABLA DE IMÁGENES DE PRODUCTOS (relación 1:N)
-- Un producto puede tener múltiples imágenes en la galería.
-- ============================================================
CREATE TABLE public.product_images (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id  UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  url         TEXT NOT NULL,             -- URL en Supabase Storage
  alt_text    TEXT,                      -- Texto alternativo para accesibilidad
  position    SMALLINT NOT NULL DEFAULT 0, -- Orden de visualización (0 = portada principal)
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.product_images IS 'Galería de imágenes por producto almacenadas en Supabase Storage.';
CREATE INDEX idx_product_images_product ON public.product_images (product_id, position);


-- ============================================================
-- PASO 8: TABLA DE RELACIÓN PRODUCTOS <-> CERTIFICACIONES (N:M)
-- Un producto puede tener varias certificaciones y viceversa.
-- ============================================================
CREATE TABLE public.product_certifications (
  product_id          UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  certification_id    UUID NOT NULL REFERENCES public.certifications(id) ON DELETE CASCADE,
  certificate_number  TEXT,              -- Número de certificado (opcional)
  expiry_date         DATE,              -- Fecha de vencimiento de la certificación
  PRIMARY KEY (product_id, certification_id)
);

COMMENT ON TABLE public.product_certifications IS 'Tabla intermedia que vincula productos con sus certificaciones de exportación.';


-- ============================================================
-- PASO 9: TABLA DE SOLICITUDES DE COTIZACIÓN (INQUIRIES)
-- Registra los contactos B2B entre compradores y productores.
-- ============================================================
CREATE TABLE public.inquiries (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id      UUID REFERENCES public.products(id) ON DELETE SET NULL,
  buyer_id        UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  -- Datos del comprador (por si no está registrado)
  contact_name    TEXT NOT NULL,
  contact_email   TEXT NOT NULL,
  contact_company TEXT,
  contact_country TEXT,
  contact_phone   TEXT,
  -- Detalles de la solicitud
  message         TEXT NOT NULL,
  quantity_kg     NUMERIC(12, 2),        -- Cantidad requerida en kg
  destination     TEXT,                  -- País/ciudad de destino
  -- Gestión interna
  status          inquiry_status NOT NULL DEFAULT 'pending',
  admin_notes     TEXT,                  -- Notas internas del administrador
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.inquiries IS 'Solicitudes de cotización B2B recibidas por la plataforma.';
CREATE INDEX idx_inquiries_status ON public.inquiries (status);
CREATE INDEX idx_inquiries_product ON public.inquiries (product_id);


-- ============================================================
-- PASO 10: FUNCIÓN PARA ACTUALIZAR updated_at AUTOMÁTICAMENTE
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Aplicar el trigger a todas las tablas con updated_at
CREATE TRIGGER trg_profiles_updated_at    BEFORE UPDATE ON public.profiles    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER trg_producers_updated_at   BEFORE UPDATE ON public.producers   FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER trg_products_updated_at    BEFORE UPDATE ON public.products    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER trg_inquiries_updated_at   BEFORE UPDATE ON public.inquiries   FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();


-- ============================================================
-- PASO 11: FUNCIÓN PARA CREAR PERFIL AUTOMÁTICAMENTE
-- Al registrarse un usuario en Supabase Auth, se crea su perfil.
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
    COALESCE((NEW.raw_user_meta_data->>'role')::user_role, 'buyer')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trg_on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();


-- ============================================================
-- PASO 12: ROW LEVEL SECURITY (RLS)
-- Políticas de seguridad a nivel de fila para cada tabla.
-- ============================================================

-- Habilitar RLS en todas las tablas públicas
ALTER TABLE public.profiles             ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.producers            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products             ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_certifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certifications       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inquiries            ENABLE ROW LEVEL SECURITY;

-- -------- POLÍTICAS: profiles --------

-- Cualquier usuario autenticado puede ver perfiles públicos
CREATE POLICY "profiles_select_public" ON public.profiles
  FOR SELECT USING (TRUE);

-- Un usuario solo puede editar su propio perfil
CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

-- Los admins pueden editar cualquier perfil
CREATE POLICY "profiles_update_admin" ON public.profiles
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Los admins pueden eliminar perfiles
CREATE POLICY "profiles_delete_admin" ON public.profiles
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Los admins pueden insertar perfiles
CREATE POLICY "profiles_insert_admin" ON public.profiles
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- -------- POLÍTICAS: producers --------

-- El catálogo de productores es visible para todos (público)
CREATE POLICY "producers_select_public" ON public.producers
  FOR SELECT USING (is_active = TRUE);

-- Un productor solo puede editar su propia información
CREATE POLICY "producers_update_own" ON public.producers
  FOR UPDATE USING (profile_id = auth.uid());

-- Solo admins pueden insertar o eliminar productores
CREATE POLICY "producers_insert_admin" ON public.producers
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- -------- POLÍTICAS: products --------

-- El catálogo de productos activos es público (sin autenticación)
CREATE POLICY "products_select_active" ON public.products
  FOR SELECT USING (is_active = TRUE);

-- Los admins pueden ver todos los productos
CREATE POLICY "products_select_admin" ON public.products
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Un productor puede insertar productos propios
CREATE POLICY "products_insert_producer" ON public.products
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.producers p
      JOIN public.profiles pr ON pr.id = p.profile_id
      WHERE p.id = producer_id AND pr.id = auth.uid() AND pr.role = 'producer'
    )
  );

-- Un productor solo puede editar sus propios productos
CREATE POLICY "products_update_own" ON public.products
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.producers p
      WHERE p.id = producer_id AND p.profile_id = auth.uid()
    )
  );

-- -------- POLÍTICAS: product_images --------

-- Imágenes son públicas si el producto está activo
CREATE POLICY "product_images_select_public" ON public.product_images
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.products WHERE id = product_id AND is_active = TRUE)
  );

-- Un productor puede gestionar las imágenes de sus propios productos
CREATE POLICY "product_images_manage_own" ON public.product_images
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.products prod
      JOIN public.producers p ON p.id = prod.producer_id
      WHERE prod.id = product_id AND p.profile_id = auth.uid()
    )
  );

-- -------- POLÍTICAS: certifications --------

-- Las certificaciones del catálogo son públicas
CREATE POLICY "certifications_select_public" ON public.certifications
  FOR SELECT USING (TRUE);

-- Solo admins pueden crear/editar certificaciones
CREATE POLICY "certifications_manage_admin" ON public.certifications
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- -------- POLÍTICAS: product_certifications --------

-- Son públicas (parte de la ficha técnica del producto)
CREATE POLICY "product_certifications_select_public" ON public.product_certifications
  FOR SELECT USING (TRUE);

-- Solo el productor dueño puede gestionar sus certificaciones
CREATE POLICY "product_certifications_manage_own" ON public.product_certifications
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.products prod
      JOIN public.producers p ON p.id = prod.producer_id
      WHERE prod.id = product_id AND p.profile_id = auth.uid()
    )
  );

-- -------- POLÍTICAS: inquiries --------

-- Cualquiera puede enviar una solicitud de cotización (INSERT)
CREATE POLICY "inquiries_insert_anyone" ON public.inquiries
  FOR INSERT WITH CHECK (TRUE);

-- Un comprador solo puede ver sus propias solicitudes
CREATE POLICY "inquiries_select_own" ON public.inquiries
  FOR SELECT USING (
    buyer_id = auth.uid() OR
    contact_email = (auth.jwt() ->> 'email')
  );

-- Los admins pueden ver y gestionar todas las solicitudes
CREATE POLICY "inquiries_select_admin" ON public.inquiries
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "inquiries_update_admin" ON public.inquiries
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Un productor puede ver las solicitudes de sus propios productos
CREATE POLICY "inquiries_select_producer" ON public.inquiries
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.products prod
      JOIN public.producers p ON p.id = prod.producer_id
      WHERE prod.id = product_id AND p.profile_id = auth.uid()
    )
  );


-- ============================================================
-- PASO 13: VISTAS ÚTILES
-- ============================================================

-- Vista del catálogo público: une producto, productor e imágenes principales
CREATE VIEW public.v_catalog AS
SELECT
  p.id,
  p.producer_id,
  p.slug,
  p.name,
  p.category,
  p.variety,
  p.description,
  p.caliber,
  p.packaging,
  p.min_order_kg,
  p.price_usd_kg,
  p.season_start,
  p.season_end,
  p.is_featured,
  -- Zona de origen del productor
  pr.zone,
  pr.farm_name,
  -- Imagen principal (posición 0)
  (SELECT pi.url FROM public.product_images pi WHERE pi.product_id = p.id ORDER BY pi.position LIMIT 1) AS main_image,
  -- Lista de certificaciones como array de nombres
  ARRAY(
    SELECT c.name FROM public.certifications c
    JOIN public.product_certifications pc ON pc.certification_id = c.id
    WHERE pc.product_id = p.id
  ) AS certifications
FROM public.products p
JOIN public.producers pr ON pr.id = p.producer_id
WHERE p.is_active = TRUE AND pr.is_active = TRUE;

COMMENT ON VIEW public.v_catalog IS 'Vista pública del catálogo de productos con datos del productor y certificaciones.';


-- ============================================================
-- PASO 14: CONFIGURACIÓN DE STORAGE (BUCKETS)
-- Ejecutar manualmente desde el Panel de Supabase > Storage,
-- o con las siguientes políticas de API.
-- ============================================================

-- Bucket para imágenes de productos (público)
INSERT INTO storage.buckets (id, name, public) VALUES ('product-images', 'product-images', true);

-- Bucket para logos y banners de productores (público)
INSERT INTO storage.buckets (id, name, public) VALUES ('producer-assets', 'producer-assets', true);

-- Política: cualquiera puede leer las imágenes públicas
CREATE POLICY "public_read_product_images" ON storage.objects
  FOR SELECT USING (bucket_id = 'product-images');

CREATE POLICY "public_read_producer_assets" ON storage.objects
  FOR SELECT USING (bucket_id = 'producer-assets');

-- Política: solo el productor autenticado puede subir/eliminar sus imágenes
CREATE POLICY "producer_upload_product_images" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'product-images' AND auth.role() = 'authenticated'
  );

CREATE POLICY "producer_delete_product_images" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'product-images' AND auth.uid()::TEXT = (storage.foldername(name))[1]
  );
