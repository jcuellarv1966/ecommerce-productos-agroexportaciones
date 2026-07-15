# Scripts de base de datos — Guía de ejecución

Guía para reconstruir y verificar los datos de exportación de Áncash (MVP demo).

## Requisitos

- Node.js instalado, dependencias del proyecto (`npm install`).
- Archivo `.env` con:
  - `SUPABASE_URL`
  - `SUPABASE_SERVICE_KEY` (service role — necesaria para escribir).
- **Nota:** la conexión directa por Postgres (puerto 5432/6543) está cerrada.
  Todos los scripts de Node usan la **API REST de Supabase** (funciona).
  Los `.sql` se ejecutan **pegándolos en el Supabase SQL Editor**.

---

## Orden de ejecución (reconstruir desde cero)

### 1. Esquema base — *Supabase SQL Editor*

Ejecutar en orden todas las migraciones:

- `db/migrations/*.sql` (esquema base, incluye `14_create_market_transactions.sql`)
- `supabase/migrations/*.sql` (96 → 999)

### 2. Datos maestros / seeds — *Supabase SQL Editor*

```
db/seeds/03_producers.sql
db/seeds/55_fix_all_producers_products.sql
supabase/migrations/107_add_products_cafetal_conchucos.sql
```

### 3. KPIs reales de exportación — *Supabase SQL Editor*

```
supabase/migrations/116_fix_producers_real_data.sql
```

Fija `export_volume_tons` y `export_volume_source` reales para los 20 productores
activos y reetiqueta los productos por productor.

### 4. Regenerar transacciones (multi-año) — *terminal*

```bash
node db/scripts/regenerate_transactions_multiyear.js --dry-run   # validar (no escribe)
node db/scripts/regenerate_transactions_multiyear.js             # aplicar
```

Borra `market_transactions` 2022–2026 y regenera ~22,600 transacciones donde
**cada productor-año suma exactamente `export_volume_tons × 1.08^k`**
(crecimiento 8% anual, estacionalidad, destinos/puertos/incoterms por zona).

### 5. Verificar — *elige uno*

```bash
node db/scripts/verify_regen_118.js            # coherencia por productor-año
node db/scripts/run_dashboard_summary_118.js   # tendencia + top productores/destinos
```

o en el **SQL Editor**:

```
supabase/migrations/119_dashboard_summary_verify.sql
```

Resultado esperado: **100% coherente** (todo `diff_pct = 0.0`).

---

### 6. Galería de imágenes de productos — *terminal*

Los 43 productos activos deben tener al menos 4 imágenes cada uno.

```bash
# Insertar 1 imagen para productos sin ninguna (ya hecho, cubre 39/43):
node db/scripts/insert_missing_product_images.js

# Subir galería de 4 imágenes a Supabase Storage (position 0–3):
node db/scripts/add_gallery_images.js --dry-run   # validar
node db/scripts/add_gallery_images.js             # aplicar
```

`add_gallery_images.js` borra las imágenes anteriores de esos 4 productos,
sube 4 nuevas desde Pexels al bucket `product-images` y crea las filas en
`product_images`. Reutilizable: editar el array `PRODUCTS` para otros productos.

---

## Respaldo antes del demo — *terminal*

```bash
node db/scripts/backup_db_118.js
```

Exporta 9 tablas a JSON + CSV en `backups/db_<timestamp>/` (excluido de git).

---

## Scripts que NO se deben ejecutar (obsoletos / diagnóstico)

| Script | Motivo |
|--------|--------|
| `supabase/migrations/118_reconcile_transaction_volumes.sql` | Obsoleto: la regeneración (paso 4) lo reemplaza. |
| `supabase/migrations/117_verify_producers_real_data.sql` | Solo lectura, opcional. |
| `check_prices_118.js` | Diagnóstico de precios (ya usado). |
| `run_prevuelo_118.js` | Diagnóstico pre-vuelo (ya usado). |
| `etl_generate_transactions.js` | Generador antiguo; omite cultivos con `tariff_code` NULL. Reemplazado por `regenerate_transactions_multiyear.js`. |

---

## Resumen rápido (día del demo)

La BD ya está en el estado final correcto. Si algo se rompe, para restaurar:

1. Verificar: `node db/scripts/run_dashboard_summary_118.js`
2. Verificar imágenes: `node -e "..."` (consultar product_images vs products activos)
3. Si falla, re-ejecutar paso 4 (regeneración) y volver a verificar.
4. Si faltan imágenes, ejecutar paso 6.
5. Respaldo disponible en `backups/`.
