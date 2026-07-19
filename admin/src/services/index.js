import { supabase } from '../lib/supabase';

// ============================================================
// Persistent cache (localStorage) to avoid refetching on navigation
// and across page reloads (reduces latency on first access too)
// ============================================================
const CACHE_TTL = 30 * 1000;
const CACHE_STALE_TTL = 10 * 60 * 1000; // serve stale cache up to 10 min while refreshing in background
const CACHE_PREFIX = 'admin_cache::';

function cacheKey(table, opts) {
  return `${table}::${JSON.stringify(opts)}`;
}

// Returns the raw cache entry (or null) without checking freshness
function peekCached(key) {
  const store = readStore();
  const raw = store ? store.getItem(CACHE_PREFIX + key) : memoryCache.get(key);
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
}

// In-memory fallback when localStorage is unavailable (SSR/private mode)
const memoryCache = new Map();

function readStore() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function getCached(key) {
  const store = readStore();
  const raw = store ? store.getItem(CACHE_PREFIX + key) : memoryCache.get(key);
  if (!raw) return null;
  try {
    const hit = JSON.parse(raw);
    if (Date.now() - hit.t < CACHE_TTL) return hit.v;
  } catch {
    /* corrupt entry */
  }
  if (store) store.removeItem(CACHE_PREFIX + key);
  else memoryCache.delete(key);
  return null;
}

function setCached(key, value) {
  const payload = JSON.stringify({ t: Date.now(), v: value });
  const store = readStore();
  if (store) {
    try { store.setItem(CACHE_PREFIX + key, payload); } catch { /* quota */ }
  } else {
    memoryCache.set(key, payload);
  }
}

function clearCached(key) {
  const store = readStore();
  if (store) store.removeItem(CACHE_PREFIX + key);
  else memoryCache.delete(key);
}

export function invalidateTable(table) {
  const store = readStore();
  if (store) {
    const toRemove = [];
    for (let i = 0; i < store.length; i++) {
      const k = store.key(i);
      if (k && (k.startsWith(CACHE_PREFIX + table + '::') || k.startsWith(CACHE_PREFIX + `count:${table}::`))) {
        toRemove.push(k);
      }
    }
    toRemove.forEach((k) => store.removeItem(k));
  } else {
    for (const k of [...memoryCache.keys()]) {
      if (k.startsWith(`${table}::`) || k.startsWith(`count:${table}::`)) memoryCache.delete(k);
    }
  }
}

// ============================================================
// Generic CRUD helper
// ============================================================
async function fetchAll(table, { select = '*', filters = {}, orderBy = 'created_at', ascending = false, useCache = true } = {}) {
  const opts = { select, filters, orderBy, ascending };
  const key = cacheKey(table, opts);

  if (useCache) {
    const fresh = getCached(key);
    if (fresh) return { data: fresh, error: null };

    const entry = peekCached(key);
    if (entry && Date.now() - entry.t < CACHE_STALE_TTL) {
      // Serve stale data immediately and refresh in the background
      refreshInBackground(table, key, { select, filters, orderBy, ascending });
      return { data: entry.v, error: null };
    }
  }

  const result = await runFetchAll(table, { select, filters, orderBy, ascending });
  if (useCache && !result.error) setCached(key, result.data || []);
  return result;
}

async function runFetchAll(table, { select, filters, orderBy, ascending }) {
  let query = supabase.from(table).select(select);
  Object.entries(filters || {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      query = query.eq(key, value);
    }
  });
  const { data, error } = await query.order(orderBy, { ascending });
  if (error) console.error(`[fetchAll] Error en tabla "${table}":`, error.message);
  return { data: data || [], error };
}

function refreshInBackground(table, key, opts) {
  runFetchAll(table, opts)
    .then((result) => { if (!result.error) setCached(key, result.data || []); })
    .catch(() => { /* keep stale cache on failure */ });
}

async function fetchById(table, id, select = '*') {
  const { data, error } = await supabase.from(table).select(select).eq('id', id).single();
  return { data, error };
}

async function createRow(table, row) {
  const { data, error } = await supabase.from(table).insert(row).select().single();
  if (!error) invalidateTable(table);
  return { data, error };
}

async function createRows(table, rows) {
  if (!rows || rows.length === 0) return { data: [], error: null };
  const { data, error } = await supabase.from(table).insert(rows).select();
  return { data: data || [], error };
}

