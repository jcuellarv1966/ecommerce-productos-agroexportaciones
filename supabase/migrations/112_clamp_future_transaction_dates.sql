-- MIGRACIÓN 112: Reajustar fechas futuras del seed original a <= 2026-07-14
-- (las fechas se generaron sin cota superior; se corrigen a fechas reales pasadas)
-- Idempotente: solo afecta filas con date > 2026-07-14.

UPDATE public.market_transactions SET date = tmp.newdate
FROM (VALUES
  ('AGX-2026-0909', '2025-01-06'), ('AGX-2026-0908', '2024-09-01'), ('AGX-2026-0907', '2024-04-17'), ('AGX-2026-0905', '2025-07-02'), ('AGX-2026-0904', '2025-07-07'), ('AGX-2026-0902', '2026-06-08'), ('AGX-2026-0901', '2026-02-20'), ('AGX-2026-0812', '2024-07-07'), ('AGX-2026-0811', '2025-04-08'), ('AGX-2026-0810', '2025-01-17'), ('AGX-2026-0809', '2024-01-03'), ('AGX-2026-0808', '2026-06-18'), ('AGX-2026-0807', '2024-08-20'), ('AGX-2026-0806', '2024-06-08'), ('AGX-2026-0804', '2025-12-01'), ('AGX-2026-0802', '2024-07-28'), ('AGX-2026-0801', '2025-04-21'), ('AGX-2026-0712', '2025-12-14'), ('AGX-2026-0711', '2024-01-26'), ('AGX-2026-0710', '2025-06-21'), ('AGX-2026-0709', '2025-07-19'), ('AGX-2026-0708', '2025-03-03')
) AS tmp(code, newdate)
WHERE market_transactions.code = tmp.code AND market_transactions.date > '2026-07-14';
