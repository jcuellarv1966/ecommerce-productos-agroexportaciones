/**
 * sectorService.js
 * Servicio para gestionar los datos sectoriales y estadísticas.
 * Intenta Supabase y usa datos mock como fallback silencioso.
 */

import { supabase } from '../lib/supabase';
import { SECTOR_KPIS, SECTOR_2026 } from '../data/mockData';

/**
 * Obtiene los KPIs del sector para un trimestre específico.
 * @param {string} quarter - Trimestre (ej: 'Q1', 'Q2', 'Q3', 'Q4').
 * @param {number} year - Año (ej: 2026).
 * @returns {Promise<{data: object, error: object}>}
 */
export const getSectorKPI = async (quarter = 'Q1', year = new Date().getFullYear()) => {
  try {
    const [highlightsRes, topCompaniesRes, partnershipsRes] = await Promise.all([
      supabase
        .from('sector_highlights')
        .select('quarter, year, total_exports_usd_bn, growth_yoy, active_companies, top_product, top_product_growth, top_product_volume')
        .eq('quarter', quarter)
        .eq('year', year)
        .eq('is_active', true)
        .order('total_exports_usd_bn', { ascending: false, nullsFirst: false })
        .limit(1),
      supabase
        .from('sector_top_companies')
        .select('rank, name, products, volume, growth, year, quarter')
        .eq('quarter', quarter)
        .eq('year', year)
        .eq('is_active', true)
        .order('rank', { ascending: true }),
      supabase
        .from('sector_partnerships')
        .select('name, slug, project, scope, year, description, image_url, status')
        .eq('is_active', true)
        .not('slug', 'is', null)
    ]);

    // Fusionar DB + mock: usar mock como base para asegurar image_url,
    // luego sobreescribir con campos de DB cuando exista slug coincidente
    const dbPartnerships = Array.isArray(partnershipsRes.data)
      ? partnershipsRes.data.filter(p => p && p.slug)
      : [];
    const mockBySlug = {};
    SECTOR_2026.ancashPartnerships.forEach(p => { mockBySlug[p.slug] = { ...p }; });
    const partnershipsData = dbPartnerships.length > 0
      ? dbPartnerships.map(dbP => {
          const mock = mockBySlug[dbP.slug];
          return mock ? { ...mock, ...dbP, image_url: mock.image_url } : dbP;
        })
      : SECTOR_2026.ancashPartnerships;

    if (!highlightsRes.error && highlightsRes.data && highlightsRes.data.length > 0) {
      return {
        data: {
          ...highlightsRes.data[0],
          top_companies: topCompaniesRes.data || [],
          ancash_partnerships: partnershipsData
        },
        error: null
      };
    }

    const mockKPI = SECTOR_KPIS.find(k => k.quarter === quarter && k.year === year);
    return {
      data: {
        ...(mockKPI || {}),
        top_companies: topCompaniesRes.data || [],
        ancash_partnerships: partnershipsData
      },
      error: null
    };
  } catch (err) {
    console.warn('Error fetching real sector KPIs, falling back to mock:', err);
  }

  // Fallback total a datos mock (error real, no solo datos vacíos)
  const kpi = SECTOR_KPIS.find(k => k.quarter === quarter && k.year === year);
  return {
    data: {
      ...(kpi || {}),
      top_companies: SECTOR_2026.topCompanies || [],
      ancash_partnerships: SECTOR_2026.ancashPartnerships || []
    },
    error: null
  };
};

/**
 * Obtiene los KPIs del sector para el trimestre actual.
 */
export const getCurrentSectorKPI = async () => {
  const now = new Date();
  const year = now.getFullYear();
  const quarter = `Q${Math.floor((now.getMonth() + 3) / 3)}`;
  return getSectorKPI(quarter, year);
};

/**
 * Obtiene los indicadores económicos del sector.
 * @param {string} indicatorType - Tipo de indicador (ej: 'transactions', 'producers', 'exports').
 * @param {string} period - Período (ej: 'YTD', 'Q1', 'Q2').
 * @returns {Promise<{data: object, error: object}>}
 */
