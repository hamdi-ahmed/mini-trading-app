import { describe, expect, it } from 'vitest'
import { mergeLiveQuote, parseLiveQuote, quoteStatus } from './market.utils'

const now = Date.parse('2026-01-02T15:00:00Z')
const quote = (time: number, value: number, sequence = 1) => ({
  instrumentId: 'alpaca:1', provider: 'alpaca', feed: 'iex', session: 'open',
  receivedAt: new Date(time).toISOString(),
  price: { value, asOf: new Date(time).toISOString(), sequence },
})

describe('market observations', () => {
  it('keeps the newest observation when snapshots and stream messages arrive out of order', () => {
    const newest = parseLiveQuote(quote(now, 102), 'stream')
    const old = parseLiveQuote(quote(now - 1000, 100), 'snapshot')
    expect(mergeLiveQuote(newest, old).price?.value).toBe(102)
    expect(mergeLiveQuote(newest, old).priceSource).toBe('stream')
    expect(mergeLiveQuote(newest, parseLiveQuote(quote(now, 103, 2), 'snapshot')).priceSource).toBe('snapshot')
    const snapshot = parseLiveQuote(quote(now, 102), 'snapshot')
    expect(mergeLiveQuote(snapshot, newest).priceSource).toBe('stream')
    expect(mergeLiveQuote(newest, snapshot).priceSource).toBe('stream')
  })

  it('only labels a fresh, open, subscribed quote as live', () => {
    const current = parseLiveQuote(quote(now, 100), 'stream')
    expect(quoteStatus(current, 'streaming', 'connected', now)).toBe('live')
    expect(quoteStatus({ ...current, priceSource: 'snapshot' }, 'streaming', 'connected', now)).toBe('snapshot')
    expect(quoteStatus(current, 'snapshot', 'connected', now)).toBe('snapshot')
    expect(quoteStatus(current, 'streaming', 'connected', now + 60_001)).toBe('stale')
    expect(quoteStatus(current, 'streaming', 'reconnecting', now)).toBe('reconnecting')
    expect(quoteStatus({ ...current, session: 'closed' }, 'streaming', 'connected', now)).toBe('closed')
  })

  it('rejects invalid provider and observation payloads', () => {
    expect(() => parseLiveQuote({ ...quote(now, 100), feed: 'other' }, 'stream')).toThrow()
    expect(() => parseLiveQuote(quote(now, -1), 'stream')).toThrow()
  })
})
