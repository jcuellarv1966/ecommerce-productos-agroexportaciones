import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.VITE_SUPABASE_ANON_KEY
);

async function testSignup() {
  console.log('Probando signup...');
  const { data, error } = await supabase.auth.signUp({
    email: `test${Date.now()}@test.com`,
    password: 'Password123!',
    options: {
      data: {
        full_name: 'Test User',
        role: 'buyer'
      }
    }
  });

  if (error) {
    console.error('Error detallado de SignUp:', error);
  } else {
    console.log('Usuario creado con éxito:', data.user?.id);
  }
}

testSignup();
