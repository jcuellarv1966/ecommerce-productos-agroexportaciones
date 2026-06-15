-- ============================================================
-- SCRIPT COMPLETO: Tablas del Equipo AgroAncash
-- ============================================================
-- Ejecutar en Supabase SQL Editor (Supabase Dashboard > SQL Editor)
-- Incluye: creación de tablas, datos poblados, RLS, funciones y triggers
-- ============================================================

-- ============================================================
-- 1. TABLA PRINCIPAL: team_members
-- ============================================================
DROP TABLE IF EXISTS team_member_interests CASCADE;
DROP TABLE IF EXISTS team_member_achievements CASCADE;
DROP TABLE IF EXISTS team_member_skills CASCADE;
DROP TABLE IF EXISTS team_member_experience CASCADE;
DROP TABLE IF EXISTS team_member_education CASCADE;
DROP TABLE IF EXISTS team_members CASCADE;

CREATE TABLE team_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  photo_initials TEXT NOT NULL,
  color_class TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  email TEXT,
  phone TEXT,
  location TEXT,
  birthday TEXT,
  bio TEXT,
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_team_members_active ON team_members(is_active);
CREATE INDEX idx_team_members_sort ON team_members(sort_order);
CREATE INDEX idx_team_members_slug ON team_members(slug);

-- ============================================================
-- 2. TABLA: team_member_education (Formación académica)
-- ============================================================
CREATE TABLE team_member_education (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id UUID NOT NULL REFERENCES team_members(id) ON DELETE CASCADE,
  degree TEXT NOT NULL,
  institution TEXT NOT NULL,
  year TEXT,
  sort_order INTEGER DEFAULT 0
);

CREATE INDEX idx_team_education_member ON team_member_education(member_id);

-- ============================================================
-- 3. TABLA: team_member_experience (Experiencia profesional)
-- ============================================================
CREATE TABLE team_member_experience (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id UUID NOT NULL REFERENCES team_members(id) ON DELETE CASCADE,
  position TEXT NOT NULL,
  company TEXT NOT NULL,
  period TEXT,
  description TEXT,
  sort_order INTEGER DEFAULT 0
);

CREATE INDEX idx_team_experience_member ON team_member_experience(member_id);

-- ============================================================
-- 4. TABLA: team_member_skills (Habilidades)
-- ============================================================
CREATE TABLE team_member_skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id UUID NOT NULL REFERENCES team_members(id) ON DELETE CASCADE,
  skill TEXT NOT NULL,
  sort_order INTEGER DEFAULT 0
);

CREATE INDEX idx_team_skills_member ON team_member_skills(member_id);

-- ============================================================
-- 5. TABLA: team_member_achievements (Logros)
-- ============================================================
CREATE TABLE team_member_achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id UUID NOT NULL REFERENCES team_members(id) ON DELETE CASCADE,
  achievement TEXT NOT NULL,
  sort_order INTEGER DEFAULT 0
);

CREATE INDEX idx_team_achievements_member ON team_member_achievements(member_id);

-- ============================================================
-- 6. TABLA: team_member_interests (Intereses)
-- ============================================================
CREATE TABLE team_member_interests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id UUID NOT NULL REFERENCES team_members(id) ON DELETE CASCADE,
  interest TEXT NOT NULL,
  sort_order INTEGER DEFAULT 0
);

CREATE INDEX idx_team_interests_member ON team_member_interests(member_id);

-- ============================================================
-- 7. TRIGGER: updated_at automático
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_team_members_updated_at
  BEFORE UPDATE ON team_members
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- 8. RLS (Row Level Security)
-- ============================================================
ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_member_education ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_member_experience ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_member_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_member_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_member_interests ENABLE ROW LEVEL SECURITY;

-- Políticas de lectura pública para miembros activos
CREATE POLICY "Public read active team members"
  ON team_members FOR SELECT USING (is_active = true);

CREATE POLICY "Public read education"
  ON team_member_education FOR SELECT
  USING (EXISTS (SELECT 1 FROM team_members WHERE id = member_id AND is_active = true));

CREATE POLICY "Public read experience"
  ON team_member_experience FOR SELECT
  USING (EXISTS (SELECT 1 FROM team_members WHERE id = member_id AND is_active = true));

CREATE POLICY "Public read skills"
  ON team_member_skills FOR SELECT
  USING (EXISTS (SELECT 1 FROM team_members WHERE id = member_id AND is_active = true));

CREATE POLICY "Public read achievements"
  ON team_member_achievements FOR SELECT
  USING (EXISTS (SELECT 1 FROM team_members WHERE id = member_id AND is_active = true));

CREATE POLICY "Public read interests"
  ON team_member_interests FOR SELECT
  USING (EXISTS (SELECT 1 FROM team_members WHERE id = member_id AND is_active = true));

-- ============================================================
-- 9. FUNCIÓN: Obtener miembro completo por slug
-- ============================================================
CREATE OR REPLACE FUNCTION get_team_member_full(p_slug TEXT)
RETURNS JSON AS $$
SELECT json_build_object(
  'member', (
    SELECT row_to_json(tm)
    FROM team_members tm
    WHERE tm.slug = p_slug AND tm.is_active = true
  ),
  'education', (
    SELECT json_agg(row_to_json(tme) ORDER BY tme.sort_order)
    FROM team_member_education tme
    JOIN team_members tm ON tm.id = tme.member_id
    WHERE tm.slug = p_slug AND tm.is_active = true
  ),
  'experience', (
    SELECT json_agg(row_to_json(tmx) ORDER BY tmx.sort_order)
    FROM team_member_experience tmx
    JOIN team_members tm ON tm.id = tmx.member_id
    WHERE tm.slug = p_slug AND tm.is_active = true
  ),
  'skills', (
    SELECT json_agg(tms.skill ORDER BY tms.sort_order)
    FROM team_member_skills tms
    JOIN team_members tm ON tm.id = tms.member_id
    WHERE tm.slug = p_slug AND tm.is_active = true
  ),
  'achievements', (
    SELECT json_agg(tma.achievement ORDER BY tma.sort_order)
    FROM team_member_achievements tma
    JOIN team_members tm ON tm.id = tma.member_id
    WHERE tm.slug = p_slug AND tm.is_active = true
  ),
  'interests', (
    SELECT json_agg(tmi.interest ORDER BY tmi.sort_order)
    FROM team_member_interests tmi
    JOIN team_members tm ON tm.id = tmi.member_id
    WHERE tm.slug = p_slug AND tm.is_active = true
  )
);
$$ LANGUAGE sql STABLE;

