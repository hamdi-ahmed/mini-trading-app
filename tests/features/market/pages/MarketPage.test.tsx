// @vitest-environment jsdom
import { useQueryClient } from '@tanstack/react-query'
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AuthContext } from '@/features/auth/AuthContext'
import { AppQueryProvider } from '@/app/AppQueryProvider'
import { AppButton } from '@/components/shared/AppButton'
import { ApiError } from '@/lib/api'
import { LanguageProvider } from '@/locales/LanguageProvider'
import { MarketPage } from '@/features/market/pages/MarketPage'
import { NewsDetailsPage } from '@/features/market/pages/NewsDetailsPage'
import type { AuthenticatedRequest } from '@/features/market/types/market.types'
import { US_SYMBOLS } from '@/features/market/constants/market.constants'

class FakeSocket {
  static current: FakeSocket
  onopen: (() => void) | null = null
  onmessage: ((event: { data: string }) => void) | null = null
  onerror: (() => void) | null = null
  onclose: ((event: { code: number }) => void) | null = null
  send = vi.fn()
  close = vi.fn()
  constructor() {
    FakeSocket.current = this
  }
  message(value: unknown) {
    this.onmessage?.({ data: JSON.stringify(value) })
  }
}

const instruments = US_SYMBOLS.map((symbol) => ({
  id: `alpaca:${symbol}`,
  symbol,
  name: symbol,
  market: 'US',
  currency: 'USD',
  exchange: 'NASDAQ',
  tradable: true,
}))
const liveQuote = (value: number) => ({
  instrumentId: 'alpaca:AAPL',
  provider: 'alpaca',
  feed: 'iex',
  session: 'open',
  receivedAt: new Date().toISOString(),
  price: { value, asOf: new Date().toISOString(), sequence: 1 },
})

