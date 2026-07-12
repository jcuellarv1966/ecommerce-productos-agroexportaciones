import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('[Supabase] Faltan variables de entorno');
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

