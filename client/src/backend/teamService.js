/**
 * teamService.js
 * Servicio para gestionar el equipo de AgroAncash.
 * Intenta Supabase y usa datos mock como fallback silencioso.
 */

import { supabase } from '../lib/supabase';
import { TEAM as MOCK_TEAM } from '../data/mockData';

/**
 * Genera un slug a partir del nombre completo.
 */
const slugify = (name) =>
  name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');

/**
 * Transforma datos de la BD al formato esperado por el frontend (lista).
 * @param {Array} data - Datos crudos de Supabase.
 * @returns {Array} - Datos formateados.
 */
const formatTeamMember = (data) => {
  if (!data) return [];
  return data.map(member => ({
    name: member.name,
    role: member.role,
    photo: member.photo_initials,
    color: member.color_class,
    slug: member.slug || slugify(member.name),
    avatar_url: member.avatar_url || null,
  }));
};

/**
 * Transforma un miembro individual con todos sus datos relacionados.
 */
const formatMemberFull = (row, education, experience, skills, achievements, interests) => ({
  name: row.name,
  role: row.role,
  photo: row.photo_initials,
  color: row.color_class,
  avatar_url: row.avatar_url || null,
  slug: row.slug || slugify(row.name),
  email: row.email,
  phone: row.phone,
  location: row.location,
  birthday: row.birthday,
  bio: row.bio,
  education: (education || []).map(e => ({
    degree: e.degree,
    institution: e.institution,
    year: e.year,
  })),
  experience: (experience || []).map(e => ({
    position: e.position,
    company: e.company,
    period: e.period,
    description: e.description,
  })),
  skills: (skills || []).map(s => s.skill),
  achievements: (achievements || []).map(a => a.achievement),
  interests: (interests || []).map(i => i.interest),
});

/**
 * Obtiene todos los miembros del equipo activos.
 * @returns {Promise<{data: Array, error: object}>}
 */
export const getTeamMembers = async () => {
  try {
    const { data, error } = await supabase
      .from('team_members')
      .select('*')
      .eq('is_active', true)
      .order('sort_order', { ascending: true });

    if (!error && data) {
      return { data: formatTeamMember(data), error: null };
    }
  } catch {
    // Supabase no disponible o tabla inexistente — usar fallback
  }

  // Fallback a datos mock
  return { data: [...MOCK_TEAM], error: null };
};

/**
 * Obtiene un miembro del equipo por slug con toda su información detallada.
 * @param {string} memberSlug - Slug del miembro.
 * @returns {Promise<{data: object|null, error: object}>}
 */
export const getTeamMemberBySlug = async (memberSlug) => {
  try {
    // 1. Obtener el miembro principal
    const { data: member, error: memberError } = await supabase
      .from('team_members')
      .select('*')
      .eq('slug', memberSlug)
      .eq('is_active', true)
      .single();

    if (memberError || !member) {
      // Fallback a datos mock
      const fallback = MOCK_TEAM.find(m => m.slug === memberSlug) || null;
      return { data: fallback, error: null };
    }

    // 2. Obtener datos relacionados en paralelo
    const [eduResult, expResult, skillsResult, achResult, intResult] = await Promise.all([
      supabase
        .from('team_member_education')
        .select('*')
        .eq('member_id', member.id)
        .order('sort_order', { ascending: true }),
      supabase
        .from('team_member_experience')
        .select('*')
        .eq('member_id', member.id)
        .order('sort_order', { ascending: true }),
      supabase
        .from('team_member_skills')
        .select('*')
        .eq('member_id', member.id)
        .order('sort_order', { ascending: true }),
      supabase
        .from('team_member_achievements')
        .select('*')
        .eq('member_id', member.id)
        .order('sort_order', { ascending: true }),
      supabase
        .from('team_member_interests')
        .select('*')
        .eq('member_id', member.id)
        .order('sort_order', { ascending: true }),
    ]);

    const fullData = formatMemberFull(
      member,
      eduResult.data,
      expResult.data,
      skillsResult.data,
      achResult.data,
      intResult.data
    );

    return { data: fullData, error: null };
  } catch {
    // Fallback a datos mock
    const fallback = MOCK_TEAM.find(m => m.slug === memberSlug) || null;
    return { data: fallback, error: null };
  }
};

/**
 * Obtiene un miembro del equipo por ID (UUID).
 * @param {string} memberId - UUID del miembro.
 * @returns {Promise<{data: object|null, error: object}>}
 */
export const getTeamMemberById = async (memberId) => {
  try {
    const { data, error } = await supabase
      .from('team_members')
      .select('*')
      .eq('id', memberId)
      .eq('is_active', true)
      .single();

    if (!error && data) {
      return { data: formatTeamMember([data])[0], error: null };
    }
  } catch {
    // Fallback
  }

  // Fallback a datos mock (buscar por nombre como aproximación)
  const fallback = MOCK_TEAM.find(m => m.name.toLowerCase().includes(memberId.toLowerCase())) || null;
  return { data: fallback, error: null };
};
