# Migración 114: Imágenes de Productos (Pexels)

## Objetivo
Asignar imágenes de Pexels a todos los productos activos del e-commerce B2B de agroexportaciones del departamento de Ancash, Perú.

## Resultado
- **54 productos activos** con 4 imágenes cada uno
- **216 imágenes totales** de Pexels (licencia CC0)
- Imágenes eliminadas: 180 (rutas antiguas de storage local)

## Productos con imágenes
| Categoría | Productos | Slugs |
|-----------|-----------|-------|
| Palta Hass | 8 | palta-hass, palta-hass-fundo-paltos, palta-hass-rio-allmay-c9999999, palta-hass-westfalia-d0000005, palta-hass-estanislao-del-chimu-d1064453, palta-hass-apropach-d0000013, palta-hass-congelada-chavin, palta-zutano-estanislao |
| Mango Kent | 5 | mango-kent, mango-kent-misate, mango-kent-ht-casma, mango-kent-westfalia-d0000006, mango-kent-deshidratado-d4bff1f7 |
| Arándanos | 7 | arandano-mv-berries, arandano-o-blue-berry, arandano-de-sierra-athos-d0000014, arandano-fresco-green-vegetables, arandano-fresco-huarmey, arandano-fresco-intipa, arandano-iqf-chavin, arandano-westfalia-b0000004 |
| Espárragos | 2 | esparrago-verde-huarmey, esparrago-verde-athos |
| Granadas | 3 | granada-wonderful, granada-wonderful-athos, granada-iqf-chavin |
| Uvas | 3 | uva-red-globe, uva-red-globe-estanislao-del-chimu-92a83266, uva-iqf-chavin |
| Cítricos | 1 | limon-tahiti |
| Frutos rojos | 2 | frambuesa-fresca-agronesis, zarzamora |
| Aguaymanto | 2 | aguaymanto, aguaymanto-deshidratado-d4bff1f7 |
| Chirimoyas | 2 | chirimoya-cumbe-b1981e56, chirimoya-iqf-chavin |
| Maracuyás | 2 | maracuya, maracuya-iqf-chavin |
| Fresa | 1 | fresa-iqf-chavin |
| Piña | 1 | pina-deshidratada-d4bff1f7 |
| Camote | 1 | camote-iqf-chavin |
| Arvejas | 2 | arveja-china-fresca, arveja-dulce-fresca |
| Frejol | 1 | frejol-fresco |
| Ajíes | 1 | ajies-capcicum |
| Hortalizas | 1 | hortalizas-organicas-mixtas |
| Holantao | 1 | holantao-fresco-green-vegetables |
| Hierbas | 1 | hierbas-aromaticas-green-vegetables |
| Aceite Palta | 3 | aceite-palta-nutriavo, aceite-palta-aromatizado-nutriavo, aceite-de-palta-extra-virgen-rio-allmay-c9999999 |
| Procesados | 3 | pulpa-frutas-alysol, mermelada-frutos-bosque-alysol, nectar-frutos-bosque-alysol |

## Estructura de imágenes
Cada producto tiene 4 imágenes con:
- `position: 0` → Imagen principal (portada)
- `position: 1` → Imagen secundaria (detail 1)
- `position: 2` → Imagen terciaria (detail 2)
- `position: 3` → Imagen cuaternaria (detail 3)

## Archivos
- `db/scripts/run_migration_114_product_images.js` → Script de inserción (corregido: sin columna `is_primary`)
- `db/seeds/05_product_images.sql` → Seed original (eliminado del conteo)
- `db/seeds/14_product_images_new.sql` → Seed adicional (eliminado del conteo)