async function updateRow(table, id, updates) {
  const { data, error } = await supabase.from(table).update(updates).eq('id', id).select();
  if (!error) invalidateTable(table);
  if (error) return { data: null, error };
  if (!data || data.length === 0) {
    return { data: null, error: { message: 'No se pudo actualizar. Verifica que el registro exista y tengas permisos de administrador.' } };
  }
  return { data: data[0], error: null };
}

async function deleteRow(table, id) {
  const { error } = await supabase.from(table).delete().eq('id', id);
  if (!error) invalidateTable(table);
  return { data: null, error };
}

async function countRows(table, filters = {}) {
  const opts = { filters };
  const key = cacheKey(`count:${table}`, opts);

  const fresh = getCached(key);
  if (fresh !== null) return { count: fresh, error: null };

  const entry = peekCached(key);
  if (entry && Date.now() - entry.t < CACHE_STALE_TTL) {
    refreshCountInBackground(table, key, filters);
    return { count: entry.v, error: null };
  }

  const result = await runCountRows(table, filters);
  if (!result.error) setCached(key, result.count);
  return result;
}

async function runCountRows(table, filters) {
  let query = supabase.from(table).select('id', { count: 'exact', head: true });
  Object.entries(filters || {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      query = query.eq(key, value);
    }
  });
  const { count, error } = await query;
  return { count: count || 0, error };
}

function refreshCountInBackground(table, key, filters) {
  runCountRows(table, filters)
    .then((result) => { if (!result.error) setCached(key, result.count); })
    .catch(() => { /* keep stale cache */ });
}

// ============================================================
// Products
// ============================================================
export const productsService = {
  getAll: (filters) => fetchAll('products', {
    select: 'id, name, slug, category, variety, price_usd_kg, min_order_kg, is_featured, is_active, producer_id, description, caliber, packaging, price_cif_kg, price_range, product_images(id, url, position)',
    filters: filters || {},
    orderBy: 'created_at',
  }),
  getAllSimple: () => fetchAll('products', {
    select: 'id, name, category, variety, is_active',
    orderBy: 'name',
    ascending: true,
  }),
  getById: (id) => fetchById('products', id, '*, product_images(*)'),
  create: (data) => createRow('products', data),
  update: (id, data) => updateRow('products', id, data),
  delete: (id) => deleteRow('products', id),
  count: (filters) => countRows('products', filters),
};

// ============================================================
// Product Images
// ============================================================
export const productImagesService = {
  getByProduct: (productId) => fetchAll('product_images', { select: '*', filters: { product_id: productId }, orderBy: 'position', ascending: true }),
  create: (data) => createRow('product_images', data),
  delete: (id) => deleteRow('product_images', id),
};

// ============================================================
// Product Certifications
// ============================================================
export const productCertificationsService = {
  getByProduct: (productId) => fetchAll('product_certifications', { select: 'certification_id, certifications(id, name)', filters: { product_id: productId }, orderBy: 'certification_id' }),
  create: (data) => createRow('product_certifications', data),
  delete: (id) => deleteRow('product_certifications', id),
  deleteByProduct: async (productId) => {
    const { error } = await supabase.from('product_certifications').delete().eq('product_id', productId);
    if (error) console.error('[deleteByProduct]', error.message);
    return { error };
  },
};

// ============================================================
// Producer Certifications (N:M junction)
// ============================================================
export const producerCertificationsService = {
  getByProducer: (producerId) =>
    fetchAll('producer_certifications', {
      select: 'certification_id, certifications(id, name)',
      filters: { producer_id: producerId },
    }),

  syncByProducer: async (producerId, certificationIds) => {
    const { data: existing, error: fetchError } = await supabase
      .from('producer_certifications')
      .select('certification_id')
      .eq('producer_id', producerId);

    if (fetchError) return { error: fetchError };

    const existingIds = (existing || []).map((e) => e.certification_id);
    const toAdd = certificationIds.filter((id) => !existingIds.includes(id));
    const toRemove = existingIds.filter((id) => !certificationIds.includes(id));

    if (toRemove.length > 0) {
      const { error } = await supabase
        .from('producer_certifications')
        .delete()
        .in('certification_id', toRemove)
        .eq('producer_id', producerId);
      if (error) return { error };
    }
    if (toAdd.length > 0) {
      const { error } = await supabase
        .from('producer_certifications')
        .insert(toAdd.map((certId) => ({ producer_id: producerId, certification_id: certId })));
      if (error) return { error };
    }
    return { error: null };
  },
};

