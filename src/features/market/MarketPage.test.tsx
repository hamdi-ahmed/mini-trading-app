// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AuthContext } from '../auth/AuthContext'
import { ApiError } from '../../lib/api'
import { LanguageProvider } from '../../locales/LanguageProvider'
import { MarketPage } from './MarketPage'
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
    expect(screen.getByText('Illustrative')).toBeTruthy()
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
    expect(await screen.findByText('$100.50')).toBeTruthy()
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
    expect(await screen.findByText('$101.25')).toBeTruthy()
    expect(screen.getByText('Live')).toBeTruthy()
    const firstSocket = FakeSocket.current
    act(() => firstSocket.onclose?.({ code: 1012 }))
    await waitFor(() => expect(FakeSocket.current).not.toBe(firstSocket), { timeout: 2_500 })
    const socket = FakeSocket.current
    act(() => {
      socket.message({ type: 'authenticated' })
      for (const instrument of instruments) socket.message({ type: 'subscription', instrumentId: instrument.id, mode: 'streaming' })
    })
    expect(screen.queryByText('Live')).toBeNull()
    expect(screen.getByText('$101.25')).toBeTruthy()
    view.unmount()
    expect(socket.close).toHaveBeenCalledOnce()
  })

  it('shows an actionable entitlement error without invented prices', async () => {
    renderMarket(vi.fn().mockRejectedValue(new ApiError('Forbidden', 403)), '/?market=US')
    expect(await screen.findByRole('alert')).toHaveProperty('textContent',
      expect.stringContaining('US prices require an enabled Alpaca feed'))
    expect(screen.queryByRole('table')).toBeNull()
    expect(screen.getByRole('button', { name: 'Try again' })).toBeTruthy()
  })

  it('distinguishes a network failure from an entitlement denial', async () => {
    renderMarket(vi.fn().mockRejectedValue(new Error('Network failed')), '/?market=US')
    expect(await screen.findByRole('alert')).toHaveProperty('textContent',
      expect.stringContaining('Market data is unavailable. Check your connection'))
  })
})
