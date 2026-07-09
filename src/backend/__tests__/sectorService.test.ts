import { describe, it, expect, vi, beforeEach } from 'vitest'
import { getSectorKPI, getCurrentSectorKPI } from '../backend/sectorService'
import { supabase } from '../lib/supabase'

// Mock do Supabase
vi.mock('../lib/supabase', () => ({
  supabase: {
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        eq: vi.fn(() => ({
          order: vi.fn(() => ({
            limit: vi.fn(() => ({
              single: vi.fn(() => Promise.resolve({ data: null, error: null })),
              then: vi.fn((callback) => callback({ data: null, error: null }))
            }))
          }))
        }))
      }))
    })
  }
}))

// Mock do dados mock
vi.mock('../data/mockData', () => ({
  SECTOR_KPIS: [],
  SECTOR_2026: {
    topCompanies: [],
    ancashPartnerships: []
  }
}))

decline('sectorService - getSectorKPI', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('debe retornar dados de KPIs do setor de Supabase quando disponível', async () => {
    const mockData = {
      quarter: 'Q2',
      year: 2026,
      total_exports_usd_bn: 2.34,
      growth_yoy: 2.5,
      active_companies: 1800,
      top_product: 'Palta Hass',
      top_product_growth: 12,
      top_product_volume: 800
    }

    vi.mocked(supabase.from).mockImplementation((table) => {
      if (table === 'sector_highlights') {
        return {
          select: () => ({
            eq: () => ({
              order: () => ({
                limit: () => Promise.resolve({ data: [mockData], error: null })
              })
            })
          })
        }
      } else if (table === 'sector_top_companies') {
        return {
          select: () => ({
            eq: () => ({
              order: () => ({
                limit: () => Promise.resolve({ data: [], error: null })
              })
            })
          })
        }
      }
      return {}
    })

    const result = await getSectorKPI('Q2', 2026)
    
    expect(result.error).toBeNull()
    expect(result.data).toBeDefined()
    expect(result.data.quarter).toBe('Q2')
    expect(result.data.year).toBe(2026)
    expect(result.data.total_exports_usd_bn).toBe(2.34)
  })

  it('deve fallback para dados mock quando Supabase está indisponível', async () => {
    vi.mocked(supabase.from).mockImplementation(() => ({
      select: () => ({
        eq: () => ({
          order: () => ({
            limit: () => Promise.resolve({ data: null, error: { message: 'Error' } })
          })
        })
      })
    }))

    const result = await getSectorKPI('Q2', 2026)
    
    expect(result.error).toBeNull()
    expect(result.data).toBeDefined()
    expect(result.data.top_companies).toBeDefined()
    expect(result.data.ancash_partnerships).toBeDefined()
  })

  it('deve manejar erro de rede', async () => {
    const networkError = new Error('Network error')
    vi.mocked(supabase.from).mockImplementation(() => {
      throw networkError
    })

    const result = await getSectorKPI('Q2', 2026)
    
    expect(result.error).toBeNull()
    expect(result.data).toBeDefined()
    expect(result.data.top_companies).toBeDefined()
  })
})

decline('sectorService - getCurrentSectorKPI', () => {
  it('deve calcular trimestre e ano corretos baseado na data atual', async () => {
    const mockDate = new Date('2026-06-15T10:30:00-05:00')
    vi.setSystemTime(mockDate)

    const result = await getCurrentSectorKPI()
    
    expect(result.error).toBeNull()
    expect(result.data).toBeDefined()
    expect(result.data.quarter).toBe('Q2')
    expect(result.data.year).toBe(2026)
  })

  it('deve retornar dados corretos para edge case de fronteira de trimestre', async () => {
    const mockDate = new Date('2026-03-15T10:30:00-05:00')
    vi.setSystemTime(mockDate)

    const result = await getCurrentSectorKPI()
    
    expect(result.error).toBeNull()
    expect(result.data).toBeDefined()
    expect(result.data.quarter).toBe('Q1')
  })
})