-- ============================================================
-- 10. INSERTAR DATOS: María Rojas Vargas
-- ============================================================
INSERT INTO team_members (name, role, photo_initials, color_class, slug, email, phone, location, birthday, bio, sort_order, is_active)
VALUES (
  'María Rojas Vargas',
  'CEO & Co-founder',
  'MR',
  'bg-primary',
  'maria-rojas-vargas',
  'maria.rojas@agroancash.pe',
  '+51 943 123 456',
  'Huaraz, Áncash',
  '15 de marzo de 1985',
  'Ingeniera Agrónoma egresada de la Universidad Nacional Santiago Antúnez de Mayolo (UNASAM) con especialización en Agronegocios por la Universidad del Pacífico. Cuenta con más de 15 años de experiencia en el sector agroexportador peruano, habiendo liderado proyectos de comercialización internacional en empresas como Camposol y Viru SAC. Visionaria y apasionada por el desarrollo rural, fundó AgroAncash en 2018 con la misión de conectar directamente a los productores andinos con los mercados globales, eliminando intermediarios y generando valor compartido.',
  1,
  true
) ON CONFLICT (slug) DO NOTHING;

-- María Rojas - Educación
INSERT INTO team_member_education (member_id, degree, institution, year, sort_order)
SELECT id, 'Ingeniería Agrónoma', 'Universidad Nacional Santiago Antúnez de Mayolo (UNASAM)', '2007', 1 FROM team_members WHERE slug = 'maria-rojas-vargas'
ON CONFLICT DO NOTHING;
INSERT INTO team_member_education (member_id, degree, institution, year, sort_order)
SELECT id, 'Maestría en Agronegocios', 'Universidad del Pacífico', '2010', 2 FROM team_members WHERE slug = 'maria-rojas-vargas'
ON CONFLICT DO NOTHING;
INSERT INTO team_member_education (member_id, degree, institution, year, sort_order)
SELECT id, 'Programa de Liderazgo Ejecutivo', 'INSEAD, Francia', '2019', 3 FROM team_members WHERE slug = 'maria-rojas-vargas'
ON CONFLICT DO NOTHING;

-- María Rojas - Experiencia
INSERT INTO team_member_experience (member_id, position, company, period, description, sort_order)
SELECT id, 'CEO & Co-founder', 'AgroAncash', '2018 - Presente', 'Liderazgo estratégico de la plataforma B2B de cotización y comercialización agrícola. Bajo su dirección, la plataforma ha conectado a más de 186 productores certificados con importadores de 25 países.', 1 FROM team_members WHERE slug = 'maria-rojas-vargas'
ON CONFLICT DO NOTHING;
INSERT INTO team_member_experience (member_id, position, company, period, description, sort_order)
SELECT id, 'Directora Comercial', 'Camposol S.A.', '2014 - 2018', 'Gestión de operaciones de exportación de frutas frescas a Europa y Norteamérica. Incrementó las ventas en un 35% mediante la diversificación de mercados y la implementación de estándares de calidad.', 2 FROM team_members WHERE slug = 'maria-rojas-vargas'
ON CONFLICT DO NOTHING;
INSERT INTO team_member_experience (member_id, position, company, period, description, sort_order)
SELECT id, 'Gerente de Exportaciones', 'Viru SAC', '2010 - 2014', 'Coordinación de la cadena de suministro para mangos y uvas. Negociación con importadores en más de 15 países y implementación de protocolos fitosanitarios.', 3 FROM team_members WHERE slug = 'maria-rojas-vargas'
ON CONFLICT DO NOTHING;

-- María Rojas - Habilidades
INSERT INTO team_member_skills (member_id, skill, sort_order)
SELECT id, 'Liderazgo Estratégico', 1 FROM team_members WHERE slug = 'maria-rojas-vargas' ON CONFLICT DO NOTHING;
INSERT INTO team_member_skills (member_id, skill, sort_order)
SELECT id, 'Comercio Internacional', 2 FROM team_members WHERE slug = 'maria-rojas-vargas' ON CONFLICT DO NOTHING;
INSERT INTO team_member_skills (member_id, skill, sort_order)
SELECT id, 'Negociación', 3 FROM team_members WHERE slug = 'maria-rojas-vargas' ON CONFLICT DO NOTHING;
INSERT INTO team_member_skills (member_id, skill, sort_order)
SELECT id, 'Gestión de Equipos', 4 FROM team_members WHERE slug = 'maria-rojas-vargas' ON CONFLICT DO NOTHING;
INSERT INTO team_member_skills (member_id, skill, sort_order)
SELECT id, 'Agronegocios', 5 FROM team_members WHERE slug = 'maria-rojas-vargas' ON CONFLICT DO NOTHING;
INSERT INTO team_member_skills (member_id, skill, sort_order)
SELECT id, 'Sostenibilidad', 6 FROM team_members WHERE slug = 'maria-rojas-vargas' ON CONFLICT DO NOTHING;

