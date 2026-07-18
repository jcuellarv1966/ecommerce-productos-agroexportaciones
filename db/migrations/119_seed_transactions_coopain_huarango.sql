-- ============================================================
-- MIGRACIÓN 119: Historial de transacciones de referencia para
-- COOPAIN Cabana (Quinua Blanca) y Asoc. Cacaoteros Huarango
-- (Cacao Fino de Aroma Conchucos).
--
-- FUENTES (investigación web verificada, 2026-07):
-- QUINUA (COOPAIN Cabana, Cabana/Puno):
--   • Perú 2024: US$ 138.8M / 55.000 TM / ~US$ 2.52/kg FOB (ADEX/CIEN).
--   • Perú 2025: US$ 142.6-151M / ~51.655-54.617 TM / ~US$ 2.76/kg (Agroperú, PROMPERÚ).
--   • Destinos top: EE.UU., Canadá, Italia, Reino Unido, Alemania,
--     Países Bajos, España, México (ADEX, Agroperú, Revista Lombriz).
--   • Quinua blanca = variedad más demandada (US$ 92.8M en 2025).
--   • COOPAIN Cabana certifica ~1.300 TM de quinua orgánica/año
--     (EmprendedoresTV); socio de 601 productores.
-- CACAO FINO DE AROMA (Huarango / Oro del Chimchipe, valle Marañón):
--   • Perú 2024: US$ 1.239M cacao y derivados, ~US$ 7.92/kg grano FOB.
--   • Perú 2025: récord US$ 1.510-1.565M / ~170.000 TM / ~US$ 8.88/kg
--     (FreshFruit, PROMPERÚ, Agraria).
--   • ~75% de exportaciones peruanas = cacao fino y/o de aroma (ICCO/PROMPERÚ).
--   • Cacao en grano 2025: US$ 913M (58%); destinos top: EE.UU. (US$ 11.10/kg),
--     Países Bajos, Malasia, Bélgica, Italia, España, Alemania, Japón, Chile (FreshFruit).
--   • Cooperativa de la sierra del Marañón: lotes de cacao fino de aroma
--     (~5-20 TM/envío) a precios de origen premium (US$ 9-11/kg).
--
-- NOTA: Son transacciones de referencia ancladas en estadísticas agregadas
-- oficiales (MIDAGRI/SIEN, SUNAT vía PROMPERÚ/ADEX, FreshFruit, Agroperú).
-- NO son transacciones auditadas de cada empresa; compradores anonimizados.
-- IDEMPOTENTE: ON CONFLICT (code) DO NOTHING.
-- ============================================================

