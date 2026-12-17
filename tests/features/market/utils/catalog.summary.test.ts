import { describe, expect, it } from 'vitest'
import type { TradingBot } from '@/features/market/types/catalog.types'
import { summarizeCatalogBots } from '@/features/market/utils/catalog.summary'

const bot = (overrides: Partial<TradingBot>): TradingBot => ({
  id: 'bot',
  name: 'Bot',
  strategy: 'grid',
  market: 'SA',
  status: 'paused',
  capital: 0,
  pnl: 0,
  winRate: 50,
  trades: 0,
  symbols: [],
  isMock: false,
  ...overrides,
})

describe('summarizeCatalogBots', () => {
  it('keeps capital and P&L totals separated by market currency', () => {
    const totals = summarizeCatalogBots([
      bot({ id: 'sa-1', capital: 10000, pnl: 250, trades: 3, status: 'running' }),
      bot({ id: 'sa-2', capital: 5000, pnl: -100, trades: 2 }),
      bot({ id: 'us-1', market: 'US', capital: 2000, pnl: 50, trades: 7, status: 'running' }),
    ])

    expect(totals.byMarket).toEqual({
      SA: { capital: 15000, pnl: 150 },
      US: { capital: 2000, pnl: 50 },
    })
    expect(totals).toMatchObject({ activeBots: 2, totalBots: 3, trades: 12 })
  })
})