-- María Rojas - Logros
INSERT INTO team_member_achievements (member_id, achievement, sort_order)
SELECT id, 'Lideró la primera exportación de palta Hass desde Áncash a Países Bajos en 2020', 1 FROM team_members WHERE slug = 'maria-rojas-vargas' ON CONFLICT DO NOTHING;
INSERT INTO team_member_achievements (member_id, achievement, sort_order)
SELECT id, 'Reconocida como "Mujer Líder del Agro" por ADEX en 2023', 2 FROM team_members WHERE slug = 'maria-rojas-vargas' ON CONFLICT DO NOTHING;
INSERT INTO team_member_achievements (member_id, achievement, sort_order)
SELECT id, 'Impulsó la creación de la red de 186 productores certificados en Áncash', 3 FROM team_members WHERE slug = 'maria-rojas-vargas' ON CONFLICT DO NOTHING;
INSERT INTO team_member_achievements (member_id, achievement, sort_order)
SELECT id, 'Negoció alianzas estratégicas con Antamina y Cedepas Norte para desarrollo rural', 4 FROM team_members WHERE slug = 'maria-rojas-vargas' ON CONFLICT DO NOTHING;

-- María Rojas - Intereses
INSERT INTO team_member_interests (member_id, interest, sort_order)
SELECT id, 'Senderismo en los Andes', 1 FROM team_members WHERE slug = 'maria-rojas-vargas' ON CONFLICT DO NOTHING;
INSERT INTO team_member_interests (member_id, interest, sort_order)
SELECT id, 'Fotografía de paisaje rural', 2 FROM team_members WHERE slug = 'maria-rojas-vargas' ON CONFLICT DO NOTHING;
INSERT INTO team_member_interests (member_id, interest, sort_order)
SELECT id, 'Voluntariado en comunidades agrícolas', 3 FROM team_members WHERE slug = 'maria-rojas-vargas' ON CONFLICT DO NOTHING;
INSERT INTO team_member_interests (member_id, interest, sort_order)
SELECT id, 'Lectura sobre innovación social', 4 FROM team_members WHERE slug = 'maria-rojas-vargas' ON CONFLICT DO NOTHING;

-- ============================================================
-- 11. INSERTAR DATOS: Carlos Huamán López
-- ============================================================
INSERT INTO team_members (name, role, photo_initials, color_class, slug, email, phone, location, birthday, bio, sort_order, is_active)
VALUES (
  'Carlos Huamán López',
  'COO',
  'CH',
  'bg-secondary',
  'carlos-huaman-lopez',
  'carlos.huaman@agroancash.pe',
  '+51 943 234 567',
  'Huaraz, Áncash',
  '22 de julio de 1982',
  'Ingeniero Industrial con Maestría en Logística y Cadena de Suministro por la Universidad de Chile. Con más de 18 años de experiencia en operaciones logísticas para el sector agroexportador, ha trabajado en empresas como DHL Supply Chain y Termo Refrigerados. Su expertise en optimización de rutas y cadena de frío ha sido fundamental para hacer competitivos los productos de Áncash en mercados internacionales.',
  2,
  true
) ON CONFLICT (slug) DO NOTHING;

INSERT INTO team_member_education (member_id, degree, institution, year, sort_order)
SELECT id, 'Ingeniería Industrial', 'Universidad Nacional de Ingeniería (UNI)', '2004', 1 FROM team_members WHERE slug = 'carlos-huaman-lopez' ON CONFLICT DO NOTHING;
INSERT INTO team_member_education (member_id, degree, institution, year, sort_order)
SELECT id, 'Maestría en Logística y Cadena de Suministro', 'Universidad de Chile', '2008', 2 FROM team_members WHERE slug = 'carlos-huaman-lopez' ON CONFLICT DO NOTHING;
INSERT INTO team_member_education (member_id, degree, institution, year, sort_order)
SELECT id, 'Certificación APICS CSCP', 'ASCM, EE.UU.', '2012', 3 FROM team_members WHERE slug = 'carlos-huaman-lopez' ON CONFLICT DO NOTHING;

INSERT INTO team_member_experience (member_id, position, company, period, description, sort_order)
SELECT id, 'COO', 'AgroAncash', '2018 - Presente', 'Gestión integral de operaciones, logística y cadena de frío. Ha implementado un modelo de distribución que reduce costos en un 22% y tiempos de entrega en un 35%.', 1 FROM team_members WHERE slug = 'carlos-huaman-lopez' ON CONFLICT DO NOTHING;
INSERT INTO team_member_experience (member_id, position, company, period, description, sort_order)
SELECT id, 'Gerente de Operaciones', 'Termo Refrigerados S.A.', '2012 - 2018', 'Dirección de la flota de 120 camiones refrigerados y 8 almacenes de cadena de frío. Implementación del sistema de monitoreo GPS y temperatura en tiempo real.', 2 FROM team_members WHERE slug = 'carlos-huaman-lopez' ON CONFLICT DO NOTHING;
INSERT INTO team_member_experience (member_id, position, company, period, description, sort_order)
SELECT id, 'Coordinador Logístico Senior', 'DHL Supply Chain Perú', '2006 - 2012', 'Optimización de rutas de distribución para clientes del sector alimentario. Reducción de costos operativos en 18% mediante implementación de tecnología WMS.', 3 FROM team_members WHERE slug = 'carlos-huaman-lopez' ON CONFLICT DO NOTHING;

INSERT INTO team_member_skills (member_id, skill, sort_order)
SELECT id, 'Logística Internacional', 1 FROM team_members WHERE slug = 'carlos-huaman-lopez' ON CONFLICT DO NOTHING;
INSERT INTO team_member_skills (member_id, skill, sort_order)
SELECT id, 'Cadena de Frío', 2 FROM team_members WHERE slug = 'carlos-huaman-lopez' ON CONFLICT DO NOTHING;
INSERT INTO team_member_skills (member_id, skill, sort_order)
SELECT id, 'Gestión de Operaciones', 3 FROM team_members WHERE slug = 'carlos-huaman-lopez' ON CONFLICT DO NOTHING;
INSERT INTO team_member_skills (member_id, skill, sort_order)
SELECT id, 'Optimización de Rutas', 4 FROM team_members WHERE slug = 'carlos-huaman-lopez' ON CONFLICT DO NOTHING;
INSERT INTO team_member_skills (member_id, skill, sort_order)
SELECT id, 'Control de Costos', 5 FROM team_members WHERE slug = 'carlos-huaman-lopez' ON CONFLICT DO NOTHING;
INSERT INTO team_member_skills (member_id, skill, sort_order)
SELECT id, 'Tecnología GPS/IoT', 6 FROM team_members WHERE slug = 'carlos-huaman-lopez' ON CONFLICT DO NOTHING;

