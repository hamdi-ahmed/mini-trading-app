// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AuthContext } from '../auth/AuthContext'
import { ApiError } from '../../lib/api'
import { LanguageProvider } from '../../locales/LanguageProvider'
import { MarketPage } from './MarketPage'
import { NewsDetailsPage } from './NewsDetailsPage'
import type { AuthenticatedRequest } from './types/market.types'

class FakeSocket {
  static current: FakeSocket
  onopen: (() => void) | null = null
  onmessage: ((event: { data: string }) => void) | null = null
  onerror: (() => void) | null = null
  onclose: ((event: { code: number }) => void) | null = null
  send = vi.fn()
  close = vi.fn()
  constructor() { FakeSocket.current = this }
  message(value: unknown) { this.onmessage?.({ data: JSON.stringify(value) }) }
}

const instruments = ['AAPL', 'MSFT', 'NVDA', 'AMZN', 'TSLA'].map((symbol) =>
  ({ id: `alpaca:${symbol}`, symbol, name: symbol, market: 'US', currency: 'USD', exchange: 'NASDAQ', tradable: true }))
const liveQuote = (value: number) => ({
  instrumentId: 'alpaca:AAPL', provider: 'alpaca', feed: 'iex', session: 'open',
  receivedAt: new Date().toISOString(),
  price: { value, asOf: new Date().toISOString(), sequence: 1 },
})

function renderMarket(request: AuthenticatedRequest, path = '/') {
  const auth = { status: 'authenticated' as const, session: null, message: null,
    signIn: vi.fn(), signOut: vi.fn(), retry: vi.fn(), authorizedRequest: request }
  return render(<LanguageProvider><MemoryRouter initialEntries={[path]}><AuthContext.Provider value={auth}><MarketPage /></AuthContext.Provider></MemoryRouter></LanguageProvider>)
}

afterEach(() => { cleanup(); vi.unstubAllGlobals() })

