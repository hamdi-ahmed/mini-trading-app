import { describe, expect, it } from 'vitest'
import {
  formatCatalogNumber,
  sliceFundHistoryByRange,
} from '@/features/market/utils/catalog.format'
import {
  parseFundHistory,
  parseMutualFundDetails,
  parseMutualFunds,
  parseTradingBotDetails,
} from '@/features/market/utils/catalog.validation'

const fund = {
  symbol: 'AFQ1',
  name: 'Afaq Growth',
  provider: 'Afaq',
  market: 'MF',
  currency: 'SAR',
  nav: 12.5,
  previousNav: 12.25,
  change: 0.25,
  changePercent: 2.04,
  navAsOf: '2026-12-16T00:00:00.000Z',
  isMock: false,
}

describe('market catalog validation', () => {
  it('accepts a fund list and rejects incomplete or malformed market data', () => {
    expect(parseMutualFunds([fund])).toHaveLength(1)
    expect(() => parseMutualFunds([{ ...fund, nav: Number.NaN }])).toThrow('fund NAV')
    expect(() => parseMutualFunds([{ ...fund, isMock: undefined }])).toThrow('mutual fund response')
  })

  it('requires a valid, ordered history and preserves the illustrative source marker', () => {
    expect(
      parseFundHistory(
        {
          symbol: 'AFQ1',
          market: 'MF',
          currency: 'SAR',
          isMock: true,
          points: [
            { date: '2026-12-15', nav: 12.2 },
            { date: '2026-12-16', nav: 12.5 },
          ],
        },
        'AFQ1',
      ),
    ).toMatchObject({ isMock: true, points: [{ close: 12.2 }, { close: 12.5 }] })

    expect(() =>
      parseFundHistory(
        {
          symbol: 'AFQ1',
          market: 'MF',
          currency: 'SAR',
          isMock: false,
          points: [
            { date: '2026-12-16', nav: 12.5 },
            { date: '2026-12-15', nav: 12.2 },
          ],
        },
        'AFQ1',
      ),
    ).toThrow('ascending')
  })

  it('retains backend-supplied profile sections and rejects unsafe document targets', () => {
    const details = parseMutualFundDetails(
      {
        ...fund,
        profile: {
          assetAllocation: [{ key: 'equities', min: 50, max: 100 }],
          documents: [{ key: 'terms', href: '#' }],
          zakatNote: 'owner',
          zakatHistory: [{ year: 2025, amountPerYear: 1.36 }],
        },
      },
      'AFQ1',
    )

    expect(details.profile).toMatchObject({
      assetAllocation: [{ key: 'equities', min: 50, max: 100 }],
      documents: [{ key: 'terms', href: '#' }],
      zakatNote: 'owner',
      zakatHistory: [{ year: 2025, amountPerYear: 1.36 }],
    })
    expect(() =>
      parseMutualFundDetails(
        {
          ...fund,
          profile: { documents: [{ key: 'terms', href: 'javascript:alert(1)' }] },
        },
        'AFQ1',
      ),
    ).toThrow('document URL')
  })

  it('validates bot details and chart ranges rather than displaying malformed candles', () => {
    const bot = {
      id: 'bot-1',
      name: 'Range scout',
      strategy: 'grid',
      market: 'SA',
      status: 'paused',
      capital: 10000,
      pnl: 120,
      winRate: 62,
      trades: 34,
      symbols: ['2222'],
      runtimeHours: 120,
      last24hTrades: 2,
      priceRange: { min: 10, max: 20 },
      networks: 1,
      gridProfit: 120,
      fees: 4,
      chartPoints: {
        '1M': [
          { timestamp: '2026-12-16T12:00:00.000Z', open: 100, high: 102, low: 99, close: 101 },
        ],
      },
      activity: [
        {
          id: 'activity-1',
          botId: 'bot-1',
          type: 'buy',
          symbol: '2222',
          price: 18.5,
          minutesAgo: 4,
        },
      ],
    }

    expect(parseTradingBotDetails(bot, 'bot-1').chartPoints['1M']).toHaveLength(1)
    expect(parseTradingBotDetails(bot, 'bot-1').activity?.[0]).toMatchObject({
      type: 'buy',
      symbol: '2222',
    })
    expect(() =>
      parseTradingBotDetails(
        {
          ...bot,
          activity: [
            { id: 'activity-1', botId: 'other', type: 'buy', symbol: '2222', minutesAgo: 4 },
          ],
        },
        'bot-1',
      ),
    ).toThrow('activity item')
    expect(() =>
      parseTradingBotDetails(
        {
          ...bot,
          chartPoints: {
            '1M': [
              { timestamp: '2026-12-16T12:00:00.000Z', open: 100, high: 99, low: 98, close: 101 },
            ],
          },
        },
        'bot-1',
      ),
    ).toThrow('chart range')
    expect(() => parseTradingBotDetails(bot, 'other-bot')).toThrow('details response')
  })

  it('uses Latin digits in Arabic number formatting', () => {
    expect(formatCatalogNumber(1234.5, 'ar')).toMatch(/^[0-9,.]+$/)
  })

  it('filters fund history against the selected range using the latest available point', () => {
    const points = [
      { timestamp: '2026-01-01T00:00:00.000Z', close: 10 },
      { timestamp: '2026-11-01T00:00:00.000Z', close: 12 },
      { timestamp: '2026-12-16T00:00:00.000Z', close: 13 },
    ]

    expect(sliceFundHistoryByRange(points, '1M')).toEqual([points[2]])
    expect(sliceFundHistoryByRange(points, 'YTD')).toEqual(points)
    expect(sliceFundHistoryByRange(points, 'Max')).toEqual(points)
  })
})
