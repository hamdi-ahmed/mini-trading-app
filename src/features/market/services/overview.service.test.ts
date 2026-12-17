import { describe, expect, it, vi } from 'vitest'
import { loadMarketChart, loadMarketNews, loadNewsDetails } from './overview.service'

describe('market overview services', () => {
  const signal = new AbortController().signal

  it('uses the US IEX gateway and orders actual history points', async () => {
    const request = vi.fn().mockResolvedValue({ market: 'US', symbol: 'SPY', feed: 'iex', period: '1M', interval: '1d',
      bars: [{ timestamp: '2026-01-02T00:00:00Z', close: 102 }, { timestamp: '2026-01-01T00:00:00Z', close: 100 }] })
    const points = await loadMarketChart(request, 'US', '1M', signal)
    expect(request).toHaveBeenCalledWith('/v1/market-data/history?market=US&symbol=SPY&period=1M&interval=1d', { signal })
    expect(points.map((point) => point.close)).toEqual([100, 102])
  })

  it('rejects a different feed instead of presenting it as IEX data', async () => {
    const request = vi.fn().mockResolvedValue({ market: 'US', symbol: 'SPY', feed: 'other', period: '1D', interval: '5m', bars: [] })
    await expect(loadMarketChart(request, 'US', '1D', signal)).rejects.toThrow('Invalid market chart response')
  })

  it('rejects a Saudi chart for a different symbol', async () => {
    const request = vi.fn().mockResolvedValue({ market: 'SA', symbol: '2222', period: '1M', points: [] })
    await expect(loadMarketChart(request, 'SA', '1M', signal)).rejects.toThrow('Invalid market chart response')
  })

  it('rejects malformed or wrong-market news', async () => {
    const request = vi.fn().mockResolvedValue([{ id: '1', market: 'US', title: 'Title', summary: 'Summary',
      source: 'Demo', publishedAt: '2026-01-01T00:00:00Z' }])
    await expect(loadMarketNews(request, 'SA', 'en', signal)).rejects.toThrow('Invalid news article')
  })

  it('rejects news details for a different article', async () => {
    const request = vi.fn().mockResolvedValue({ id: 'other', market: 'SA', title: 'Title', summary: 'Summary',
      source: 'Demo', publishedAt: '2026-01-01T00:00:00Z', content: [], highlight: '' })
    await expect(loadNewsDetails(request, 'requested', 'en', signal)).rejects.toThrow('Invalid news details')
  })
})