INSERT INTO team_member_achievements (member_id, achievement, sort_order)
SELECT id, 'Diseñó la red logística que conecta 5 valles de Áncash con puertos de Callao y Paita', 1 FROM team_members WHERE slug = 'carlos-huaman-lopez' ON CONFLICT DO NOTHING;
INSERT INTO team_member_achievements (member_id, achievement, sort_order)
SELECT id, 'Implementó sistema de monitoreo de temperatura en tiempo real para 100% de embarques', 2 FROM team_members WHERE slug = 'carlos-huaman-lopez' ON CONFLICT DO NOTHING;
INSERT INTO team_member_achievements (member_id, achievement, sort_order)
SELECT id, 'Redució tiempos de tránsito campo-puerto de 48 a 31 horas en promedio', 3 FROM team_members WHERE slug = 'carlos-huaman-lopez' ON CONFLICT DO NOTHING;
INSERT INTO team_member_achievements (member_id, achievement, sort_order)
SELECT id, 'Certificó la operación bajo estándares HACCP y BRC para cadena de frío', 4 FROM team_members WHERE slug = 'carlos-huaman-lopez' ON CONFLICT DO NOTHING;

INSERT INTO team_member_interests (member_id, interest, sort_order)
SELECT id, 'Automovilismo', 1 FROM team_members WHERE slug = 'carlos-huaman-lopez' ON CONFLICT DO NOTHING;
INSERT INTO team_member_interests (member_id, interest, sort_order)
SELECT id, 'Ajedrez', 2 FROM team_members WHERE slug = 'carlos-huaman-lopez' ON CONFLICT DO NOTHING;
INSERT INTO team_member_interests (member_id, interest, sort_order)
SELECT id, 'Tecnología blockchain', 3 FROM team_members WHERE slug = 'carlos-huaman-lopez' ON CONFLICT DO NOTHING;
INSERT INTO team_member_interests (member_id, interest, sort_order)
SELECT id, 'Running en la montaña', 4 FROM team_members WHERE slug = 'carlos-huaman-lopez' ON CONFLICT DO NOTHING;

-- ============================================================
-- 12. INSERTAR DATOS: Ana Castillo Ríos
-- ============================================================
INSERT INTO team_members (name, role, photo_initials, color_class, slug, email, phone, location, birthday, bio, sort_order, is_active)
VALUES (
  'Ana Castillo Ríos',
  'Head of Trading',
  'AC',
  'bg-primary-700',
  'ana-castillo-rios',
  'ana.castillo@agroancash.pe',
  '+51 943 345 678',
  'Huaraz, Áncash',
  '8 de noviembre de 1988',
  'Economista especializada en Comercio Internacional por la ESAN y certificada en Análisis de Mercados de Commodities por la London Commodity Exchange. Con 12 años de experiencia en trading de productos agrícolas, ha liderado la operación de compra-venta de más de USD 120 millones en transacciones de frutas y granos. Su visión estratégica ha permitido diversificar los mercados de destino de los productores de Áncash.',
  3,
  true
) ON CONFLICT (slug) DO NOTHING;

INSERT INTO team_member_education (member_id, degree, institution, year, sort_order)
SELECT id, 'Economía', 'Universidad del Pacífico', '2010', 1 FROM team_members WHERE slug = 'ana-castillo-rios' ON CONFLICT DO NOTHING;
INSERT INTO team_member_education (member_id, degree, institution, year, sort_order)
SELECT id, 'Maestría en Comercio Internacional', 'ESAN', '2013', 2 FROM team_members WHERE slug = 'ana-castillo-rios' ON CONFLICT DO NOTHING;
INSERT INTO team_member_education (member_id, degree, institution, year, sort_order)
SELECT id, 'Certificación en Trading de Commodities', 'London Commodity Exchange', '2016', 3 FROM team_members WHERE slug = 'ana-castillo-rios' ON CONFLICT DO NOTHING;

INSERT INTO team_member_experience (member_id, position, company, period, description, sort_order)
SELECT id, 'Head of Trading', 'AgroAncash', '2019 - Presente', 'Gestión de la cartera de clientes internacionales y negociación de contratos de exportación. Ha diversificado los mercados hacia 25 países en Europa, Asia y América del Norte.', 1 FROM team_members WHERE slug = 'ana-castillo-rios' ON CONFLICT DO NOTHING;
INSERT INTO team_member_experience (member_id, position, company, period, description, sort_order)
SELECT id, 'Trading Manager', 'Camposol S.A.', '2015 - 2019', 'Gestión de operaciones de trading de arándanos y mangos. Negociación de contratos a término y coberturas cambiarias por USD 80 millones anuales.', 2 FROM team_members WHERE slug = 'ana-castillo-rios' ON CONFLICT DO NOTHING;
INSERT INTO team_member_experience (member_id, position, company, period, description, sort_order)
SELECT id, 'Analista de Mercados', 'ADEX', '2011 - 2015', 'Análisis de tendencias de mercado y oportunidades de exportación para el sector agroindustrial peruano. Elaboración de informes estratégicos para más de 200 empresas asociadas.', 3 FROM team_members WHERE slug = 'ana-castillo-rios' ON CONFLICT DO NOTHING;

