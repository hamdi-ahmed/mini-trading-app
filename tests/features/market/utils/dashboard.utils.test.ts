import { describe, expect, it } from 'vitest'
import {
  marketBreadth,
  rankMarketRows,
  sectorPerformance,
} from '@/features/market/utils/dashboard.utils'
import type { MarketListRow } from '@/features/market/types/market.types'

const rows: MarketListRow[] = [
  {
    symbol: 'A',
    name: 'A',
    status: 'Snapshot',
    changePercent: 2,
    volume: 20,
    value: 100,
    sector: 'Energy',
  },
  {
    symbol: 'B',
    name: 'B',
    status: 'Snapshot',
    changePercent: -1,
    volume: 10,
    value: 200,
    sector: 'Energy',
  },
  { symbol: 'C', name: 'C', status: 'Snapshot', changePercent: 0 },
  { symbol: 'D', name: 'D', status: 'Unavailable', price: 500 },
]

describe('market dashboard metrics', () => {
  it('distinguishes unchanged from unknown price changes', () => {
    expect(marketBreadth(rows)).toEqual({
      advancing: 1,
      declining: 1,
      unchanged: 1,
      unavailable: 1,
    })
  })

  it('ranks reported volume and value without inventing missing metrics', () => {
    expect(rankMarketRows(rows, 'volume').map(({ symbol }) => symbol)).toEqual(['A', 'B'])
    expect(rankMarketRows(rows, 'value').map(({ symbol }) => symbol)).toEqual(['B', 'A'])
    expect(rows[0].symbol).toBe('A')
  })

  it('calculates equal-weight sectors only for classified known changes', () => {
    expect(sectorPerformance(rows)).toEqual([
      { name: 'Energy', nameAr: undefined, changePercent: 0.5, stockCount: 2 },
    ])
    expect(sectorPerformance([{ sector: 'Banks' }])).toEqual([])
  })
})
