// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { LanguageProvider } from '@/locales/LanguageProvider'
import { AppQueryProvider } from '@/app/AppQueryProvider'
import { AuthContext } from '@/features/auth/AuthContext'
import { StockDetailsPage } from '@/features/market/pages/StockDetailsPage'
import type { AuthenticatedRequest } from '@/features/market/types/market.types'
import { SideMenuProvider } from '@/components/layout/SideMenuProvider'

const bar = { timestamp: '2026-01-02T00:00:00Z', open: 100, high: 105, low: 98, close: 101 }

function renderDetails(request: AuthenticatedRequest, path: string) {
  const auth = {
    status: 'authenticated' as const,
    session: null,
    sessionGeneration: 0,
    message: null,
    signIn: vi.fn(),
    signOut: vi.fn(),
    retry: vi.fn(),
    authorizedRequest: request,
  }
  return render(
    <LanguageProvider>
      <MemoryRouter initialEntries={[path]}>
        <AuthContext.Provider value={auth}>
          <AppQueryProvider>
            <SideMenuProvider>
              <Routes>
                <Route path="/stocks/:market/:symbol" element={<StockDetailsPage />} />
              </Routes>
            </SideMenuProvider>
          </AppQueryProvider>
        </AuthContext.Provider>
      </MemoryRouter>
    </LanguageProvider>,
  )
}
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('stock details', () => {
  it('shows delayed Sahmk prices separately from illustrative history and preserves chart controls', async () => {
    const request = vi.fn((path: string) => {
      if (path.includes('/sahmk/quote/'))
        return Promise.resolve({
          symbol: '2222',
          name_en: 'Aramco',
          price: 27,
          change_percent: 1.2,
          is_delayed: true,
        })
      if (path.includes('/sahmk/company/'))
        return Promise.resolve({ symbol: '2222', name_en: 'Aramco', currency: 'SAR' })
      if (path.includes('/news')) return Promise.resolve([])
      if (path.includes('/history'))
        return Promise.resolve({
          symbol: '2222',
          market: 'SA',
          period: '1M',
          interval: '1d',
          isMock: true,
          bars: [bar],
        })
      if (path.includes('/trades'))
        return Promise.resolve({ symbol: '2222', market: 'SA', isMock: true, trades: [] })
      return Promise.resolve({
        symbol: '2222',
        market: 'SA',
        currency: 'SAR',
        isMock: true,
        name: 'Aramco',
        lastPrice: 27,
      })
    })
    renderDetails(request, '/stocks/SA/2222')
    expect(await screen.findByRole('heading', { name: 'Aramco' })).toBeTruthy()
    expect(screen.getByRole('complementary', { name: 'Market snapshot' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Buy' }).hasAttribute('disabled')).toBe(true)
    expect(screen.getByRole('button', { name: 'Sell' }).hasAttribute('disabled')).toBe(true)
    expect(screen.getAllByText('Sahmk · Delayed price snapshot').length).toBeGreaterThan(0)
    expect(screen.queryByText('Live')).toBeNull()
    expect(
      screen.getByText('Illustrative historical data from the backend, not real market history.'),
    ).toBeTruthy()
    const chart = within(screen.getByRole('region', { name: 'Price history' }))
    const candle = await chart.findByRole('button', { name: 'Candles' })
    fireEvent.click(candle)
    expect(candle.getAttribute('aria-pressed')).toBe('true')
    expect(chart.getByRole('img').querySelector('rect')).toBeTruthy()
    fireEvent.click(chart.getByRole('button', { name: 'Line' }))
    expect(chart.getByRole('img').querySelector('rect')).toBeNull()
  })

  it('keeps IEX data separate and disables candles when only close data is available', async () => {
    const request = vi.fn((path: string) => {
      if (path.includes('/instruments/resolve'))
        return Promise.resolve([
          {
            id: 'alpaca:AAPL',
            market: 'US',
            symbol: 'AAPL',
            name: 'Apple',
            currency: 'USD',
            exchange: 'NASDAQ',
            tradable: true,
          },
        ])
      if (path.includes('/snapshots'))
        return Promise.resolve([
          {
            instrumentId: 'alpaca:AAPL',
            provider: 'alpaca',
            feed: 'iex',
            session: 'closed',
            receivedAt: '2026-01-02T00:00:00Z',
            price: { value: 100, asOf: '2026-01-02T00:00:00Z', sequence: 1 },
          },
        ])
      if (path.includes('/stream-sessions')) return Promise.reject(new Error('Unavailable'))
      if (path.includes('/history'))
        return Promise.resolve({
          symbol: 'AAPL',
          market: 'US',
          feed: 'iex',
          period: '1M',
          interval: '1d',
          bars: [{ timestamp: bar.timestamp, close: bar.close }],
        })
      if (path.includes('/trades'))
        return Promise.resolve({ symbol: 'AAPL', market: 'US', feed: 'iex', trades: [] })
      return Promise.reject(new Error('FMP unavailable'))
    })
    renderDetails(request, '/stocks/US/AAPL')
    expect(await screen.findByText('$100.00')).toBeTruthy()
    expect(await screen.findByText('Company information is unavailable.')).toBeTruthy()
    const chart = within(screen.getByRole('region', { name: 'Price history' }))
    expect((await chart.findByRole('button', { name: 'Candles' })).hasAttribute('disabled')).toBe(
      true,
    )
    expect(request).not.toHaveBeenCalledWith(
      expect.stringContaining('/v1/market/stocks/AAPL'),
      expect.anything(),
    )
  })

  it('rejects malformed market and symbol routes without sending requests', () => {
    const request = vi.fn()
    renderDetails(request, '/stocks/US/2222')
    expect(screen.getByText('Invalid stock or market.')).toBeTruthy()
    expect(request).not.toHaveBeenCalled()
  })
})