// ============================================================
// Product Producers (N:M junction)
// ============================================================
export const productProducersService = {
  getByProducer: (producerId) =>
    fetchAll('product_producers', {
      select: 'product_id, products(id, name, category, variety, is_active)',
      filters: { producer_id: producerId },
    }),

  getByProduct: (productId) =>
    fetchAll('product_producers', {
      select: 'producer_id, producers(id, farm_name, zone, is_active)',
      filters: { product_id: productId },
    }),

  create: (data) => createRow('product_producers', data),

  delete: (productId, producerId) =>
    supabase
      .from('product_producers')
      .delete()
      .eq('product_id', productId)
      .eq('producer_id', producerId),

  syncByProducer: async (producerId, productIds) => {
    const { data: existing, error: fetchError } = await supabase
      .from('product_producers')
      .select('product_id')
      .eq('producer_id', producerId);

    if (fetchError) return { error: fetchError };

    const existingIds = (existing || []).map((e) => e.product_id);
    const toAdd = productIds.filter((id) => !existingIds.includes(id));
    const toRemove = existingIds.filter((id) => !productIds.includes(id));

    if (toRemove.length > 0) {
      const { error } = await supabase
        .from('product_producers')
        .delete()
        .in('product_id', toRemove)
        .eq('producer_id', producerId);
      if (error) return { error };
    }
    if (toAdd.length > 0) {
      const { error } = await supabase
        .from('product_producers')
        .insert(toAdd.map((pid) => ({ product_id: pid, producer_id: producerId })));
      if (error) return { error };
    }
    return { error: null };
  },

  syncByProduct: async (productId, producerIds) => {
    const { data: existing, error: fetchError } = await supabase
      .from('product_producers')
      .select('producer_id')
      .eq('product_id', productId);

    if (fetchError) return { error: fetchError };

    const existingIds = (existing || []).map((e) => e.producer_id);
    const toAdd = producerIds.filter((id) => !existingIds.includes(id));
    const toRemove = existingIds.filter((id) => !producerIds.includes(id));

    if (toRemove.length > 0) {
      const { error } = await supabase
        .from('product_producers')
        .delete()
        .in('producer_id', toRemove)
        .eq('product_id', productId);
      if (error) return { error };
    }
    if (toAdd.length > 0) {
      const { error } = await supabase
        .from('product_producers')
        .insert(toAdd.map((pid) => ({ product_id: productId, producer_id: pid })));
      if (error) return { error };
    }
    return { error: null };
  },
};

// ============================================================
// Producers
// ============================================================
export const producersService = {
  getAll: (filters) => fetchAll('producers', { select: '*, profiles(full_name, country, role, avatar_url, phone, contact_email, email)', filters: filters || {} }),
  getById: (id) => fetchById('producers', id, '*, profiles(*)'),
  create: (data) => createRow('producers', data),
  update: (id, data) => updateRow('producers', id, data),
  delete: (id) => deleteRow('producers', id),
  count: (filters) => countRows('producers', filters),
};

// ============================================================
// Inquiries
// ============================================================
export const inquiriesService = {
  getAll: (filters) => fetchAll('inquiries', { select: '*, products(name), profiles:buyer_id(full_name, country)', filters: filters || {} }),
  getById: (id) => fetchById('inquiries', id, '*, products(name, slug), profiles:buyer_id(full_name, country)'),
  create: (data) => createRow('inquiries', data),
  update: (id, data) => updateRow('inquiries', id, data),
  delete: (id) => deleteRow('inquiries', id),
  count: (filters) => countRows('inquiries', filters),
};

// ============================================================
// Certifications
// ============================================================
export const certificationsService = {
  getAll: () => fetchAll('certifications', {}),
  getById: (id) => fetchById('certifications', id),
  create: (data) => createRow('certifications', data),
  update: (id, data) => updateRow('certifications', id, data),
  delete: (id) => deleteRow('certifications', id),
  count: () => countRows('certifications'),
};

// ============================================================
// Events
// ============================================================
export const eventsService = {
  getAll: () => fetchAll('events', {}),
  getById: (id) => fetchById('events', id),
  create: (data) => createRow('events', data),
  update: (id, data) => updateRow('events', id, data),
  delete: (id) => deleteRow('events', id),
  count: () => countRows('events'),
};

// ============================================================
// Documents
// ============================================================
export const documentsService = {
  getAll: () => fetchAll('documents', {}),
  getById: (id) => fetchById('documents', id),
  create: (data) => createRow('documents', data),
  update: (id, data) => updateRow('documents', id, data),
  delete: (id) => deleteRow('documents', id),
  count: () => countRows('documents'),
};