function renderMarket(request: AuthenticatedRequest, path = '/') {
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
            <MarketPage />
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

describe('market dashboard', () => {
  it('displays and filters illustrative Saudi prices from the backend', async () => {
    const request = vi.fn().mockResolvedValue([
      {
        symbol: '2222',
        name: 'Saudi Aramco',
        nameAr: 'أرامكو السعودية',
        market: 'SA',
        currency: 'SAR',
        lastPrice: 27.62,
        isMock: true,
      },
    ])
    renderMarket(request)
    const stocks = within(await screen.findByRole('region', { name: 'Market heatmap' }))
    expect(screen.getByRole('region', { name: 'Sector performance' })).toBeTruthy()
    expect(await stocks.findByText('Saudi Aramco')).toBeTruthy()
    expect(stocks.getByText('Illustrative')).toBeTruthy()
    expect(stocks.getByRole('link', { name: /2222/ }).getAttribute('href')).toBe('/stocks/SA/2222')
    fireEvent.change(screen.getByRole('searchbox', { name: 'Filter displayed stocks' }), {
      target: { value: 'absent' },
    })
    expect(screen.getByText('No stocks found.')).toBeTruthy()
  })

  it('updates US prices from authenticated socket observations', async () => {
    vi.stubGlobal('WebSocket', FakeSocket)
    const request = vi.fn((path: string) => {
      if (path.includes('/instruments/resolve')) return Promise.resolve(instruments)
      if (path.includes('/snapshots')) return Promise.resolve([liveQuote(100.5)])
      if (path.includes('/stream-sessions')) return Promise.resolve({ ticket: 'ticket' })
      return Promise.reject(new Error('Unexpected request'))
    })
    const view = renderMarket(request, '/?market=US')
    const heatmap = within(await screen.findByRole('region', { name: 'Market heatmap' }))
    expect(await heatmap.findByText('$100.50')).toBeTruthy()
    expect(screen.queryByRole('region', { name: 'Sector performance' })).toBeNull()
    expect(request).not.toHaveBeenCalledWith(
      expect.stringContaining('/fundamentals'),
      expect.anything(),
    )
    await waitFor(() => expect(FakeSocket.current).toBeDefined())
    act(() => {
      FakeSocket.current.onopen?.()
      FakeSocket.current.message({ type: 'authenticated' })
      for (const instrument of instruments)
        FakeSocket.current.message({
          type: 'subscription',
          instrumentId: instrument.id,
          mode: 'streaming',
        })
    })
    expect(screen.queryByText('Live')).toBeNull()
    act(() => {
      FakeSocket.current.message({
        type: 'quote',
        quote: {
          ...liveQuote(101.25),
          price: { value: 101.25, asOf: new Date(Date.now() + 1).toISOString(), sequence: 2 },
        },
      })
    })
    expect(await heatmap.findByText('$101.25')).toBeTruthy()
    expect(heatmap.getByText('Live')).toBeTruthy()
    const firstSocket = FakeSocket.current
    act(() => firstSocket.onclose?.({ code: 1012 }))
    await waitFor(() => expect(FakeSocket.current).not.toBe(firstSocket), { timeout: 2_500 })
    const socket = FakeSocket.current
    act(() => {
      socket.message({ type: 'authenticated' })
      for (const instrument of instruments)
        socket.message({ type: 'subscription', instrumentId: instrument.id, mode: 'streaming' })
    })
    expect(screen.queryByText('Live')).toBeNull()
    expect(heatmap.getByText('$101.25')).toBeTruthy()
    view.unmount()
    expect(socket.close).toHaveBeenCalledOnce()
  })

  it('shows an actionable entitlement error without invented prices', async () => {
    renderMarket(vi.fn().mockRejectedValue(new ApiError('Forbidden', 403)), '/?market=US')
    const status = within(screen.getByRole('region', { name: 'Market data status' }))
    expect(await status.findByRole('alert')).toHaveProperty(
      'textContent',
      expect.stringContaining('US prices require a configured Alpaca IEX feed'),
    )
    expect(screen.queryByRole('table')).toBeNull()
    expect(status.getByRole('button', { name: 'Try again' })).toBeTruthy()
  })

  it('distinguishes a network failure from an entitlement denial', async () => {
    renderMarket(vi.fn().mockRejectedValue(new Error('Network failed')), '/?market=US')
    expect(
      await within(screen.getByRole('region', { name: 'Market data status' })).findByRole('alert'),
    ).toHaveProperty(
      'textContent',
      expect.stringContaining('Market data is unavailable. Check your connection'),
    )
  })

  it('displays the backend chart, displayed-stock movers and market news independently', async () => {
    const request = vi.fn((path: string) => {
      if (path.includes('/quotes/batch'))
        return Promise.resolve([
          {
            symbol: '2222',
            name: 'Saudi Aramco',
            nameAr: 'أرامكو',
            market: 'SA',
            currency: 'SAR',
            lastPrice: 27.62,
            isMock: true,
            changePercent: 1.5,
          },
        ])
      if (path.includes('/market/charts'))
        return Promise.resolve({
          market: 'SA',
          symbol: 'TASI',
          period: path.includes('period=1D') ? '1D' : '1M',
          points: [
            { timestamp: '2026-01-01T10:00:00Z', close: 100 },
            { timestamp: '2026-01-02T10:00:00Z', close: 105 },
          ],
        })
      if (path.includes('/news?'))
        return Promise.resolve([
          {
            id: 'news-1',
            market: 'SA',
            source: 'Demo',
            title: 'Market story',
            summary: 'A market summary.',
            publishedAt: '2026-01-02T10:00:00Z',
          },
        ])
      return Promise.reject(new Error('Unexpected request'))
    })
    renderMarket(request)
    expect(await screen.findByText('Market story')).toBeTruthy()
    const chart = within(screen.getByRole('region', { name: 'Tadawul All Share Index' }))
    expect((await chart.findByRole('img')).getAttribute('aria-label')).toContain('105')
    const movers = within(screen.getByRole('region', { name: 'Market movers' }))
    expect(movers.getByText('+1.5%')).toBeTruthy()
    expect(
      screen.getByText('Changes among the stocks displayed below, not the whole market.'),
    ).toBeTruthy()
    fireEvent.click(chart.getByRole('button', { name: '1D' }))
    await waitFor(() =>
      expect(request).toHaveBeenCalledWith(expect.stringContaining('period=1D'), expect.anything()),
    )
  })

  it('allows news retry without blocking the heatmap', async () => {
    let newsCalls = 0
    const request = vi.fn((path: string) => {
      if (path.includes('/quotes/batch'))
        return Promise.resolve([
          {
            symbol: '2222',
            name: 'Saudi Aramco',
            nameAr: 'أرامكو',
            market: 'SA',
            currency: 'SAR',
            lastPrice: 27.62,
            isMock: true,
          },
        ])
      if (path.includes('/news?'))
        return ++newsCalls === 1 ? Promise.reject(new Error('Unavailable')) : Promise.resolve([])
      if (path.includes('/market/charts'))
        return Promise.resolve({ market: 'SA', symbol: 'TASI', period: '1M', points: [] })
      return Promise.reject(new Error('Unexpected request'))
    })
    renderMarket(request)
    const news = within(screen.getByRole('region', { name: 'Market news' }))
    expect(await news.findByRole('alert')).toHaveProperty(
      'textContent',
      expect.stringContaining('Market news is unavailable'),
    )
    expect(
      await within(screen.getByRole('region', { name: 'Market heatmap' })).findByText(
        'Saudi Aramco',
      ),
    ).toBeTruthy()
    fireEvent.click(news.getByRole('button', { name: 'Try again' }))
    expect(await news.findByText('No news is available for this market.')).toBeTruthy()
  })

  it('does not replace a newly selected chart period with an older response', async () => {
    let resolveOld: (value: unknown) => void = () => {
      throw new Error('Chart request was not started')
    }
    const oldRequest = new Promise((resolve) => {
      resolveOld = resolve
    })
    const request = vi.fn((path: string) => {
      if (path.includes('/quotes/batch') || path.includes('/news?')) return Promise.resolve([])
      if (path.includes('period=1M')) return oldRequest
      if (path.includes('period=1D'))
        return Promise.resolve({
          market: 'SA',
          symbol: 'TASI',
          period: '1D',
          points: [{ timestamp: '2026-01-02T10:00:00Z', close: 200 }],
        })
      return Promise.reject(new Error('Unexpected request'))
    })
    renderMarket(request)
    const chart = within(screen.getByRole('region', { name: 'Tadawul All Share Index' }))
    await waitFor(() =>
      expect(request).toHaveBeenCalledWith(expect.stringContaining('period=1M'), expect.anything()),
    )
    fireEvent.click(chart.getByRole('button', { name: '1D' }))
    expect(await chart.findByText('200')).toBeTruthy()
    await act(async () =>
      resolveOld({
        market: 'SA',
        symbol: 'TASI',
        period: '1M',
        points: [{ timestamp: '2026-01-01T10:00:00Z', close: 100 }],
      }),
    )
    expect(chart.getByText('200')).toBeTruthy()
    expect(chart.queryByText('100')).toBeNull()
  })

  it('reuses fresh chart data when returning to a previously selected period', async () => {
    const request = vi.fn((path: string) => {
      if (path.includes('/quotes/batch') || path.includes('/news?')) return Promise.resolve([])
      const period = path.includes('period=1D') ? '1D' : '1M'
      return Promise.resolve({
        market: 'SA',
        symbol: 'TASI',
        period,
        points: [{ timestamp: '2026-01-02T10:00:00Z', close: period === '1D' ? 200 : 100 }],
      })
    })
    renderMarket(request)
    const chart = within(screen.getByRole('region', { name: 'Tadawul All Share Index' }))
    expect(await chart.findByText('100')).toBeTruthy()
    fireEvent.click(chart.getByRole('button', { name: '1D' }))
    expect(await chart.findByText('200')).toBeTruthy()
    fireEvent.click(chart.getByRole('button', { name: '1M' }))
    expect(await chart.findByText('100')).toBeTruthy()
    expect(
      request.mock.calls.filter(
        ([path]) => path.includes('/market/charts') && path.includes('period=1M'),
      ),
    ).toHaveLength(1)
  })

  it('keeps cached market data isolated when the authenticated session changes', async () => {
    let resolveOld: (value: unknown) => void = () => {
      throw new Error('Chart request was not started')
    }
    const oldRequest = new Promise((resolve) => {
      resolveOld = resolve
    })
    const first = vi.fn((path: string) =>
      path.includes('/market/charts') ? oldRequest : Promise.resolve([]),
    )
    const second = vi.fn((path: string) =>
      path.includes('/market/charts')
        ? Promise.resolve({
            market: 'SA',
            symbol: 'TASI',
            period: '1M',
            points: [{ timestamp: '2026-01-02T10:00:00Z', close: 200 }],
          })
        : Promise.resolve([]),
    )
    const auth = {
      status: 'authenticated' as const,
      session: null,
      sessionGeneration: 1,
      message: null,
      signIn: vi.fn(),
      signOut: vi.fn(),
      retry: vi.fn(),
      authorizedRequest: first,
    }
    const tree = (value: typeof auth) => (
      <LanguageProvider>
        <MemoryRouter>
          <AuthContext.Provider value={value}>
            <AppQueryProvider>
              <MarketPage />
            </AppQueryProvider>
          </AuthContext.Provider>
        </MemoryRouter>
      </LanguageProvider>
    )
    const view = render(tree(auth))
    await waitFor(() =>
      expect(first).toHaveBeenCalledWith(
        expect.stringContaining('/market/charts'),
        expect.anything(),
      ),
    )
    view.rerender(tree({ ...auth, sessionGeneration: 2, authorizedRequest: second }))
    const chart = within(screen.getByRole('region', { name: 'Tadawul All Share Index' }))
    expect(await chart.findByText('200')).toBeTruthy()
    await act(async () =>
      resolveOld({
        market: 'SA',
        symbol: 'TASI',
        period: '1M',
        points: [{ timestamp: '2026-01-01T10:00:00Z', close: 100 }],
      }),
    )
    expect(chart.getByText('200')).toBeTruthy()
    expect(chart.queryByText('100')).toBeNull()
  })

  it('shows a refetch failure without hiding previously loaded chart data', async () => {
    let chartRequests = 0
    const request = vi.fn((path: string) => {
      if (!path.includes('/market/charts')) return Promise.resolve([])
      chartRequests += 1
      return chartRequests === 1
        ? Promise.resolve({
            market: 'SA',
            symbol: 'TASI',
            period: '1M',
            points: [{ timestamp: '2026-01-02T10:00:00Z', close: 100 }],
          })
        : Promise.reject(new Error('Network failed'))
    })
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
    function InvalidateChart() {
      const client = useQueryClient()
      return (
        <AppButton onClick={() => void client.invalidateQueries({ queryKey: ['market', 'chart'] })}>
          Refresh chart
        </AppButton>
      )
    }
    render(
      <LanguageProvider>
        <MemoryRouter>
          <AuthContext.Provider value={auth}>
            <AppQueryProvider>
              <InvalidateChart />
              <MarketPage />
            </AppQueryProvider>
          </AuthContext.Provider>
        </MemoryRouter>
      </LanguageProvider>,
    )
    const chart = within(screen.getByRole('region', { name: 'Tadawul All Share Index' }))
    expect(await chart.findByText('100')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Refresh chart' }))
    expect((await chart.findByRole('alert')).textContent).toContain(
      'The market chart is unavailable',
    )
    expect(chart.getByText('100')).toBeTruthy()
  })

  it('opens localized backend news details and links back to the article market', async () => {
    const request = vi.fn().mockResolvedValue({
      id: 'news-1',
      market: 'US',
      source: 'Demo',
      title: 'Market story',
      summary: 'A market summary.',
      publishedAt: '2026-01-02T10:00:00Z',
      highlight: 'Highlights',
      content: ['Article body.'],
    })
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
    render(
      <LanguageProvider>
        <MemoryRouter initialEntries={['/news/news-1']}>
          <AuthContext.Provider value={auth}>
            <AppQueryProvider>
              <Routes>
                <Route path="/news/:id" element={<NewsDetailsPage />} />
              </Routes>
            </AppQueryProvider>
          </AuthContext.Provider>
        </MemoryRouter>
      </LanguageProvider>,
    )
    expect(await screen.findByText('Article body.')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Back to market' }).getAttribute('href')).toBe(
      '/?market=US',
    )
    expect(request).toHaveBeenCalledWith('/v1/news/news-1?lang=en', expect.anything())
  })
})
