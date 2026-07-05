CREATE OR REPLACE FUNCTION public.refresh_mv_monthly_export_summary()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  REFRESH MATERIALIZED VIEW CONCURRENTLY public.mv_monthly_export_summary;
  RETURN 'OK';
EXCEPTION
  WHEN OTHERS THEN
    REFRESH MATERIALIZED VIEW public.mv_monthly_export_summary;
    RETURN 'OK (sin CONCURRENTLY)';
END;
$$;

GRANT EXECUTE ON FUNCTION public.refresh_mv_monthly_export_summary() TO anon, authenticated, service_role;
