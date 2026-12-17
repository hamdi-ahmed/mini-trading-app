import { describe, expect, it, vi } from 'vitest'
import { ENDPOINTS } from '@/constants/endpoints'
import {
  loadMutualFundHistory,
  loadMutualFunds,
  loadTradingBots,
} from '@/features/market/services/catalog.service'

const signal = new AbortController().signal

describe('market catalog service', () => {
  it('uses the centralized fund endpoints and validates their payloads', async () => {
    const request = vi
      .fn()
      .mockResolvedValueOnce([
        {
          symbol: 'AFQ1',
          name: 'Afaq Growth',
          market: 'MF',
          currency: 'SAR',
          nav: 12.5,
          previousNav: 12.25,
          change: 0.25,
          changePercent: 2.04,
          navAsOf: '2026-12-16T00:00:00.000Z',
          isMock: true,
        },
      ])
      .mockResolvedValueOnce({
        symbol: 'AFQ1',
        market: 'MF',
        currency: 'SAR',
        isMock: true,
        points: [{ date: '2026-12-16', nav: 12.5 }],
      })

    expect(await loadMutualFunds(request, signal)).toHaveLength(1)
    expect(request).toHaveBeenNthCalledWith(1, ENDPOINTS.funds.list, { signal })
    expect(await loadMutualFundHistory(request, 'AFQ1', signal)).toMatchObject({
      isMock: true,
      points: [{ close: 12.5 }],
    })
    expect(request).toHaveBeenNthCalledWith(2, ENDPOINTS.funds.history('AFQ1'), { signal })
  })

  it('requests language-specific bot labels through the centralized bot route', async () => {
    const request = vi.fn().mockResolvedValue([
      {
        id: 'bot-1',
        name: 'مستكشف النطاق',
        strategy: 'grid',
        market: 'SA',
        status: 'paused',
        capital: 10000,
        pnl: 120,
        winRate: 62,
        trades: 34,
        symbols: ['2222'],
      },
    ])

    expect(await loadTradingBots(request, 'ar', signal)).toHaveLength(1)
    expect(request).toHaveBeenCalledWith(`${ENDPOINTS.bots.list}?lang=ar`, { signal })
  })
})