describe('market lists', () => {
  it('displays and filters illustrative Saudi prices from the backend', async () => {
    const request = vi.fn().mockResolvedValue([{ symbol: '2222', name: 'Saudi Aramco', nameAr: 'أرامكو السعودية',
      market: 'SA', currency: 'SAR', lastPrice: 27.62, isMock: true }])
    renderMarket(request)
    expect(await screen.findByText('Saudi Aramco')).toBeTruthy()
    expect(within(screen.getByRole('region', { name: 'Stock list' })).getByText('Illustrative')).toBeTruthy()
    expect(screen.getByRole('link', { name: /2222/ }).getAttribute('href')).toBe('/stocks/SA/2222')
    fireEvent.change(screen.getByRole('searchbox', { name: 'Filter displayed stocks' }), { target: { value: 'absent' } })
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
    const stockList = within(screen.getByRole('region', { name: 'Stock list' }))
    expect(await stockList.findByText('$100.50')).toBeTruthy()
    await waitFor(() => expect(FakeSocket.current).toBeDefined())
    act(() => {
      FakeSocket.current.onopen?.()
      FakeSocket.current.message({ type: 'authenticated' })
      for (const instrument of instruments) FakeSocket.current.message({ type: 'subscription', instrumentId: instrument.id, mode: 'streaming' })
    })
    expect(screen.queryByText('Live')).toBeNull()
    act(() => {
      FakeSocket.current.message({ type: 'quote', quote: { ...liveQuote(101.25),
        price: { value: 101.25, asOf: new Date(Date.now() + 1).toISOString(), sequence: 2 } } })
    })
    expect(await stockList.findByText('$101.25')).toBeTruthy()
    expect(stockList.getByText('Live')).toBeTruthy()
    const firstSocket = FakeSocket.current
    act(() => firstSocket.onclose?.({ code: 1012 }))
    await waitFor(() => expect(FakeSocket.current).not.toBe(firstSocket), { timeout: 2_500 })
    const socket = FakeSocket.current
    act(() => {
      socket.message({ type: 'authenticated' })
      for (const instrument of instruments) socket.message({ type: 'subscription', instrumentId: instrument.id, mode: 'streaming' })
    })
    expect(screen.queryByText('Live')).toBeNull()
    expect(stockList.getByText('$101.25')).toBeTruthy()
    view.unmount()
    expect(socket.close).toHaveBeenCalledOnce()
  })

  it('shows an actionable entitlement error without invented prices', async () => {
    renderMarket(vi.fn().mockRejectedValue(new ApiError('Forbidden', 403)), '/?market=US')
    const stockList = within(screen.getByRole('region', { name: 'Stock list' }))
    expect(await stockList.findByRole('alert')).toHaveProperty('textContent',
      expect.stringContaining('US prices require an enabled Alpaca feed'))
    expect(screen.queryByRole('table')).toBeNull()
    expect(stockList.getByRole('button', { name: 'Try again' })).toBeTruthy()
  })

  it('distinguishes a network failure from an entitlement denial', async () => {
    renderMarket(vi.fn().mockRejectedValue(new Error('Network failed')), '/?market=US')
    expect(await within(screen.getByRole('region', { name: 'Stock list' })).findByRole('alert')).toHaveProperty('textContent',
      expect.stringContaining('Market data is unavailable. Check your connection'))
  })

  it('displays the backend chart, displayed-stock movers and market news independently', async () => {
    const request = vi.fn((path: string) => {
      if (path.includes('/quotes/batch')) return Promise.resolve([{ symbol: '2222', name: 'Saudi Aramco', nameAr: 'أرامكو',
        market: 'SA', currency: 'SAR', lastPrice: 27.62, isMock: true, changePercent: 1.5 }])
      if (path.includes('/market/charts')) return Promise.resolve({ market: 'SA', symbol: 'TASI', period: path.includes('period=1D') ? '1D' : '1M',
        points: [{ timestamp: '2026-01-01T10:00:00Z', close: 100 }, { timestamp: '2026-01-02T10:00:00Z', close: 105 }] })
      if (path.includes('/news?')) return Promise.resolve([{ id: 'news-1', market: 'SA', source: 'Demo',
        title: 'Market story', summary: 'A market summary.', publishedAt: '2026-01-02T10:00:00Z' }])
      return Promise.reject(new Error('Unexpected request'))
    })
    renderMarket(request)
    expect(await screen.findByText('Market story')).toBeTruthy()
    const chart = within(screen.getByRole('region', { name: 'Tadawul All Share Index' }))
    expect((await chart.findByRole('img')).getAttribute('aria-label')).toContain('105')
    const movers = within(screen.getByRole('region', { name: 'Market movers' }))
    expect(movers.getByText('+1.5%')).toBeTruthy()
    expect(screen.getByText('Changes among the stocks displayed below, not the whole market.')).toBeTruthy()
    fireEvent.click(chart.getByRole('button', { name: '1D' }))
    await waitFor(() => expect(request).toHaveBeenCalledWith(expect.stringContaining('period=1D'), expect.anything()))
  })

  it('allows news retry without blocking the stock list', async () => {
    let newsCalls = 0
    const request = vi.fn((path: string) => {
      if (path.includes('/quotes/batch')) return Promise.resolve([{ symbol: '2222', name: 'Saudi Aramco', nameAr: 'أرامكو',
        market: 'SA', currency: 'SAR', lastPrice: 27.62, isMock: true }])
      if (path.includes('/news?')) return ++newsCalls === 1 ? Promise.reject(new Error('Unavailable')) : Promise.resolve([])
      if (path.includes('/market/charts')) return Promise.resolve({ market: 'SA', symbol: 'TASI', period: '1M', points: [] })
      return Promise.reject(new Error('Unexpected request'))
    })
    renderMarket(request)
    const news = within(screen.getByRole('region', { name: 'Market news' }))
    expect(await news.findByRole('alert')).toHaveProperty('textContent', expect.stringContaining('Market news is unavailable'))
    expect(await screen.findByText('Saudi Aramco')).toBeTruthy()
    fireEvent.click(news.getByRole('button', { name: 'Try again' }))
    expect(await news.findByText('No news is available for this market.')).toBeTruthy()
  })

  it('does not replace a newly selected chart period with an older response', async () => {
    let resolveOld: (value: unknown) => void = () => { throw new Error('Chart request was not started') }
    const oldRequest = new Promise((resolve) => { resolveOld = resolve })
    const request = vi.fn((path: string) => {
      if (path.includes('/quotes/batch') || path.includes('/news?')) return Promise.resolve([])
      if (path.includes('period=1M')) return oldRequest
      if (path.includes('period=1D')) return Promise.resolve({ market: 'SA', symbol: 'TASI', period: '1D',
        points: [{ timestamp: '2026-01-02T10:00:00Z', close: 200 }] })
      return Promise.reject(new Error('Unexpected request'))
    })
    renderMarket(request)
    const chart = within(screen.getByRole('region', { name: 'Tadawul All Share Index' }))
    await waitFor(() => expect(request).toHaveBeenCalledWith(expect.stringContaining('period=1M'), expect.anything()))
    fireEvent.click(chart.getByRole('button', { name: '1D' }))
    expect(await chart.findByText('200')).toBeTruthy()
    await act(async () => resolveOld({ market: 'SA', symbol: 'TASI', period: '1M',
      points: [{ timestamp: '2026-01-01T10:00:00Z', close: 100 }] }))
    expect(chart.getByText('200')).toBeTruthy()
    expect(chart.queryByText('100')).toBeNull()
  })

  it('opens localized backend news details and links back to the article market', async () => {
    const request = vi.fn().mockResolvedValue({ id: 'news-1', market: 'US', source: 'Demo',
      title: 'Market story', summary: 'A market summary.', publishedAt: '2026-01-02T10:00:00Z',
      highlight: 'Highlights', content: ['Article body.'] })
    const auth = { status: 'authenticated' as const, session: null, message: null,
      signIn: vi.fn(), signOut: vi.fn(), retry: vi.fn(), authorizedRequest: request }
    render(<LanguageProvider><MemoryRouter initialEntries={['/news/news-1']}><AuthContext.Provider value={auth}>
      <Routes><Route path="/news/:id" element={<NewsDetailsPage />} /></Routes>
    </AuthContext.Provider></MemoryRouter></LanguageProvider>)
    expect(await screen.findByText('Article body.')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Back to market' }).getAttribute('href')).toBe('/?market=US')
    expect(request).toHaveBeenCalledWith('/v1/news/news-1?lang=en', expect.anything())
  })
})
