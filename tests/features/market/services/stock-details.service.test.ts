import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '@/lib/api'
import {
  loadCompanyDetails,
  loadStockHistory,
  loadStockTrades,
} from '@/features/market/services/stock-details.service'

const signal = new AbortController().signal

afterEach(() => vi.restoreAllMocks())

describe('stock details services', () => {
  it('shares an FMP cooldown across symbols without hiding the failure and permits later retries', async () => {
    let now = Date.now()
    vi.spyOn(Date, 'now').mockImplementation(() => now)
    const limited = new ApiError('Provider rate limit reached', 429)
    const request = vi.fn().mockRejectedValue(limited)

    await expect(loadCompanyDetails(request, 'US', 'AAPL')).rejects.toBe(limited)
    await expect(loadCompanyDetails(request, 'US', 'MSFT')).rejects.toBe(limited)
    expect(request).toHaveBeenCalledTimes(1)

    now += 60_001
    await expect(loadCompanyDetails(request, 'US', 'MSFT')).rejects.toBe(limited)
    expect(request).toHaveBeenCalledTimes(2)
  })

  it('does not apply the provider cooldown to unrelated errors', async () => {
    const unavailable = new ApiError('Unavailable', 503)
    const request = vi.fn().mockRejectedValue(unavailable)
    await expect(loadCompanyDetails(request, 'US', 'AAPL')).rejects.toBe(unavailable)
    await expect(loadCompanyDetails(request, 'US', 'AAPL')).rejects.toBe(unavailable)
    expect(request).toHaveBeenCalledTimes(2)
  })

  it('loads Saudi quote and profile through the authenticated proxy without private browser headers', async () => {
    const request = vi.fn((path: string) =>
      Promise.resolve(
        path.includes('/quote/')
          ? {
              symbol: '2222',
              price: 27,
              change_percent: -0.5,
              is_delayed: true,
              updated_at: '2026-01-02T10:00:00Z',
            }
          : { symbol: '2222', name_en: 'Aramco', name: 'أرامكو', currency: 'SAR' },
      ),
    )
    expect(await loadCompanyDetails(request, 'SA', '2222', signal)).toMatchObject({
      name: 'Aramco',
      nameAr: 'أرامكو',
      price: 27,
      isMock: false,
      isDelayed: true,
      priceAsOf: '2026-01-02T10:00:00Z',
    })
    expect(request).toHaveBeenCalledWith('/v1/sahmk/quote/2222', { signal })
    expect(request).toHaveBeenCalledWith('/v1/sahmk/company/2222', { signal })
  })

  it('propagates denied Saudi provider access instead of substituting illustrative prices', async () => {
    const denied = new ApiError('Backend request failed', 403)
    const request = vi.fn().mockRejectedValue(denied)
    await expect(loadCompanyDetails(request, 'SA', '2222', signal)).rejects.toBe(denied)
    expect(request).toHaveBeenCalledTimes(2)
    expect(request).not.toHaveBeenCalledWith(
      expect.stringContaining('/v1/market/stocks/'),
      expect.anything(),
    )
  })

  it('rejects mismatched Saudi quote identities', async () => {
    const request = vi.fn().mockResolvedValue({ symbol: '1120', price: 27 })
    await expect(loadCompanyDetails(request, 'SA', '2222', signal)).rejects.toThrow('Sahmk')
  })
  it('uses the authenticated IEX history and rejects invalid candles and other feeds', async () => {
    const request = vi.fn().mockResolvedValue({
      symbol: 'AAPL',
      market: 'US',
      feed: 'iex',
      period: '1M',
      interval: '1d',
      bars: [{ timestamp: '2026-01-02T00:00:00Z', open: 100, high: 102, low: 99, close: 101 }],
    })
    expect(await loadStockHistory(request, 'US', 'AAPL', '1M', signal)).toHaveLength(1)
    expect(request).toHaveBeenCalledWith(
      '/v1/market-data/history?market=US&symbol=AAPL&period=1M&interval=1d',
      { signal },
    )
    request.mockResolvedValueOnce({
      symbol: 'AAPL',
      market: 'US',
      feed: 'sip',
      period: '1M',
      interval: '1d',
      bars: [],
    })
    await expect(loadStockHistory(request, 'US', 'AAPL', '1M', signal)).rejects.toThrow()
    request.mockResolvedValueOnce({
      symbol: 'AAPL',
      market: 'US',
      feed: 'iex',
      period: '1M',
      interval: '1d',
      bars: [{ timestamp: '2026-01-02T00:00:00Z', open: 100, high: 99, low: 98, close: 101 }],
    })
    await expect(loadStockHistory(request, 'US', 'AAPL', '1M', signal)).rejects.toThrow('OHLC')
  })

  it('does not present a mismatched company or currency-less FMP data as valid', async () => {
    const request = vi
      .fn()
      .mockResolvedValue({ symbol: 'MSFT', market: 'US', provider: 'fmp', issues: [] })
    await expect(loadCompanyDetails(request, 'US', 'AAPL', signal)).rejects.toThrow()
    request.mockResolvedValueOnce({
      symbol: 'AAPL',
      market: 'US',
      provider: 'fmp',
      issues: [],
      marketCap: 123,
    })
    await expect(loadCompanyDetails(request, 'US', 'AAPL', signal)).rejects.toThrow('currency')
  })

  it('rejects Saudi trade history not marked as demo data', async () => {
    const request = vi.fn().mockResolvedValue({ symbol: '2222', market: 'SA', trades: [] })
    await expect(loadStockTrades(request, 'SA', '2222', signal)).rejects.toThrow()
  })
})
