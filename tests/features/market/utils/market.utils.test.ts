import { describe, expect, it } from 'vitest'
import {
  mergeLiveQuote,
  parseLiveQuote,
  parseSaudiStocks,
  quoteStatus,
} from '@/features/market/utils/market.utils'

const now = Date.parse('2026-01-02T15:00:00Z')
const quote = (time: number, value: number, sequence = 1) => ({
  instrumentId: 'alpaca:1',
  provider: 'alpaca',
  feed: 'iex',
  session: 'open',
  receivedAt: new Date(time).toISOString(),
  price: { value, asOf: new Date(time).toISOString(), sequence },
})

describe('market observations', () => {
  it('keeps healthy snapshots usable when the streaming connection fails', () => {
    const snapshot = parseLiveQuote(quote(now, 100), 'snapshot')
    expect(quoteStatus(snapshot, 'snapshot', 'unavailable', now)).toBe('snapshot')
    expect(quoteStatus({ ...snapshot, session: 'closed' }, 'snapshot', 'unavailable', now)).toBe(
      'closed',
    )
    expect(quoteStatus(snapshot, 'snapshot', 'unavailable', now + 60_001)).toBe('stale')
    expect(quoteStatus(undefined, 'snapshot', 'unavailable', now)).toBe('unavailable')
  })

  it('preserves reported Saudi and IEX activity metrics without synthesizing absent values', () => {
    const [saudi] = parseSaudiStocks([
      {
        symbol: '2222',
        name: 'Aramco',
        nameAr: 'أرامكو',
        market: 'SA',
        currency: 'SAR',
        lastPrice: 27,
        isMock: true,
        volume: 100,
        valueTraded: 2700,
        sector: 'Energy',
      },
    ])
    expect(saudi).toMatchObject({ volume: 100, value: 2700, sector: 'Energy' })
    const observation = { value: 2700, asOf: new Date(now).toISOString(), sequence: 1 }
    const parsed = parseLiveQuote({ ...quote(now, 100), tradedValue: observation }, 'snapshot')
    expect(parsed.tradedValue).toEqual(observation)
    expect(parseLiveQuote(quote(now, 100), 'snapshot').tradedValue).toBeUndefined()
    expect(() =>
      parseLiveQuote(
        { ...quote(now, 100), tradedValue: { ...observation, value: -1 } },
        'snapshot',
      ),
    ).toThrow()
  })

  it('keeps the newest observation when snapshots and stream messages arrive out of order', () => {
    const newest = parseLiveQuote(quote(now, 102), 'stream')
    const old = parseLiveQuote(quote(now - 1000, 100), 'snapshot')
    expect(mergeLiveQuote(newest, old).price?.value).toBe(102)
    expect(mergeLiveQuote(newest, old).priceSource).toBe('stream')
    expect(mergeLiveQuote(newest, parseLiveQuote(quote(now, 103, 2), 'snapshot')).priceSource).toBe(
      'snapshot',
    )
    const snapshot = parseLiveQuote(quote(now, 102), 'snapshot')
    expect(mergeLiveQuote(snapshot, newest).priceSource).toBe('stream')
    expect(mergeLiveQuote(newest, snapshot).priceSource).toBe('stream')
  })

  it('only labels a fresh, open, subscribed quote as live', () => {
    const current = parseLiveQuote(quote(now, 100), 'stream')
    expect(quoteStatus(current, 'streaming', 'connected', now)).toBe('live')
    expect(
      quoteStatus({ ...current, priceSource: 'snapshot' }, 'streaming', 'connected', now),
    ).toBe('snapshot')
    expect(quoteStatus(current, 'snapshot', 'connected', now)).toBe('snapshot')
    expect(quoteStatus(current, 'streaming', 'connected', now + 60_001)).toBe('stale')
    expect(quoteStatus(current, 'streaming', 'reconnecting', now)).toBe('reconnecting')
    expect(quoteStatus({ ...current, session: 'closed' }, 'streaming', 'connected', now)).toBe(
      'closed',
    )
  })

  it('rejects invalid provider and observation payloads', () => {
    expect(() => parseLiveQuote({ ...quote(now, 100), feed: 'other' }, 'stream')).toThrow()
    expect(() => parseLiveQuote(quote(now, -1), 'stream')).toThrow()
  })
})
