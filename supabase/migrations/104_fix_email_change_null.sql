-- ============================================================
-- FIX DEFINITIVO 3: email_change nulo
-- ============================================================

-- El volcado de datos reveló que la columna "email_change" está en NULL.
-- La documentación de Supabase y GoTrue especifica que "email_change"
-- debe ser siempre un string vacío ('') y NUNCA nulo, de lo contrario
-- provoca "Database error querying schema".

UPDATE auth.users
SET email_change = ''
WHERE email_change IS NULL;
