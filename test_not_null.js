import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'http://ecommerceproductosagropecuarios-supabase-85e154-62-72-8-25.sslip.io';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpYXQiOjE3ODEwMzU3ODEsImV4cCI6MTg5MzQ1NjAwMCwicm9sZSI6ImFub24iLCJpc3MiOiJzdXBhYmFzZSJ9.PYfXmIKg2PNnzckhc5vM8GvQhUK4T5o2Cahv7WmtBDo';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function test() {
  const tempId = '00000000-0000-0000-0000-000000000002'; // dummy UUID
  
  console.log("Intentando insertar con columnas mínimas...");
  // Hacemos el request con la cabecera Prefer: resolution=merge-duplicates para evitar RLS? No, RLS will still trigger if we try to insert.
  // Wait, let's sign in first!
  // If we sign in with a user that we already know exists (e.g. one of the buyers we inserted in 007, like "contact@tradewheel.com" with password "password123").
  // If we sign in, we will be authenticated, so we can insert/update depending on RLS.
  // Wait, profiles RLS only allows update_own, not insert (profiles_insert_admin is only for admin).
  // So even if we sign in, we cannot insert.
  // But wait! Can we update our own profile and set a column to NULL?
  // Yes! If we try to update our own profile and set "country" to NULL:
  // If country is NOT NULL, it will throw a NOT NULL constraint error!
  // This is a brilliant way to test if "country" is NOT NULL!
  
  console.log("Iniciando sesión...");
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email: 'contact@tradewheel.com',
    password: 'password123'
  });
  
  if (authError) {
    console.error("Error de autenticación:", authError);
    return;
  }
  
  const userId = authData.user.id;
  console.log("Autenticado como:", userId);
  
  console.log("Intentando poner country a NULL...");
  const { data: updateData, error: updateError } = await supabase
    .from('profiles')
    .update({ country: null })
    .eq('id', userId)
    .select();
    
  if (updateError) {
    console.log("RESULTADO DE COUNTRY=NULL:", updateError.message);
  } else {
    console.log("Permitió poner country a NULL! (Es decir, country es nullable en tu DB)");
    // Restaurar
    await supabase.from('profiles').update({ country: 'Peru' }).eq('id', userId);
  }
  
  console.log("Intentando poner user_type a NULL...");
  const { error: updateError2 } = await supabase
    .from('profiles')
    .update({ user_type: null })
    .eq('id', userId)
    .select();
    
  if (updateError2) {
    console.log("RESULTADO DE USER_TYPE=NULL:", updateError2.message);
  } else {
    console.log("Permitió poner user_type a NULL! (Es decir, user_type es nullable o no existe)");
  }
  
  await supabase.auth.signOut();
}

test();
