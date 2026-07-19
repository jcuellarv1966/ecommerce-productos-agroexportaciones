import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  const errorMsg = '[Admin Supabase] Faltan variables de entorno: VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY son requeridas';
  console.error(errorMsg);
  throw new Error(errorMsg);
}

const isProxy = supabaseUrl?.startsWith('/') ?? false;

// When VITE_SUPABASE_URL is a proxy path (e.g. /supabase), call Supabase directly
// over HTTPS instead of going through the Vite dev proxy, which can return 502
// under load and adds latency. Supabase has CORS enabled, so the browser can
// reach it directly.
const REAL_SUPABASE_URL = 'https://agroexportaciones-ancash-supabase.educadigital.cloud';

export const supabase = createClient(
  isProxy ? REAL_SUPABASE_URL : supabaseUrl,
  supabaseAnonKey,
  {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
    },
  },
);
