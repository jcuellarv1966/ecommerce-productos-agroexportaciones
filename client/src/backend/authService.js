/**
 * authService.js
 * Servicio de autenticación con Supabase Auth.
 * Gestiona el registro, inicio de sesión y sesiones de usuario.
 */

import { supabase } from '../lib/supabase';

/**
 * Registra un nuevo usuario en la plataforma.
 * El trigger de la base de datos creará automáticamente su perfil.
 * @param {string} email
 * @param {string} password
 * @param {object} metadata - { full_name, role: 'buyer' | 'producer' }
 */
export const signUp = async (email, password, metadata = {}) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: metadata.full_name || '',
        role: metadata.role || 'buyer',
        company_name: metadata.company_name || '',
        country: metadata.country || '',
        user_type: metadata.role === 'producer' ? 'seller' : 'buyer'
      },
    },
  });
  return { data, error };
};

/**
 * Inicia sesión con email y contraseña.
 * @param {string} email
 * @param {string} password
 */
export const signIn = async (email, password) => {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  return { data, error };
};

/**
 * Inicia sesión con Google OAuth.
 * Redirige al callback configurado en el Panel de Supabase.
 */
export const signInWithGoogle = async () => {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}/auth/callback`,
    },
  });
  return { data, error };
};

/**
 * Cierra la sesión del usuario actual.
 */
export const signOut = async () => {
  const { error } = await supabase.auth.signOut();
  return { error };
};

/**
 * Obtiene el usuario actualmente autenticado.
 */
export const getCurrentUser = async () => {
  const { data: { user }, error } = await supabase.auth.getUser();
  return { user, error };
};

/**
 * Obtiene el perfil completo del usuario autenticado (incluyendo su rol).
 */
export const getMyProfile = async () => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: new Error('No hay sesión activa') };

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  return { data, error };
};

/**
 * Actualiza el perfil del usuario autenticado.
 * @param {object} updates - Campos a actualizar del perfil.
 */
export const updateMyProfile = async (updates) => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: new Error('No hay sesión activa') };

  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', user.id)
    .select()
    .single();

  return { data, error };
};

/**
 * Envía un correo de recuperación de contraseña.
 * @param {string} email
 */
export const resetPassword = async (email) => {
  const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/auth/reset-password`,
  });
  return { data, error };
};

/**
 * Escucha los cambios de estado de autenticación en tiempo real.
 * @param {function} callback - Función a ejecutar cuando el estado cambie.
 * @returns Función para cancelar la suscripción (unsubscribe).
 */
export const onAuthStateChange = (callback) => {
  const { data: { subscription } } = supabase.auth.onAuthStateChange(
    (event, session) => callback(event, session)
  );
  return () => subscription.unsubscribe();
};