INSERT INTO team_member_skills (member_id, skill, sort_order)
SELECT id, 'Trading Internacional', 1 FROM team_members WHERE slug = 'ana-castillo-rios' ON CONFLICT DO NOTHING;
INSERT INTO team_member_skills (member_id, skill, sort_order)
SELECT id, 'Análisis de Mercados', 2 FROM team_members WHERE slug = 'ana-castillo-rios' ON CONFLICT DO NOTHING;
INSERT INTO team_member_skills (member_id, skill, sort_order)
SELECT id, 'Negociación de Contratos', 3 FROM team_members WHERE slug = 'ana-castillo-rios' ON CONFLICT DO NOTHING;
INSERT INTO team_member_skills (member_id, skill, sort_order)
SELECT id, 'Gestión de Riesgo', 4 FROM team_members WHERE slug = 'ana-castillo-rios' ON CONFLICT DO NOTHING;
INSERT INTO team_member_skills (member_id, skill, sort_order)
SELECT id, 'Coberturas Cambiarias', 5 FROM team_members WHERE slug = 'ana-castillo-rios' ON CONFLICT DO NOTHING;
INSERT INTO team_member_skills (member_id, skill, sort_order)
SELECT id, 'Excelencia Comercial', 6 FROM team_members WHERE slug = 'ana-castillo-rios' ON CONFLICT DO NOTHING;

INSERT INTO team_member_achievements (member_id, achievement, sort_order)
SELECT id, 'Negoció el primer contrato de arándanos con China para productores de Áncash', 1 FROM team_members WHERE slug = 'ana-castillo-rios' ON CONFLICT DO NOTHING;
INSERT INTO team_member_achievements (member_id, achievement, sort_order)
SELECT id, 'Gestionó la diversificación de mercados hacia India, Corea del Sur y Medio Oriente', 2 FROM team_members WHERE slug = 'ana-castillo-rios' ON CONFLICT DO NOTHING;
INSERT INTO team_member_achievements (member_id, achievement, sort_order)
SELECT id, 'Implementó sistema de coberturas cambiarias que redujo riesgo cambiario en 40%', 3 FROM team_members WHERE slug = 'ana-castillo-rios' ON CONFLICT DO NOTHING;
INSERT INTO team_member_achievements (member_id, achievement, sort_order)
SELECT id, 'Estableció alianzas con 6 importadores estratégicos en Europa', 4 FROM team_members WHERE slug = 'ana-castillo-rios' ON CONFLICT DO NOTHING;

INSERT INTO team_member_interests (member_id, interest, sort_order)
SELECT id, 'Yoga', 1 FROM team_members WHERE slug = 'ana-castillo-rios' ON CONFLICT DO NOTHING;
INSERT INTO team_member_interests (member_id, interest, sort_order)
SELECT id, 'Gastronomía internacional', 2 FROM team_members WHERE slug = 'ana-castillo-rios' ON CONFLICT DO NOTHING;
INSERT INTO team_member_interests (member_id, interest, sort_order)
SELECT id, 'Inversión en startups de AgTech', 3 FROM team_members WHERE slug = 'ana-castillo-rios' ON CONFLICT DO NOTHING;
INSERT INTO team_member_interests (member_id, interest, sort_order)
SELECT id, 'Esquí acuático', 4 FROM team_members WHERE slug = 'ana-castillo-rios' ON CONFLICT DO NOTHING;

-- ============================================================
-- 13. INSERTAR DATOS: Pedro Sánchez Cruz
-- ============================================================
INSERT INTO team_members (name, role, photo_initials, color_class, slug, email, phone, location, birthday, bio, sort_order, is_active)
VALUES (
  'Pedro Sánchez Cruz',
  'Head of Tech',
  'PS',
  'bg-ink',
  'pedro-sanchez-cruz',
  'pedro.sanchez@agroancash.pe',
  '+51 943 456 789',
  'Huaraz, Áncash',
  '3 de febrero de 1990',
  'Ingeniero de Sistemas egresado de la Universidad de Ingeniería y Tecnología (UTEC) con especialización en Desarrollo Web Full Stack por Platzi y certificación en Arquitectura Cloud por AWS. Con 10 años de experiencia en desarrollo de software, ha liderado la construcción de la plataforma tecnológica de AgroAncash, integrando sistemas de cotización en tiempo real, trazabilidad blockchain y analytics avanzado.',
  4,
  true
) ON CONFLICT (slug) DO NOTHING;

INSERT INTO team_member_education (member_id, degree, institution, year, sort_order)
SELECT id, 'Ingeniería de Sistemas', 'Universidad de Ingeniería y Tecnología (UTEC)', '2012', 1 FROM team_members WHERE slug = 'pedro-sanchez-cruz' ON CONFLICT DO NOTHING;
INSERT INTO team_member_education (member_id, degree, institution, year, sort_order)
SELECT id, 'Diplomado en Inteligencia Artificial', 'PUCP', '2018', 2 FROM team_members WHERE slug = 'pedro-sanchez-cruz' ON CONFLICT DO NOTHING;
INSERT INTO team_member_education (member_id, degree, institution, year, sort_order)
SELECT id, 'AWS Solutions Architect', 'Amazon Web Services', '2020', 3 FROM team_members WHERE slug = 'pedro-sanchez-cruz' ON CONFLICT DO NOTHING;

INSERT INTO team_member_experience (member_id, position, company, period, description, sort_order)
SELECT id, 'Head of Tech', 'AgroAncash', '2018 - Presente', 'Arquitecto jefe de la plataforma B2B, liderando un equipo de 8 desarrolladores. Implementó sistema de cotización en tiempo real, módulo de trazabilidad y dashboard analítico para productores.', 1 FROM team_members WHERE slug = 'pedro-sanchez-cruz' ON CONFLICT DO NOTHING;
INSERT INTO team_member_experience (member_id, position, company, period, description, sort_order)
SELECT id, 'Senior Full Stack Developer', 'Lucid Technologies', '2015 - 2018', 'Desarrollo de aplicaciones web escalables para empresas del sector retail y e-commerce. Implementación de arquitecturas de microservicios y APIs RESTful.', 2 FROM team_members WHERE slug = 'pedro-sanchez-cruz' ON CONFLICT DO NOTHING;
INSERT INTO team_member_experience (member_id, position, company, period, description, sort_order)
SELECT id, 'Desarrollador Full Stack', 'Grupo Comunica', '2013 - 2015', 'Desarrollo de plataformas digitales para medios de comunicación. Implementación de sistemas de gestión de contenido y analytics.', 3 FROM team_members WHERE slug = 'pedro-sanchez-cruz' ON CONFLICT DO NOTHING;