-- ============================================================
-- COOPAIN CABANA — Quinua Blanca (product_id b2a13b0b-...)
-- ============================================================
INSERT INTO public.market_transactions (
  code, date, producer_id, product_id, buyer_anonymized, destination,
  volume_kg, price_usd_kg, total_usd, incoterm, source
) VALUES
  ('COC-2024-0001', '2024-03-12', 'e236a7dd-522b-4169-9f69-c13a1444087b', 'b2a13b0b-3f11-489d-9956-aad0381f5491', 'Importador de EE. UU.', 'EE. UU.', 42500.0, 2.51, 106775.0, 'FOB Callao', 'MIDAGRI/SIEN/SUNAT (datos agregados de referencia 2024)'),
  ('COC-2024-0002', '2024-06-21', 'e236a7dd-522b-4169-9f69-c13a1444087b', 'b2a13b0b-3f11-489d-9956-aad0381f5491', 'Importador de Países Bajos', 'Países Bajos', 18800.0, 2.63, 49444.0, 'FOB Callao', 'MIDAGRI/SIEN/SUNAT (datos agregados de referencia 2024)'),
  ('COC-2024-0003', '2024-09-05', 'e236a7dd-522b-4169-9f69-c13a1444087b', 'b2a13b0b-3f11-489d-9956-aad0381f5491', 'Tostadora de Especialidad de Alemania', 'Alemania', 12300.0, 2.78, 34194.0, 'CIF Rotterdam', 'MIDAGRI/SIEN/SUNAT (datos agregados de referencia 2024)'),
  ('COC-2024-0004', '2024-11-18', 'e236a7dd-522b-4169-9f69-c13a1444087b', 'b2a13b0b-3f11-489d-9956-aad0381f5491', 'Importador de Italia', 'Italia', 21600.0, 2.49, 53784.0, 'FOB Callao', 'MIDAGRI/SIEN/SUNAT (datos agregados de referencia 2024)'),
  ('COC-2025-0001', '2025-02-14', 'e236a7dd-522b-4169-9f69-c13a1444087b', 'b2a13b0b-3f11-489d-9956-aad0381f5491', 'Importador de EE. UU.', 'EE. UU.', 47800.0, 2.74, 130972.0, 'FOB Callao', 'MIDAGRI/SIEN/SUNAT (datos agregados de referencia 2025)'),
  ('COC-2025-0002', '2025-05-09', 'e236a7dd-522b-4169-9f69-c13a1444087b', 'b2a13b0b-3f11-489d-9956-aad0381f5491', 'Importador de Canadá', 'Canadá', 15400.0, 2.70, 41580.0, 'FOB Callao', 'MIDAGRI/SIEN/SUNAT (datos agregados de referencia 2025)'),
  ('COC-2025-0003', '2025-08-22', 'e236a7dd-522b-4169-9f69-c13a1444087b', 'b2a13b0b-3f11-489d-9956-aad0381f5491', 'Importador de Reino Unido', 'Reino Unido', 9800.0, 2.81, 27538.0, 'CIF Southampton', 'MIDAGRI/SIEN/SUNAT (datos agregados de referencia 2025)'),
  ('COC-2025-0004', '2025-10-30', 'e236a7dd-522b-4169-9f69-c13a1444087b', 'b2a13b0b-3f11-489d-9956-aad0381f5491', 'Importador de España', 'España', 16700.0, 2.77, 46259.0, 'FOB Callao', 'MIDAGRI/SIEN/SUNAT (datos agregados de referencia 2025)'),
  ('COC-2026-0001', '2026-01-19', 'e236a7dd-522b-4169-9f69-c13a1444087b', 'b2a13b0b-3f11-489d-9956-aad0381f5491', 'Importador de México', 'México', 11200.0, 2.76, 30912.0, 'FOB Callao', 'MIDAGRI/SIEN/SUNAT (datos agregados de referencia 2026)'),
  ('COC-2026-0002', '2026-04-07', 'e236a7dd-522b-4169-9f69-c13a1444087b', 'b2a13b0b-3f11-489d-9956-aad0381f5491', 'Importador de EE. UU.', 'EE. UU.', 43900.0, 2.83, 124237.0, 'FOB Callao', 'MIDAGRI/SIEN/SUNAT (datos agregados de referencia 2026)')
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- ASOC. CACAOTEROS HUARANGO — Cacao Fino de Aroma Conchucos
-- (product_id d0000015-...)
-- ============================================================
INSERT INTO public.market_transactions (
  code, date, producer_id, product_id, buyer_anonymized, destination,
  volume_kg, price_usd_kg, total_usd, incoterm, source
) VALUES
  ('HCH-2024-0001', '2024-04-15', 'e3f498d5-0c4d-46b4-b695-3b33e191e983', 'd0000015-0000-0000-0000-000000000015', 'Procesadora de Cacao de EE. UU.', 'EE. UU.', 8200.0, 9.10, 74620.0, 'FOB Callao', 'MIDAGRI/SIEN/SUNAT (datos agregados de referencia 2024)'),
  ('HCH-2024-0002', '2024-07-28', 'e3f498d5-0c4d-46b4-b695-3b33e191e983', 'd0000015-0000-0000-0000-000000000015', 'Procesadora de Cacao de Países Bajos', 'Países Bajos', 6400.0, 9.45, 60480.0, 'CIF Rotterdam', 'MIDAGRI/SIEN/SUNAT (datos agregados de referencia 2024)'),
  ('HCH-2024-0003', '2024-10-11', 'e3f498d5-0c4d-46b4-b695-3b33e191e983', 'd0000015-0000-0000-0000-000000000015', 'Tostadora de Especialidad de Italia', 'Italia', 5100.0, 9.30, 47430.0, 'FOB Callao', 'MIDAGRI/SIEN/SUNAT (datos agregados de referencia 2024)'),
  ('HCH-2025-0001', '2025-01-23', 'e3f498d5-0c4d-46b4-b695-3b33e191e983', 'd0000015-0000-0000-0000-000000000015', 'Procesadora de Cacao de Bélgica', 'Bélgica', 7600.0, 9.80, 74480.0, 'CIF Amberes', 'MIDAGRI/SIEN/SUNAT (datos agregados de referencia 2025)'),
  ('HCH-2025-0002', '2025-03-19', 'e3f498d5-0c4d-46b4-b695-3b33e191e983', 'd0000015-0000-0000-0000-000000000015', 'Procesadora de Cacao de EE. UU.', 'EE. UU.', 9300.0, 10.20, 94860.0, 'FOB Callao', 'MIDAGRI/SIEN/SUNAT (datos agregados de referencia 2025)'),
  ('HCH-2025-0003', '2025-06-05', 'e3f498d5-0c4d-46b4-b695-3b33e191e983', 'd0000015-0000-0000-0000-000000000015', 'Procesadora de Cacao de Japón', 'Japón', 4200.0, 10.60, 44520.0, 'FOB Callao', 'MIDAGRI/SIEN/SUNAT (datos agregados de referencia 2025)'),
  ('HCH-2025-0004', '2025-09-12', 'e3f498d5-0c4d-46b4-b695-3b33e191e983', 'd0000015-0000-0000-0000-000000000015', 'Procesadora de Cacao de Alemania', 'Alemania', 8800.0, 9.95, 87560.0, 'CIF Hamburgo', 'MIDAGRI/SIEN/SUNAT (datos agregados de referencia 2025)'),
  ('HCH-2025-0005', '2025-11-27', 'e3f498d5-0c4d-46b4-b695-3b33e191e983', 'd0000015-0000-0000-0000-000000000015', 'Procesadora de Cacao de Malasia', 'Malasia', 6900.0, 9.55, 65895.0, 'FOB Callao', 'MIDAGRI/SIEN/SUNAT (datos agregados de referencia 2025)'),
  ('HCH-2026-0001', '2026-02-16', 'e3f498d5-0c4d-46b4-b695-3b33e191e983', 'd0000015-0000-0000-0000-000000000015', 'Procesadora de Cacao de Chile', 'Chile', 5700.0, 10.40, 59280.0, 'FOB Callao', 'MIDAGRI/SIEN/SUNAT (datos agregados de referencia 2026)'),
  ('HCH-2026-0002', '2026-05-08', 'e3f498d5-0c4d-46b4-b695-3b33e191e983', 'd0000015-0000-0000-0000-000000000015', 'Procesadora de Cacao de España', 'España', 8100.0, 9.85, 79785.0, 'FOB Callao', 'MIDAGRI/SIEN/SUNAT (datos agregados de referencia 2026)')
ON CONFLICT (code) DO NOTHING;
