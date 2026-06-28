-- ============================================================
-- MIGRACIÓN 44: Agregar columna file_url a documents y seed
-- ============================================================

ALTER TABLE public.documents
  ADD COLUMN IF NOT EXISTS file_url TEXT;

-- Actualizar registros existentes con URLs de descarga reales
UPDATE public.documents SET file_url = CASE code
  WHEN 'SENASA · ANEXO 1.1.A'
    THEN 'https://www.gob.pe/institucion/senasa/informes-publicaciones/7625394-anexo-1-1-a-lineamientos-para-la-implementacion-del-manejo-integrado-de-plagas-mip'
  WHEN 'SENASA · ANEXO 1.1.B'
    THEN 'https://www.gob.pe/institucion/senasa/informes-publicaciones/7626242-anexo-1-1-b-lineamientos-mip-esparragos'
  WHEN 'SENASA · ANEXO 1.1.C'
    THEN 'https://cdn.www.gob.pe/uploads/document/file/9297545/7625407-anexo-1-1-c-dj.pdf'
  WHEN 'SENASA · ANEXO 1.2.A'
    THEN 'https://www.gob.pe/institucion/senasa/informes-publicaciones/7625627-anexo-1-2-a-registro-de-manejo-fitosanitario-y-check-list-de-evaluacion-y-supervision-de-lugar-de-produccion-certificado'
  WHEN 'SENASA · ANEXO 2.1'
    THEN 'https://www.gob.pe/institucion/senasa/informes-publicaciones/7626252-anexo-2-1-condiciones-para-el-transito-de-productos-vegetales-destinados-a-la-exportacion'
  WHEN 'SENASA · ANEXO 3.1'
    THEN 'https://www.gob.pe/institucion/senasa/campañas/135283-medidas-fitosanitarias-para-la-exportacion-de-productos-vegetales'
END
WHERE code IN (
  'SENASA · ANEXO 1.1.A',
  'SENASA · ANEXO 1.1.B',
  'SENASA · ANEXO 1.1.C',
  'SENASA · ANEXO 1.2.A',
  'SENASA · ANEXO 2.1',
  'SENASA · ANEXO 3.1'
);

-- Política RLS: permitir lectura pública de file_url
-- (ya existe política de SELECT que cubre todas las columnas)

-- Seed data también incluye file_url para nuevos inserts
