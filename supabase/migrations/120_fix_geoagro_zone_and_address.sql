-- Migration 120: Corregir zona y dirección de GEOAGRO S.A.C.
-- Geoagro está en Carhuaz, provincia de Carhuaz → Callejón de Huaylas (NO Conchucos/Marañón)
-- Fuentes verificadas: SUNAT Ficha RUC 20542035863, Páginas Amarillas, DePeru.com, UniversidadPeru.com
BEGIN;

-- 1) Corregir zona de GEOAGRO: marañon → callejon_de_huaylas
--    Carhuaz es una de las 5 provincias del Callejón de Huaylas (Huaraz, Huaylas, Yungay, Carhuaz, Recuay)
UPDATE producers
SET zone = 'callejon_de_huaylas',
    address = 'Carhuaz, Callejón de Huaylas, Áncash, Perú',
    updated_at = now()
WHERE id = 'd4a66109-126c-44a6-8625-e5c4081f25e9';

-- 2) Corregir bio del perfil para reflejar la ubicación real
UPDATE profiles
SET bio = 'Empresa ancashina radicada en Carhuaz (Callejón de Huaylas) especializada en chirimoya variedad Cumbe, con acopio y acondicionamiento para mercados de fruta fresca gourmet.',
    updated_at = now()
WHERE id = 'a46a6154-ca34-4c1b-9aee-388f6095d4af';

-- 3) Corregir descripción del producto Chirimoya Cumbe (ubicación geográfica)
UPDATE products
SET description = 'Chirimoya variedad Cumbe procedente del Callejón de Huaylas (Áncash), fruta gourmet de pulpa cremosa para mercados premium.',
    updated_at = now()
WHERE slug = 'chirimoya-cumbe-b1981e56';

COMMIT;
