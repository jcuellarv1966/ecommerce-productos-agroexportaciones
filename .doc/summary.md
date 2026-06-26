# Sesión: Completar datos de productores y certificaciones

## Problema
2 productores (Parcelas Marco - Pamparomás y Fundos Provincia del Santa) no tenían productos asignados ni certificaciones.

## Investigación
- **Parcelas Marco - Pamparomás** (Callejón de Huaylas, 2800 msnm): berries orgánicos de altura → Frambuesa Orgánica
- **Fundos Provincia del Santa** (valle costero de Santa): frutas tropicales de costa → Maracuyá

## Cambios realizados

### 1. `db/seeds/06_product_certifications.sql` — Reescrito
- Certificaciones correctas por producto según su tipo y mercado destino
- Cada producto usa su propio slug para hacer JOIN preciso
- Todos los productos existentes tienen certificaciones SENASA + Global GAP + certificaciones específicas (Orgánico, HACCP, etc.)

### 2. `db/seeds/13_complete_producer_data.sql` — Nuevo
- **Paso 1**: 2 nuevos productos (`frambuesa-organica`, `maracuya`)
- **Paso 2**: product_producers N:M — cruces por zona entre productores y productos (ej: palta-hass compartido entre Fundos Valle Fortaleza y Fundos Provincia del Santa)
- **Paso 3**: Certificaciones para los 2 nuevos productos

### 3. `db/seeds/05_product_images.sql` — Editado
- Imágenes añadidas para `frambuesa-organica` (4 de frambuesa)
- Imágenes añadidas para `maracuya` (4 de maracuyá/passion fruit desde Pexels)

### 4. `db/seeds/12_producer_certifications.sql` — Nuevo (commit previo, sesión anterior)
- Certificaciones a nivel de empresa/productor (N:M)
- Todos los 8 productores con certificaciones según su perfil exportador
- Incluye BRC para productores orientados a mercado asiático/europeo

### 5. `supabase/migrations/create_producer_certifications.sql` — Nuevo (commit previo)
- Tabla `producer_certifications` (producer_id, certification_id)
- RLS: admins gestionan todo, productores ven las suyas, público ve todas

## Orden de ejecución SQL

```
 1. 01_create_schema.sql
 2. 02_seed_users.sql
 3. 03_seed_producers.sql
 4. 04_seed_products.sql
 5. 05_product_images.sql       ← actualizado con imágenes nuevos
 6. 06_product_certifications.sql ← reescrito con certs correctas
 7. ... (schema migrations)
 8. 12_producer_certifications.sql ← certificaciones a nivel empresa
 9. 13_complete_producer_data.sql ← NUEVO (productos + N:M + certs)
```

## Notas
- Los nuevos productos usan IDs fijos (`c9999999-9999-9999-9999-999999999991` y `c9999999-9999-9999-9999-999999999992`) para evitar duplicados en re-ejecuciones.
- `producer_certifications` (nivel empresa) ≠ `product_certifications` (nivel producto): ambos existen y se usan en distintos contextos del admin.