// ============================================================
// News
// ============================================================
export const newsService = {
  getAll: () => fetchAll('news', {}),
  getById: (id) => fetchById('news', id),
  create: (data) => createRow('news', data),
  update: (id, data) => updateRow('news', id, data),
  delete: (id) => deleteRow('news', id),
  count: () => countRows('news'),
};

// ============================================================
// Profiles / Users
// ============================================================
export const profilesService = {
  getAll: ({ search, ...filters } = {}) => {
    let query = supabase.from('profiles').select('*');
    if (search) {
      query = query.or(`full_name.ilike.%${search}%,company_name.ilike.%${search}%,country.ilike.%${search}%`);
    }
    Object.entries(filters || {}).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        query = query.eq(key, value);
      }
    });
    return query.order('created_at', { ascending: false }).then(({ data, error }) => ({ data: data || [], error }));
  },
  getById: (id) => fetchById('profiles', id),
  create: (data) => createRow('profiles', data),
  update: (id, data) => updateRow('profiles', id, data),
  delete: (id) => deleteRow('profiles', id),
  count: (filters) => countRows('profiles', filters),
  /**
   * Creates an auth user + profile together via SECURITY DEFINER RPC function.
   * Requires the `admin_create_user_profile` SQL migration to be applied.
   */
  adminCreate: async (data) => {
    const { data: userId, error } = await supabase.rpc('admin_create_user_profile', {
      p_email: data.email,
      p_full_name: data.full_name,
      p_company_name: data.company_name || '',
      p_phone: data.phone || '',
      p_country: data.country || '',
      p_role: data.role || 'producer',
      p_avatar_url: data.avatar_url || '',
      p_bio: data.bio || '',
      p_is_verified: data.is_verified ?? false,
    });
    return { data: userId, error };
  },
};

// ============================================================
// Team Members
// ============================================================
export const teamMembersService = {
  getAll: () => fetchAll('team_members', { orderBy: 'sort_order', ascending: true }),
  getById: (id) => fetchById('team_members', id),
  create: (data) => createRow('team_members', data),
  update: (id, data) => updateRow('team_members', id, data),
  delete: (id) => deleteRow('team_members', id),
  count: () => countRows('team_members'),
};

// ============================================================
// Team Member Education
// ============================================================
export const teamEducationService = {
  getByMember: (memberId) =>
    fetchAll('team_member_education', {
      filters: { member_id: memberId },
      orderBy: 'sort_order',
      ascending: true,
    }),
  create: (data) => createRow('team_member_education', data),
  update: (id, data) => updateRow('team_member_education', id, data),
  delete: (id) => deleteRow('team_member_education', id),
};

// ============================================================
// Team Member Experience
// ============================================================
export const teamExperienceService = {
  getByMember: (memberId) =>
    fetchAll('team_member_experience', {
      filters: { member_id: memberId },
      orderBy: 'sort_order',
      ascending: true,
    }),
  create: (data) => createRow('team_member_experience', data),
  update: (id, data) => updateRow('team_member_experience', id, data),
  delete: (id) => deleteRow('team_member_experience', id),
};

// ============================================================
// Team Member Skills
// ============================================================
export const teamSkillsService = {
  getByMember: (memberId) =>
    fetchAll('team_member_skills', {
      filters: { member_id: memberId },
      orderBy: 'sort_order',
      ascending: true,
    }),
  create: (data) => createRow('team_member_skills', data),
  update: (id, data) => updateRow('team_member_skills', id, data),
  delete: (id) => deleteRow('team_member_skills', id),
};

// ============================================================
// Team Member Achievements
// ============================================================
export const teamAchievementsService = {
  getByMember: (memberId) =>
    fetchAll('team_member_achievements', {
      filters: { member_id: memberId },
      orderBy: 'sort_order',
      ascending: true,
    }),
  create: (data) => createRow('team_member_achievements', data),
  update: (id, data) => updateRow('team_member_achievements', id, data),
  delete: (id) => deleteRow('team_member_achievements', id),
};

// ============================================================
// Team Member Interests
// ============================================================
export const teamInterestsService = {
  getByMember: (memberId) =>
    fetchAll('team_member_interests', {
      filters: { member_id: memberId },
      orderBy: 'sort_order',
      ascending: true,
    }),
  create: (data) => createRow('team_member_interests', data),
  update: (id, data) => updateRow('team_member_interests', id, data),
  delete: (id) => deleteRow('team_member_interests', id),
};

// ============================================================
// Categories
// ============================================================
export const categoriesService = {
  getAll: () => fetchAll('categories', { orderBy: 'display_order', ascending: true }),
  getById: (id) => fetchById('categories', id),
  create: (data) => createRow('categories', data),
  update: (id, data) => updateRow('categories', id, data),
  delete: (id) => deleteRow('categories', id),
  count: () => countRows('categories'),
};