INSERT INTO team_member_skills (member_id, skill, sort_order)
SELECT id, 'React.js', 1 FROM team_members WHERE slug = 'pedro-sanchez-cruz' ON CONFLICT DO NOTHING;
INSERT INTO team_member_skills (member_id, skill, sort_order)
SELECT id, 'Node.js', 2 FROM team_members WHERE slug = 'pedro-sanchez-cruz' ON CONFLICT DO NOTHING;
INSERT INTO team_member_skills (member_id, skill, sort_order)
SELECT id, 'AWS Cloud', 3 FROM team_members WHERE slug = 'pedro-sanchez-cruz' ON CONFLICT DO NOTHING;
INSERT INTO team_member_skills (member_id, skill, sort_order)
SELECT id, 'Blockchain', 4 FROM team_members WHERE slug = 'pedro-sanchez-cruz' ON CONFLICT DO NOTHING;
INSERT INTO team_member_skills (member_id, skill, sort_order)
SELECT id, 'Machine Learning', 5 FROM team_members WHERE slug = 'pedro-sanchez-cruz' ON CONFLICT DO NOTHING;
INSERT INTO team_member_skills (member_id, skill, sort_order)
SELECT id, 'Scrum Master', 6 FROM team_members WHERE slug = 'pedro-sanchez-cruz' ON CONFLICT DO NOTHING;

INSERT INTO team_member_achievements (member_id, achievement, sort_order)
SELECT id, 'Diseñó la arquitectura técnica de la plataforma AgroAncash', 1 FROM team_members WHERE slug = 'pedro-sanchez-cruz' ON CONFLICT DO NOTHING;
INSERT INTO team_member_achievements (member_id, achievement, sort_order)
SELECT id, 'Implementó módulo de cotización en tiempo real con 99.9% de uptime', 2 FROM team_members WHERE slug = 'pedro-sanchez-cruz' ON CONFLICT DO NOTHING;
INSERT INTO team_member_achievements (member_id, achievement, sort_order)
SELECT id, 'Desarrolló sistema de trazabilidad blockchain para exportaciones', 3 FROM team_members WHERE slug = 'pedro-sanchez-cruz' ON CONFLICT DO NOTHING;
INSERT INTO team_member_achievements (member_id, achievement, sort_order)
SELECT id, 'Creó dashboard analítico que procesa 50,000+ transacciones mensuales', 4 FROM team_members WHERE slug = 'pedro-sanchez-cruz' ON CONFLICT DO NOTHING;

INSERT INTO team_member_interests (member_id, interest, sort_order)
SELECT id, 'Código abierto', 1 FROM team_members WHERE slug = 'pedro-sanchez-cruz' ON CONFLICT DO NOTHING;
INSERT INTO team_member_interests (member_id, interest, sort_order)
SELECT id, 'Fotografía digital', 2 FROM team_members WHERE slug = 'pedro-sanchez-cruz' ON CONFLICT DO NOTHING;
INSERT INTO team_member_interests (member_id, interest, sort_order)
SELECT id, 'Ciclismo de montaña', 3 FROM team_members WHERE slug = 'pedro-sanchez-cruz' ON CONFLICT DO NOTHING;
INSERT INTO team_member_interests (member_id, interest, sort_order)
SELECT id, 'Contribución a comunidades de desarrollo', 4 FROM team_members WHERE slug = 'pedro-sanchez-cruz' ON CONFLICT DO NOTHING;

-- ============================================================
-- 14. INSERTAR DATOS: Lucía Mendoza
-- ============================================================
INSERT INTO team_members (name, role, photo_initials, color_class, slug, email, phone, location, birthday, bio, sort_order, is_active)
VALUES (
  'Lucía Mendoza',
  'Head of Producers',
  'LM',
  'bg-secondary-700',
  'lucia-mendoza',
  'lucia.mendoza@agroancash.pe',
  '+51 943 567 890',
  'Huaraz, Áncash',
  '19 de septiembre de 1986',
  'Socióloga con Maestría en Desarrollo Rural por la Universidad Agraria La Molina (UNALM). Con 14 años de experiencia en trabajo comunitario y desarrollo de cadenas productivas, ha facilitado la organización de más de 200 productores en asociaciones y cooperativas. Su enfoque participativo ha sido clave para establecer relaciones de confianza con las comunidades rurales de los 5 valles de Áncash.',
  5,
  true
) ON CONFLICT (slug) DO NOTHING;

INSERT INTO team_member_education (member_id, degree, institution, year, sort_order)
SELECT id, 'Sociología', 'Universidad Nacional Mayor de San Marcos', '2008', 1 FROM team_members WHERE slug = 'lucia-mendoza' ON CONFLICT DO NOTHING;
INSERT INTO team_member_education (member_id, degree, institution, year, sort_order)
SELECT id, 'Maestría en Desarrollo Rural', 'Universidad Agraria La Molina (UNALM)', '2012', 2 FROM team_members WHERE slug = 'lucia-mendoza' ON CONFLICT DO NOTHING;
INSERT INTO team_member_education (member_id, degree, institution, year, sort_order)
SELECT id, 'Diplomado en Gestión de Organizaciones Agrarias', 'CIRAD, Francia', '2016', 3 FROM team_members WHERE slug = 'lucia-mendoza' ON CONFLICT DO NOTHING;

