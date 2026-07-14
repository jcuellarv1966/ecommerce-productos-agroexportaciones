import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  const errorMsg = '[Admin Supabase] Faltan variables de entorno: VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY son requeridas';
  console.error(errorMsg);
  throw new Error(errorMsg);
}

const isProxy = supabaseUrl?.startsWith('/') ?? false;

export const supabase = createClient(
  isProxy ? 'http://localhost' : supabaseUrl,
  supabaseAnonKey,
  {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
    },
    global: {
      fetch: isProxy
        ? async (url, options) => {
            const u = new URL(url);
            return fetch(`/supabase${u.pathname}${u.search}`, options);
          }
        : undefined,
    },
  },
);
