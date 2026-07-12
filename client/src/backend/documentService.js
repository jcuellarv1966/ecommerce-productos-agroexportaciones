/**
 * documentService.js
 * Servicio para gestionar los documentos normativos y de apoyo.
 * Intenta Supabase y usa datos mock como fallback silencioso.
 */

import { supabase } from '../lib/supabase';
import { DOCUMENTS } from '../data/mockData';

/**
 * Obtiene todos los documentos disponibles.
 * @param {string} type - Tipo de documento (opcional): 'Protocolo MIP', 'Formato SENASA', 'Reglamento'.
 * @returns {Promise<{data: Array, error: object}>}
 */
export const getDocuments = async (type = null) => {
  try {
    let query = supabase
      .from('documents')
      .select('*')
      .order('date', { ascending: false });

    if (type) {
      query = query.eq('type', type);
    }

    const { data, error } = await query;

    if (!error && data) {
      return { data, error: null };
    }
  } catch {
    // Supabase no disponible o tabla inexistente — usar fallback
  }

  // Fallback a datos mock
  let fallback = [...DOCUMENTS].sort((a, b) => b.date.localeCompare(a.date));
  if (type) fallback = fallback.filter(d => d.type === type);
  return { data: fallback, error: null };
};

/**
 * Obtiene un documento específico por su ID.
 * @param {string} documentId - ID del documento.
 */
export const getDocumentById = async (documentId) => {
  try {
    const { data, error } = await supabase
      .from('documents')
      .select('*')
      .eq('id', documentId)
      .single();

    if (!error && data) {
      return { data, error: null };
    }
  } catch {
    // Fallback
  }

  const fallback = DOCUMENTS.find(d => d.id === documentId) || null;
  return { data: fallback, error: null };
};

/**
 * Obtiene documentos por tipo.
 * @param {string} type - Tipo de documento.
 */
export const getDocumentsByType = async (type) => {
  try {
    const { data, error } = await supabase
      .from('documents')
      .select('*')
      .eq('type', type)
      .order('date', { ascending: false });

    if (!error && data) {
      return { data, error: null };
    }
  } catch {
    // Fallback
  }

  const fallback = DOCUMENTS
    .filter(d => d.type === type)
    .sort((a, b) => b.date.localeCompare(a.date));
  return { data: fallback, error: null };
};