INSERT INTO team_member_experience (member_id, position, company, period, description, sort_order)
SELECT id, 'Head of Producers', 'AgroAncash', '2019 - Presente', 'Gestión de la red de 186 productores certificados. Facilitación de procesos de certificación, asistencia técnica y vinculación comercial. Ha incrementado la afiliación en un 150% desde su incorporación.', 1 FROM team_members WHERE slug = 'lucia-mendoza' ON CONFLICT DO NOTHING;
INSERT INTO team_member_experience (member_id, position, company, period, description, sort_order)
SELECT id, 'Especialista en Desarrollo Rural', 'Cedepas Norte', '2013 - 2019', 'Diseño e implementación de proyectos de desarrollo productivo para comunidades rurales de Áncash. Articulación con MIDAGRI y gobiernos regionales.', 2 FROM team_members WHERE slug = 'lucia-mendoza' ON CONFLICT DO NOTHING;
INSERT INTO team_member_experience (member_id, position, company, period, description, sort_order)
SELECT id, 'Consultora en Organizaciones Agrarias', 'FAO Perú', '2010 - 2013', 'Asesoría técnica para la conformación y fortalecimiento de asociaciones de productores en regiones andinas.', 3 FROM team_members WHERE slug = 'lucia-mendoza' ON CONFLICT DO NOTHING;

INSERT INTO team_member_skills (member_id, skill, sort_order)
SELECT id, 'Desarrollo Rural', 1 FROM team_members WHERE slug = 'lucia-mendoza' ON CONFLICT DO NOTHING;
INSERT INTO team_member_skills (member_id, skill, sort_order)
SELECT id, 'Gestión de Organizaciones', 2 FROM team_members WHERE slug = 'lucia-mendoza' ON CONFLICT DO NOTHING;
INSERT INTO team_member_skills (member_id, skill, sort_order)
SELECT id, 'Certificaciones Agrícolas', 3 FROM team_members WHERE slug = 'lucia-mendoza' ON CONFLICT DO NOTHING;
INSERT INTO team_member_skills (member_id, skill, sort_order)
SELECT id, 'Inclusión de Género', 4 FROM team_members WHERE slug = 'lucia-mendoza' ON CONFLICT DO NOTHING;
INSERT INTO team_member_skills (member_id, skill, sort_order)
SELECT id, 'Mediación Comunitaria', 5 FROM team_members WHERE slug = 'lucia-mendoza' ON CONFLICT DO NOTHING;
INSERT INTO team_member_skills (member_id, skill, sort_order)
SELECT id, 'Proyectos de Impacto Social', 6 FROM team_members WHERE slug = 'lucia-mendoza' ON CONFLICT DO NOTHING;

INSERT INTO team_member_achievements (member_id, achievement, sort_order)
SELECT id, 'Facilitó la certificación Global GAP para 48 productores de PURIFOR', 1 FROM team_members WHERE slug = 'lucia-mendoza' ON CONFLICT DO NOTHING;
INSERT INTO team_member_achievements (member_id, achievement, sort_order)
SELECT id, 'Diseñó programa de inclusión de género que incorporó 62 mujeres productoras', 2 FROM team_members WHERE slug = 'lucia-mendoza' ON CONFLICT DO NOTHING;
INSERT INTO team_member_achievements (member_id, achievement, sort_order)
SELECT id, 'Estableció alianzas con MIDAGRI para articulación productor-empresa', 3 FROM team_members WHERE slug = 'lucia-mendoza' ON CONFLICT DO NOTHING;
INSERT INTO team_member_achievements (member_id, achievement, sort_order)
SELECT id, 'Lideró proceso de certificación Héroes del Campo para Asociación Río Allmay', 4 FROM team_members WHERE slug = 'lucia-mendoza' ON CONFLICT DO NOTHING;

INSERT INTO team_member_interests (member_id, interest, sort_order)
SELECT id, 'Artesanías textiles', 1 FROM team_members WHERE slug = 'lucia-mendoza' ON CONFLICT DO NOTHING;
INSERT INTO team_member_interests (member_id, interest, sort_order)
SELECT id, 'Senderismo comunitario', 2 FROM team_members WHERE slug = 'lucia-mendoza' ON CONFLICT DO NOTHING;
INSERT INTO team_member_interests (member_id, interest, sort_order)
SELECT id, 'Documentales sobre desarrollo rural', 3 FROM team_members WHERE slug = 'lucia-mendoza' ON CONFLICT DO NOTHING;
INSERT INTO team_member_interests (member_id, interest, sort_order)
SELECT id, 'Jardinería orgánica', 4 FROM team_members WHERE slug = 'lucia-mendoza' ON CONFLICT DO NOTHING;

-- ============================================================
-- 15. INSERTAR DATOS: Jorge Ramírez
-- ============================================================
INSERT INTO team_members (name, role, photo_initials, color_class, slug, email, phone, location, birthday, bio, sort_order, is_active)
VALUES (
  'Jorge Ramírez',
  'Head of Compliance',
  'JR',
  'bg-primary-600',
  'jorge-ramirez',
  'jorge.ramirez@agroancash.pe',
  '+51 943 678 901',
  'Huaraz, Áncash',
  '27 de enero de 1983',
  'Abogado especializado en Derecho Empresarial y Comercial por la Universidad de San Martín de Porres, con diplomado en Compliance y Anticorrupción por la Universidad del Pacífico. Con 15 años de experiencia en compliance regulatorio y legal empresarial, ha asegurado que AgroAncash cumpla con todas las normativas nacionales e internacionales para exportación de productos agrícolas.',
  6,
  true
) ON CONFLICT (slug) DO NOTHING;

INSERT INTO team_member_education (member_id, degree, institution, year, sort_order)
SELECT id, 'Derecho', 'Universidad San Martín de Porres', '2005', 1 FROM team_members WHERE slug = 'jorge-ramirez' ON CONFLICT DO NOTHING;
INSERT INTO team_member_education (member_id, degree, institution, year, sort_order)
SELECT id, 'Diplomado en Compliance y Anticorrupción', 'Universidad del Pacífico', '2012', 2 FROM team_members WHERE slug = 'jorge-ramirez' ON CONFLICT DO NOTHING;
INSERT INTO team_member_education (member_id, degree, institution, year, sort_order)
SELECT id, 'Certificación en Compliance Internacional', 'TRACE International, EE.UU.', '2018', 3 FROM team_members WHERE slug = 'jorge-ramirez' ON CONFLICT DO NOTHING;