export const getSectorIndicators = async (indicatorType = 'transactions', period = 'YTD') => {
  try {
    const { data, error } = await supabase
      .from('sector_indicators')
      .select('type, period, label, value, unit')
      .eq('type', indicatorType)
      .eq('period', period)
      .eq('is_active', true)
      .maybeSingle();

    if (!error && data) {
      return { data, error: null };
    }
  } catch {
    // Fallback
  }

  // Fallback a datos mock - por ahora retorna null
  return { data: null, error: null };
};

/**
 * Obtiene el ranking YTD de productos agroexportados.
 * Primero intenta desde la tabla top_products_ytd (datos curados
 * de fuentes institucionales), luego desde la vista dinámica
 * v_top_products_ytd (market_transactions), y finalmente fallback
 * a mock data.
 * @param {number} year - Año (default: 2026).
 * @param {number} monthPeriod - Mes de corte (default: 3 = Q1).
 * @returns {Promise<{data: Array, error: object}>}
 */
/**
 * Obtiene el resumen diario de la plataforma.
 * Primero intenta desde la tabla daily_summary (datos curados
 * de fuentes institucionales), luego desde la vista dinámica
 * v_daily_coverage (productores activos), y finalmente fallback
 * a mock data.
 * @returns {Promise<{data: object, error: object}>}
 */
export const getDailySummary = async () => {
  // 1. Intentar desde tabla curada con datos institucionales
  try {
    const { data, error } = await supabase
      .from('daily_summary')
      .select('reference_date, volume_tons, total_usd_m, transaction_count, volume_vs_yesterday_pct, total_vs_yesterday_pct, active_valleys_count, active_valley_names, active_producers_count, active_products_count, source')
      .eq('is_active', true)
      .order('reference_date', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!error && data) {
      return { data, error: null };
    }
  } catch {
    // Fallback al siguiente intento
  }

  // 2. Fallback: cobertura desde productores activos
  try {
    const [covResult, txResult] = await Promise.all([
      supabase.from('v_daily_coverage').select('total_valleys, valley_names, total_producers').maybeSingle(),
      supabase.from('market_transactions').select('*', { count: 'exact', head: true }),
    ]);

    const coverage = covResult.data || { total_valleys: 0, valley_names: [], total_producers: 0 };
    const txCount = txResult.count || 0;

    if (coverage.total_valleys > 0) {
      return {
        data: {
          reference_date: new Date().toISOString().split('T')[0],
          volume_tons: null,
          total_usd_m: null,
          transaction_count: txCount,
          volume_vs_yesterday_pct: null,
          total_vs_yesterday_pct: null,
          active_valleys_count: coverage.total_valleys,
          active_valley_names: coverage.valley_names || [],
          active_producers_count: coverage.total_producers,
          active_products_count: null,
          source: 'AgroAncash · Áncash (en vivo)',
        },
        error: null,
      };
    }
  } catch {
    // Fallback a mock
  }

  return { data: null, error: null };
};

export const getTopProductsYTD = async () => {
  try {
    const { data, error } = await supabase
      .from('v_top_products_ytd_ancash')
      .select('product_name, volume_tons, share_pct, rank')
      .order('rank', { ascending: true });

    if (!error && data && data.length > 0) {
      return {
        data: data.map(p => ({
          product: p.product_name,
          volume: Number(p.volume_tons) || 0,
          share: Number(p.share_pct) || 0,
          ytd: '—',
        })).slice(0, 10),
        error: null,
      };
    }
  } catch {
    // Fallback a mock
  }

  return { data: null, error: null };
};

