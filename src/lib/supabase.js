import { createClient } from '@supabase/supabase-js';

// ============================================================
// Cliente Supabase - VPS self-hosted (Dokploy)
// ============================================================

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('[Supabase] Faltan variables de entorno. Verifica tu archivo .env');
}

// Custom fetch para desarrollo con certificado self-signed en VPS
// En producción con certificado válido, esto no es necesario
const isDev = import.meta.env.DEV;
const customFetch = isDev && supabaseUrl?.startsWith('http://')
  ? async (url, options) => {
      // Para HTTP en desarrollo, usar fetch nativo
      return fetch(url, options);
    }
  : undefined;

// Cliente público (anon key) — usar en el frontend y operaciones de usuario
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
  global: {
    fetch: customFetch,
  },
});

