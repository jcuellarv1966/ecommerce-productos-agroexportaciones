============================================================
PLAN DE ACTUALIZACIÓN DE BASE DE DATOS
Productos Agroexportación - Región Áncash
============================================================

Fuentes consultadas (verificables):
1. SUNAT - Estadísticas de Comercio Exterior
   https://www.sunat.gob.pe/estad-comExt/
2. ComexPerú - Semanarios 1302-1320
   https://www.comexperu.org.pe
3. ADEX Data Trade
   https://www.adexdatatrade.com/
4. SEDIR - Servicio para el Desarrollo Integral Rural (Áncash)
   https://www.sedir.org.pe
5. MIDAGRI - Reportes agroexportaciones
   https://www.gob.pe/midagri
6. INEI - Compendio Estadístico Áncash 2025
   https://www.gob.pe/institucion/inei
7. PROMPERÚ / Exportemos.pe
   https://exportemos.pe
8. Fluctuante - Reporte Agroexportaciones Región Áncash 2024
   https://fluctuante.com
9. Agrodataperu - Exportaciones Agropecuarias Perú
   https://agrodataperu.com
10. Agraria.pe - Noticias sector agrario
    https://agraria.pe

Resumen de hallazgos:

=== Exportaciones totales de Áncash 2025 ===
- US$ 6,738 millones (5to lugar nacional)
- Crecimiento: +8.6% vs 2024
- Sector agropecuario: US$ 352 millones (no tradicional)
- Arándanos frescos: US$ 103 millones (+1.9%) - líder agroexportador
- Principales destinos: China (US$4,774M), España (US$226M), Alemania (US$212M)

=== Productos agropecuarios principales (ene-ago 2024) ===
 1. Mango:      US$ 60M (+67%)
 2. Palta:      US$ 60M (+3%)
 3. Arándanos:  US$ 43M (+26%)
 4. Arvejas:    US$ 20M (+54%)
 5. Espárragos: US$ 19M (-6%)

=== Palta Orgánica (Áncash lider nacional) ===
- 2021: 68% participación nacional
- 2022: 57%
- 2023: 82% (pico histórico)
- 2024: 51%
- 2025 (ene-nov): 45%, 7,252.86 ton, US$15.8M FOB

=== Scripts incluidos ===
1. 01_update_products_catalog.sql
   - Agregar nuevos productos: Arvejas, Uva Red Globe, Granada, derivados
   - Actualizar precios FOB según fuentes 2025-2026

2. 02_update_sunat_stats_q2_2026.sql
   - Datos SUNAT Q2 2026 (abril, mayo, junio)
   - Palta, arándanos, mango, espárragos, quinua, café, cacao, chía

3. 03_update_sector_highlights.sql
   - Resumen anual Áncash 2025
   - Indicadores sectoriales actualizados

4. 04_update_top_products_ytd.sql
   - Ranking YTD de productos de exportación
   - Datos específicos de Áncash

5. 05_update_daily_summary.sql
   - Resumen diario de actividad exportadora

============================================================