INSERT INTO team_member_experience (member_id, position, company, period, description, sort_order)
SELECT id, 'Head of Compliance', 'AgroAncash', '2018 - Presente', 'Gestión del cumplimiento normativo, legal y regulatorio de todas las operaciones de exportación. Ha implementado programa de compliance que garantiza 100% de conformidad con normativas SENASA, SUNAT y estándares internacionales.', 1 FROM team_members WHERE slug = 'jorge-ramirez' ON CONFLICT DO NOTHING;
INSERT INTO team_member_experience (member_id, position, company, period, description, sort_order)
SELECT id, 'Asesor Legal Senior', 'ADEX', '2012 - 2018', 'Asesoría legal a empresas exportadoras del sector agroindustrial. Negociación de contratos internacionales y resolución de disputas comerciales.', 2 FROM team_members WHERE slug = 'jorge-ramirez' ON CONFLICT DO NOTHING;
INSERT INTO team_member_experience (member_id, position, company, period, description, sort_order)
SELECT id, 'Abogado Corporativo', 'Camposol S.A.', '2007 - 2012', 'Gestión legal de operaciones de exportación. Cumplimiento de normativas fitosanitarias y comerciales en múltiples jurisdicciones.', 3 FROM team_members WHERE slug = 'jorge-ramirez' ON CONFLICT DO NOTHING;

INSERT INTO team_member_skills (member_id, skill, sort_order)
SELECT id, 'Derecho Empresarial', 1 FROM team_members WHERE slug = 'jorge-ramirez' ON CONFLICT DO NOTHING;
INSERT INTO team_member_skills (member_id, skill, sort_order)
SELECT id, 'Compliance Internacional', 2 FROM team_members WHERE slug = 'jorge-ramirez' ON CONFLICT DO NOTHING;
INSERT INTO team_member_skills (member_id, skill, sort_order)
SELECT id, 'Normativas SENASA', 3 FROM team_members WHERE slug = 'jorge-ramirez' ON CONFLICT DO NOTHING;
INSERT INTO team_member_skills (member_id, skill, sort_order)
SELECT id, 'Gestión de Riesgo Legal', 4 FROM team_members WHERE slug = 'jorge-ramirez' ON CONFLICT DO NOTHING;
INSERT INTO team_member_skills (member_id, skill, sort_order)
SELECT id, 'Contratos Internacionales', 5 FROM team_members WHERE slug = 'jorge-ramirez' ON CONFLICT DO NOTHING;
INSERT INTO team_member_skills (member_id, skill, sort_order)
SELECT id, 'Propiedad Intelectual', 6 FROM team_members WHERE slug = 'jorge-ramirez' ON CONFLICT DO NOTHING;

INSERT INTO team_member_achievements (member_id, achievement, sort_order)
SELECT id, 'Implementó programa de compliance que logró 100% de conformidad regulatoria', 1 FROM team_members WHERE slug = 'jorge-ramirez' ON CONFLICT DO NOTHING;
INSERT INTO team_member_achievements (member_id, achievement, sort_order)
SELECT id, 'Diseñó protocolos de trazabilidad documental para exportaciones', 2 FROM team_members WHERE slug = 'jorge-ramirez' ON CONFLICT DO NOTHING;
INSERT INTO team_member_achievements (member_id, achievement, sort_order)
SELECT id, 'Negoció contratos marco con 6 importadores internacionales sin disputas legales', 3 FROM team_members WHERE slug = 'jorge-ramirez' ON CONFLICT DO NOTHING;
INSERT INTO team_member_achievements (member_id, achievement, sort_order)
SELECT id, 'Obtuvo certificación TRACE Anti-Bribery para AgroAncash', 4 FROM team_members WHERE slug = 'jorge-ramirez' ON CONFLICT DO NOTHING;

INSERT INTO team_member_interests (member_id, interest, sort_order)
SELECT id, 'Ajedrez competitivo', 1 FROM team_members WHERE slug = 'jorge-ramirez' ON CONFLICT DO NOTHING;
INSERT INTO team_member_interests (member_id, interest, sort_order)
SELECT id, 'Ciclismo de ruta', 2 FROM team_members WHERE slug = 'jorge-ramirez' ON CONFLICT DO NOTHING;
INSERT INTO team_member_interests (member_id, interest, sort_order)
SELECT id, 'Lectura de jurisprudencia internacional', 3 FROM team_members WHERE slug = 'jorge-ramirez' ON CONFLICT DO NOTHING;
INSERT INTO team_member_interests (member_id, interest, sort_order)
SELECT id, 'Voluntariado en clínicas legales', 4 FROM team_members WHERE slug = 'jorge-ramirez' ON CONFLICT DO NOTHING;

-- ============================================================
-- 16. VERIFICACIÓN: Consultas de prueba
-- ============================================================
-- Ver todos los miembros
SELECT id, name, role, slug FROM team_members ORDER BY sort_order;

-- Ver miembro completo con subqueries
SELECT
  tm.name,
  tm.role,
  tm.slug,
  (SELECT json_agg(json_build_object('degree', tme.degree, 'institution', tme.institution, 'year', tme.year) ORDER BY tme.sort_order)
   FROM team_member_education tme WHERE tme.member_id = tm.id) AS education,
  (SELECT json_agg(json_build_object('position', tmx.position, 'company', tmx.company, 'period', tmx.period, 'description', tmx.description) ORDER BY tmx.sort_order)
   FROM team_member_experience tmx WHERE tmx.member_id = tm.id) AS experience,
  (SELECT json_agg(tms.skill ORDER BY tms.sort_order)
   FROM team_member_skills tms WHERE tms.member_id = tm.id) AS skills,
  (SELECT json_agg(tma.achievement ORDER BY tma.sort_order)
   FROM team_member_achievements tma WHERE tma.member_id = tm.id) AS achievements,
  (SELECT json_agg(tmi.interest ORDER BY tmi.sort_order)
   FROM team_member_interests tmi WHERE tmi.member_id = tm.id) AS interests
FROM team_members tm
WHERE tm.is_active = true
ORDER BY tm.sort_order;

-- ============================================================
-- FIN DEL SCRIPT
-- ============================================================