const PARTNERSHIPS_MOCK = [
  {
    name: 'Antamina',
    slug: 'antamina-huarmey',
    project: 'Cadenas de valor de palta y mango en Huarmey',
    scope: 'Provincia de Huarmey · Valles Fortaleza y Huarmey · Áncash',
    year: '2026',
    status: 'Activo',
    image_url: 'https://images.unsplash.com/photo-1726177551991-270f9e79b65e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    description: 'Alianza público-privada liderada por Antamina, la Municipalidad Provincial de Huarmey, SENASA y la Agencia Agraria Huarmey para el desarrollo agroexportador de la provincia. Con 16+ años de trayectoria, el programa brinda asistencia técnica, plantones de alto valor genético, riego tecnificado por goteo y acompañamiento en certificación Global GAP. En 2025 se logró la primera exportación de palta Hass a Europa y Asia desde Huarmey, y en febrero 2026 la primera exportación de mango Kent a Francia, España, Rusía y Países Bajos, beneficiando a 98 familias.',
    objectives: [
      'Fortalecer capacidades técnicas de productores en BPA y manejo fitosanitario',
      'Implementar riego tecnificado y fertirrigación en valles de Huarmey',
      'Certificar productores en Global GAP y GRASP para acceso a mercados internacionales',
      'Desarrollar productos con valor agregado (aceite de palta extra virgen Valle y Mar)',
      'Consolidar el ciclo productor–exportador con empresas ancla como Westfalia Fruit, Tierra Brava e Inka Mikhuna'
    ],
    impact_metrics: [
      { label: 'Años de trayectoria', value: '16+' },
      { label: 'Familias beneficiadas', value: '300+' },
      { label: 'Hectáreas de palta', value: '1200' },
      { label: 'Hectáreas de mango', value: '186' },
      { label: 'Exportación mango Kent 2026', value: '200 t' },
      { label: 'Mercados destino', value: 'Europa y Asia' }
    ]
  },
  {
    name: 'ADEX · Agromercado MIDAGRI',
    slug: 'adex-agromercado-midagri',
    project: 'Convenio de cooperación para incorporación de pequeños productores a la cadena agroexportadora',
    scope: 'Nacional con énfasis en Áncash, sierra y selva',
    year: '2026',
    status: 'Activo',
    image_url: 'https://images.unsplash.com/photo-1769660957771-9e4fd5f43971?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    description: 'Convenio marco firmado el 15 de febrero de 2026 entre la Asociación de Exportadores (ADEX) y Agromercado (MIDAGRI) para incorporar a pequeños agricultores y la agricultura familiar a la cadena agroexportadora, replicando el éxito de la costa peruana en la sierra y la selva. El acuerdo fue suscrito por César Tello Ramírez (presidente de ADEX) y Luis Llanos Cabanillas (jefe de Agromercado).',
    objectives: [
      'Capacitar a organizaciones de productores en comercio exterior y logística',
      'Articular la oferta de la agricultura familiar con demandas de exportadores',
      'Facilitar acceso a crédito, seguros y relaciones con navieras',
      'Incorporar a regiones de sierra y selva a la cadena agroexportadora',
      'Generar relaciones comerciales sostenibles con planificación productiva'
    ],
    impact_metrics: [
      { label: 'Fecha de firma', value: '15 feb 2026' },
      { label: 'Regiones objetivo', value: 'Áncash, sierra y selva' },
      { label: 'Agroexportaciones 2025', value: 'USD 14,578 M' },
      { label: 'Cobertura costa 2025', value: '77% del total' }
    ]
  },
  {
    name: 'Agromercado MIDAGRI',
    slug: 'agromercado-ediflor',
    project: 'Articulación comercial y formalización de productores de palta Hass',
    scope: 'Provincia del Santa · Valle del Santa · Áncash',
    year: '2026',
    status: 'Activo',
    image_url: 'https://images.unsplash.com/photo-1760108273034-f8f7e2889913?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    description: 'Programa de acompañamiento técnico-comercial de Agromercado (MIDAGRI) a la Asociación de Agricultores Innovadores de Áncash (EDIFLOR), integrada por 13 productores que manejan 12 hectáreas de cultivo en la provincia del Santa. En marzo de 2026, EDIFLOR concretó su primera transacción formal: la venta de 35 toneladas de palta Hass a Peruvian Organic Farms E.I.R.L. por S/ 238,080, respaldada con comprobantes de pago autorizados por SUNAT.',
    objectives: [
      'Formalizar a organizaciones de agricultura familiar con comprobantes SUNAT',
      'Implementar certificación Global GAP para acceso a mercados internacionales',
      'Fortalecer identidad comercial mediante rebranding y diseño de etiquetas',
      'Participar en ferias internacionales como Macfrut para prospección comercial',
      'Generar liquidez inmediata a productores mediante liquidaciones de compra'
    ],
    impact_metrics: [
      { label: 'Productores organizados', value: '13' },
      { label: 'Hectáreas cultivadas', value: '12' },
      { label: 'Primera transacción formal', value: 'S/ 238,080' },
      { label: 'Volumen comercializado', value: '35 t' },
      { label: 'Proyección Macfrut 2026', value: 'USD 1.90 M' },
      { label: 'Reuniones comerciales', value: '21' }
    ]
  },
  {
    name: 'Antamina · TALSA',
    slug: 'antamina-talsa-valle-fortaleza',
    project: 'Récord de exportación de palta Hass en el Valle Fortaleza',
    scope: 'Valle Fortaleza · 13 zonas productoras · Áncash',
    year: '2026',
    status: 'Activo',
    image_url: 'https://images.unsplash.com/photo-1778546978267-b93e8c6ea099?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    description: 'Alianza estratégica entre Antamina y TALSA (Talsa Agroexport) para fortalecer el modelo agroexportador en el Valle Fortaleza. En la campaña 2026, 28 productores pasaron de exportar 24 toneladas a 170 toneladas de palta Hass, con un 92.8% de fruta exportable. El programa abarca 13 zonas productoras desde Hornillos hasta Julquillas, con 29.55 hectáreas cultivadas.',
    objectives: [
      'Escalar producción exportable de 24 t a 170 t en una campaña',
      'Alcanzar 92.8% de fruta de calidad exportable',
      'Certificar productores en Global GAP y GRASP',
      'Implementar contratos comerciales formales con precio justo',
      'Desarrollar agricultura sostenible con enfoque de equidad de género'
    ],
    impact_metrics: [
      { label: 'Crecimiento exportación', value: '24 t → 170 t' },
      { label: 'Rendimiento por ha', value: '6 → 15+ t/ha' },
      { label: 'Venta total', value: 'S/ 687,850' },
      { label: 'Productores certificados', value: '28' },
      { label: 'Zonas productoras', value: '13' },
      { label: 'Mercados destino', value: 'Europa y Asia' }
    ]
  },
  {
    name: 'ADEX · PROMPERÚ',
    slug: 'adex-promperu-seoul-food-2026',
    project: 'Promoción de superalimentos peruanos en Asia · Seoul Food 2026',
    scope: 'Corea del Sur · Mercados de Asia y Oceanía',
    year: '2026',
    status: 'Activo',
    image_url: 'https://images.unsplash.com/photo-1632913582499-381c7c798787?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    description: 'Alianza entre ADEX y PROMPERÚ para la promoción de la oferta agroexportable peruana en Asia, con participación en Seoul Food & Hotel 2026. La delegación peruana de 11 empresas, bajo la marca Super Foods Peru, presentó frutas congeladas IQF, pulpas, conservas, aceites y granos andinos. Se proyectaron negocios por aproximadamente USD 18.72 millones.',
    objectives: [
      'Posicionar superalimentos peruanos en el mercado coreano',
      'Promover frutas congeladas IQF, ingredientes funcionales y granos andinos',
      'Fortalecer la presencia de empresas de regiones como Áncash en Asia',
      'Ampliar exportaciones de alimentos procesados con valor agregado',
      'Consolidar relaciones comerciales con compradores e importadores asiáticos'
    ],
    impact_metrics: [
      { label: 'Proyección de negocios', value: 'USD 18.72 M' },
      { label: 'Crecimiento vs 2025', value: '+36%' },
      { label: 'Empresas participantes', value: '11' },
      { label: 'Exportaciones a Corea 2025', value: 'USD 529 M' },
      { label: 'Crecimiento agro a Corea', value: '+56.14%' },
      { label: 'Feria', value: 'Seoul Food 2026' }
    ]
  },
  {
    name: 'SENASA · MIDAGRI',
    slug: 'senasa-midagri-accesos',
    project: 'Plan de Acceso a Mercados Internacionales y certificación fitosanitaria',
    scope: 'Nacional · énfasis en Áncash y regiones agroexportadoras',
    year: '2026',
    status: 'En progreso',
    image_url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    description: 'Trabajo articulado entre SENASA, MIDAGRI, MINCETUR, PROMPERÚ, ADEX y AGAP para la apertura de nuevos mercados para productos agrícolas peruanos. En 2026 se priorizan las gestiones para el ingreso de palta fresca a Filipinas, uva de mesa a Israel, arándanos a Indonesia, Bolivia y Nueva Zelanda.',
    objectives: [
      'Gestionar apertura de nuevos mercados para productos priorizados',
      'Agilizar protocolos fitosanitarios con países destino',
      'Fortalecer la certificación digital y trazabilidad blockchain',
      'Capacitar a productores en requisitos fitosanitarios internacionales',
      'Reducir tiempos de emisión de certificados de exportación'
    ],
    impact_metrics: [
      { label: 'Nuevos accesos 2020–2024', value: '56 productos' },
      { label: 'Países en gestión 2026', value: '12' },
      { label: 'Palta — Filipinas', value: 'En gestión' },
      { label: 'Arándanos — Indonesia/NZ', value: 'En gestión' }
    ]
  },
  {
    name: 'ComexPerú · MIDAGRI',
    slug: 'comexperu-midagri-palta-europa',
    project: 'Posicionamiento de la Palta Hass peruana en el mercado europeo',
    scope: 'Europa · Alemania, Francia, Países Bajos, Reino Unido, España',
    year: '2026',
    status: 'Activo',
    image_url: 'https://images.unsplash.com/photo-1519999482648-25049ddd37b1?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    description: 'Iniciativa conjunta de la Sociedad de Comercio Exterior del Perú (ComexPerú) y el MIDAGRI para consolidar y expandir la participación de la Palta Hass peruana en el mercado europeo. A través de campañas de marketing directo a consumidores, supermercados y distribuidores, el proyecto resalta las propiedades nutricionales y certificaciones sostenibles.',
    objectives: [
      'Aumentar participación de mercado en Alemania, Francia y Países Bajos',
      'Campaña publicitaria unificada Peruvian Hass para el consumidor europeo',
      'Promover certificaciones Fair Trade, Orgánico y Global GAP',
      'Asesorar a productores en requisitos de la normativa europea',
      'Vincular a productores ancashinos con importadores europeos'
    ],
    impact_metrics: [
      { label: 'Proyección agroexportaciones 2026', value: 'USD 16,000 M+' },
      { label: 'Palta Hass Q2 2026', value: '800 mil t' },
      { label: 'Crecimiento palta', value: '+12%' },
      { label: 'Mercados objetivo', value: 'Alemania, Francia, Países Bajos, UK' }
    ]
  },
  {
    name: 'PROMPERÚ · MINCETUR',
    slug: 'promperu-mincetur-promo-asia-oceania',
    project: 'Promo Asia y Oceanía · articulación con gremios para internacionalización',
    scope: 'Asia, Oceanía y mercados estratégicos',
    year: '2026',
    status: 'Activo',
    image_url: 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    description: 'Estrategia articulada entre PROMPERÚ y MINCETUR para fortalecer la presencia de las empresas peruanas en los mercados de Asia y Oceanía. A través de reuniones estratégicas entre los Consejeros Económicos Comerciales de la región y los principales gremios empresariales —ADEX, SNI, AGAP, CCL— se analizaron oportunidades comerciales en Australia, India, Corea del Sur, Japón, China, Hong Kong, Taiwán, EAU y Tailandia.',
    objectives: [
      'Articular oferta exportable peruana con demanda en Asia y Oceanía',
      'Identificar oportunidades para productos ancashinos en mercados asiáticos',
      'Fortalecer la red de OCEX para promoción comercial',
      'Facilitar la participación de pymes en ferias internacionales',
      'Diversificar destinos de exportación más allá de los mercados tradicionales'
    ],
    impact_metrics: [
      { label: 'Mercados cubiertos', value: '53 países' },
      { label: 'Oficinas OCEX', value: '30' },
      { label: 'Gremios articulados', value: 'ADEX, SNI, AGAP, CCL' },
      { label: 'Países priorizados Asia', value: '9' }
    ]
  },
  {
    name: 'ADEX · MINCETUR',
    slug: 'adex-mincetur-asia',
    project: 'Promoción Agroexportadora 2026',
    scope: 'Apertura de nuevos mercados asiáticos',
    year: '2026',
    status: 'En progreso',
    image_url: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    description: 'Iniciativa conjunta entre la Asociación de Exportadores (ADEX) y el Ministerio de Comercio Exterior y Turismo (MINCETUR) para posicionar la oferta agroexportadora peruana en el mercado asiático, con especial énfasis en superalimentos y frutas frescas originarias de la sierra y costa peruana. El proyecto articula misiones comerciales, inteligencia de mercados y acompañamiento a empresas exportadoras para sortear barreras no arancelarias.',
    objectives: [
      'Apertura de protocolos fitosanitarios para nuevos productos en China y Corea',
      'Misiones comerciales directas en ferias asiáticas',
      'Capacitación a Mipymes en normatividad asiática',
      'Posicionamiento de la marca Super Foods Peru en Asia'
    ],
    impact_metrics: [
      { label: 'Nuevos mercados', value: '4' },
      { label: 'Proyección USD', value: '$12M+' },
      { label: 'Socios estratégicos', value: 'ADEX, MINCETUR, PROMPERÚ' }
    ]
  },
  {
    name: 'SENASA · Agroperú',
    slug: 'senasa-agroperu-digital',
    project: 'Certificación Fitosanitaria Digital',
    scope: 'Implementación en 5 valles de Áncash',
    year: '2026',
    status: 'Implementación piloto',
    image_url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    description: 'Programa de modernización estatal enfocado en la trazabilidad y certificación fitosanitaria digital. El proyecto piloto en Áncash busca reducir los tiempos de emisión de certificados para exportación y aumentar la transparencia en la cadena de frío y empaque de los productos perecibles.',
    objectives: [
      'Digitalización al 100% de la certificación de exportación',
      'Trazabilidad blockchain desde el fundo hasta puerto',
      'Reducción de mermas por retrasos burocráticos',
      'Capacitación a productores en plataforma digital SENASA'
    ],
    impact_metrics: [
      { label: 'Valles implementados', value: '5' },
      { label: 'Reducción de tiempo', value: '40%' },
      { label: 'Cobertura Áncash', value: '5 valles priorizados' }
    ]
  },
  {
    name: 'ComexPerú · MIDAGRI',
    slug: 'comexperu-midagri-palta',
    project: 'Impulso a la Palta Hass',
    scope: 'Campañas de posicionamiento en Europa',
    year: '2026',
    status: 'Activo',
    image_url: 'https://images.unsplash.com/photo-1519999482648-25049ddd37b1?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    description: 'Alianza estratégica orientada a consolidar el posicionamiento de la Palta Hass peruana en Europa. A través de campañas de marketing directo a consumidores, supermercados y distribuidores, el proyecto resalta las propiedades nutricionales, la calidad y las certificaciones sostenibles de las paltas de valles andinos.',
    objectives: [
      'Aumento de participación de mercado en Alemania y Francia',
      'Campaña publicitaria unificada Peruvian Hass',
      'Asesoría para certificación Fair Trade y Orgánica'
    ],
    impact_metrics: [
      { label: 'Inversión conjunta', value: '$2.5M' },
      { label: 'Crecimiento proyectado EU', value: '+15%' },
      { label: 'Producto estrella', value: 'Palta Hass' }
    ]
  }
];

const PARTNERSHIPS_ALL_SLUGS = PARTNERSHIPS_MOCK.reduce((map, p) => {
  map[p.slug] = p;
  return map;
}, {});

/**
 * Obtiene el detalle de una alianza comercial por su slug.
 * @param {string} slug - Identificador único de la alianza.
 * @returns {Promise<{data: object|null, error: object|null}>}
 */
export const getPartnershipBySlug = async (slug) => {
  try {
    const { data, error } = await supabase
      .from('sector_partnerships')
      .select('name, slug, project, scope, year, description, objectives, impact_metrics, image_url, status, created_at, updated_at')
      .eq('slug', slug)
      .eq('is_active', true)
      .maybeSingle();

    if (!error && data) {
      const mock = PARTNERSHIPS_ALL_SLUGS[slug];
      return { data: mock ? { ...data, image_url: mock.image_url } : data, error: null };
    }
  } catch (err) {
    console.warn('Error fetching partnership by slug:', err);
  }

  const fallback = PARTNERSHIPS_ALL_SLUGS[slug] || null;
  if (fallback) {
    return { data: fallback, error: null };
  }

  return { data: null, error: null };
};