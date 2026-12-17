import { describe, expect, it, vi } from 'vitest'
import { loadCompanyDetails, loadStockHistory, loadStockTrades } from './stock-details.service'

const signal = new AbortController().signal

describe('stock details services', () => {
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