// ============================================================
// Dashboard Stats
// ============================================================
export const dashboardService = {
  getStats: async () => {
    const [products, producers, inquiries, profiles, teamMembers, events, news, certifications, documents, partnerships] = await Promise.all([
      countRows('products'),
      countRows('producers'),
      countRows('inquiries'),
      countRows('profiles'),
      countRows('team_members'),
      countRows('events'),
      countRows('news'),
      countRows('certifications'),
      countRows('documents'),
      countRows('sector_partnerships'),
    ]);
    return {
      products: products.count,
      producers: producers.count,
      inquiries: inquiries.count,
      profiles: profiles.count,
      team: teamMembers.count,
      events: events.count,
      news: news.count,
      certifications: certifications.count,
      documents: documents.count,
      partnerships: partnerships.count,
    };
  },

  getRecentPartnerships: async () => {
    const { data, error } = await supabase
      .from('sector_partnerships')
      .select('id, name, slug, project, scope, year, status, image_url, description')
      .eq('is_active', true)
      .not('slug', 'is', null)
      .order('created_at', { ascending: false })
      .limit(6);
    if (error) {
      console.error('[getRecentPartnerships]', error.message);
      return [];
    }
    return data || [];
  },

  getRecentInquiries: async () => {
    const { data, error } = await supabase
      .from('inquiries')
      .select('id, contact_name, contact_email, status, created_at, products(name)')
      .order('created_at', { ascending: false })
      .limit(5);
    if (error) console.error('[getRecentInquiries]', error.message);
    return data || [];
  },

  getProductsByCategory: async () => {
    const { data } = await supabase.from('products').select('category');
    if (!data) return [];
    const counts = data.reduce((acc, p) => {
      const cat = p.category || 'otros';
      acc[cat] = (acc[cat] || 0) + 1;
      return acc;
    }, {});
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  },

  getInquiriesByStatus: async () => {
    const { data } = await supabase.from('inquiries').select('status');
    if (!data) return [];
    const counts = data.reduce((acc, i) => {
      const s = i.status || 'pending';
      acc[s] = (acc[s] || 0) + 1;
      return acc;
    }, {});
    const labelMap = { pending: 'Pendientes', reviewed: 'Revisadas', quoted: 'Cotizadas', closed: 'Cerradas', rejected: 'Rechazadas' };
    return Object.entries(counts).map(([name, value]) => ({ name: labelMap[name] || name, value }));
  },

  getMonthlyProducts: async () => {
    const { data } = await supabase.from('products').select('created_at');
    if (!data) return [];
    const months = {};
    data.forEach((p) => {
      const d = new Date(p.created_at);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      months[key] = (months[key] || 0) + 1;
    });
    return Object.entries(months)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6)
      .map(([name, value]) => ({ name, value }));
  },

  getRecentNews: async () => {
    const { data, error } = await supabase
      .from('news')
      .select('id, slug, title, summary, image, fallback, category, date, author')
      .order('date', { ascending: false })
      .limit(4);
    if (error) {
      console.error('[getRecentNews]', error.message);
      return [];
    }
    return data || [];
  },

  getWeeklyQuotes: async () => {
    const { data, error } = await supabase
      .from('v_market_indicators')
      .select(`
        id, name, slug, variety, price_usd_kg, price_cif_kg,
        price_range, 
        weekly_change:calculated_weekly_change, 
        monthly_volume:calculated_monthly_volume,
        zone
      `)
      .eq('is_active', true)
      .not('price_usd_kg', 'is', null)
      .order('name', { ascending: true });
    if (error) {
      console.error('[getWeeklyQuotes]', error.message);
      return [];
    }
    return (data || []).map(p => ({
      ...p,
      producers: {
        zone: p.zone
      }
    }));
  },
};

// ============================================================
// Partnerships (sector_partnerships)
// ============================================================
export const partnershipsService = {
  getAll: () => fetchAll('sector_partnerships', {
    select: 'id, name, slug, project, scope, year, status, description, objectives, impact_metrics, image_url, is_active, created_at',
    orderBy: 'created_at',
    ascending: false,
  }),
  getById: (id) => fetchById('sector_partnerships', id),
  create: (data) => createRow('sector_partnerships', data),
  update: (id, data) => updateRow('sector_partnerships', id, data),
  delete: (id) => deleteRow('sector_partnerships', id),
  count: () => countRows('sector_partnerships'),
};
