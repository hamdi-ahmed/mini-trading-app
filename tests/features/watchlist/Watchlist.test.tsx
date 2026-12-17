// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
  within,
  act,
} from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthContext, type AuthContextValue } from '@/features/auth/AuthContext'
import { LanguageProvider } from '@/locales/LanguageProvider'
import { SideMenuProvider } from '@/components/layout/SideMenuProvider'
import { SideMenu } from '@/components/layout/SideMenu'
import { ToastProvider } from '@/components/shared/ToastProvider'
import { Watchlist } from '@/features/watchlist/components/Watchlist'
import { WatchlistButton } from '@/features/watchlist/components/WatchlistButton'
import { useWatchlistActions } from '@/features/watchlist/hooks/useWatchlist'
import { watchlistQueryKeys } from '@/constants/queriesKeys'
import { Market } from '@/features/market/types/market.types'
import type { WatchlistItem } from '@/features/watchlist/types/watchlist.types'
import type { ReactNode } from 'react'

const addedAt = '2026-01-02T00:00:00Z'
const item = (symbol: string, order: number): WatchlistItem => ({
  symbol,
  order,
  addedAt,
  market: Market.Saudi,
})
const quote = (symbol: string) => ({
  symbol,
  name: symbol === '2222' ? 'Aramco' : 'National Bank',
  nameAr: 'شركة',
  market: 'SA',
  currency: 'SAR',
  lastPrice: 27,
  changePercent: 1.2,
  volume: 100,
  isMock: true,
})

beforeEach(() => {
  Object.defineProperties(HTMLDialogElement.prototype, {
    showModal: {
      configurable: true,
      value() {
        this.open = true
      },
    },
    close: {
      configurable: true,
      value() {
        this.open = false
      },
    },
  })
})
afterEach(() => {
  cleanup()
  Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal')
  Reflect.deleteProperty(HTMLDialogElement.prototype, 'close')
})

function setup(initial: WatchlistItem[] = [], removeFails = false) {
  let items = initial
  const request = vi.fn(async (path: string, init?: RequestInit) => {
    if (path === '/v1/watchlists') return { watchlistId: 'watch-test', items }
    if (path === '/v1/watchlists/quotes') return items.map(({ symbol }) => quote(symbol))
    if (path === '/v1/market-data/capabilities') return { savedItemIdentity: false }
    if (path.startsWith('/v1/market/quotes/batch')) return ['2222', '1180'].map(quote)
    if (path === '/v1/watchlists/symbols') {
      const { symbol } = JSON.parse(String(init?.body))
      const saved = item(symbol, items.length)
      items = [...items, saved]
      return saved
    }
    if (path.startsWith('/v1/watchlists/symbols/')) {
      if (removeFails) throw new Error('Backend unavailable')
      const symbol = path.split('/').at(-1)
      items = items.filter((entry) => entry.symbol !== symbol)
      return { symbol, removedAt: addedAt }
    }
    if (path === '/v1/watchlists/reorder') {
      const { symbols }: { symbols: string[] } = JSON.parse(String(init?.body))
      items = symbols.map((symbol, order) => ({
        ...items.find((entry) => entry.symbol === symbol)!,
        order,
      }))
      return { symbols, updatedAt: addedAt }
    }
    throw new Error(`Unexpected request: ${path}`)
  })
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const auth: AuthContextValue = {
    status: 'authenticated',
    session: null,
    sessionGeneration: 0,
    message: null,
    signIn: vi.fn(),
    signOut: vi.fn(),
    retry: vi.fn(),
    authorizedRequest: request,
  }
  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <LanguageProvider>
        <MemoryRouter>
          <AuthContext.Provider value={auth}>
            <QueryClientProvider client={client}>
              <ToastProvider>
                <SideMenuProvider>{children}</SideMenuProvider>
              </ToastProvider>
            </QueryClientProvider>
          </AuthContext.Provider>
        </MemoryRouter>
      </LanguageProvider>
    )
  }
  return { request, client, Wrapper }
}

describe('watchlist', () => {
  it('opens the requested stock from details, persists it, prevents duplicates and toasts add/remove', async () => {
    const { Wrapper, request } = setup()
    render(
      <>
        <WatchlistButton market={Market.Saudi} symbol="2222" />
        <SideMenu onNavigate={vi.fn()} />
      </>,
      { wrapper: Wrapper },
    )
    fireEvent.click(screen.getByRole('button', { name: 'Add to watchlist' }))
    const search = await screen.findByRole('dialog', { name: 'Add stock' })
    expect((within(search).getByRole('searchbox') as HTMLInputElement).value).toBe('2222')
    fireEvent.click(await within(search).findByRole('button', { name: /Aramco/ }))
    expect(await screen.findByText('Stock added to your watchlist.')).toBeTruthy()
    expect(screen.queryByRole('dialog', { name: 'Add stock' })).toBeNull()
    const saved = screen.getByRole('button', { name: 'Open saved stock in watchlist' })
    fireEvent.click(saved)
    expect(await screen.findByText('This stock is already in your watchlist.')).toBeTruthy()
    expect(request.mock.calls.filter(([path]) => path === '/v1/watchlists/symbols')).toHaveLength(1)
    fireEvent.click(screen.getByLabelText('Manage stock: 2222'))
    fireEvent.click(screen.getByRole('button', { name: 'Remove' }))
    expect(await screen.findByText('Stock removed from your watchlist.')).toBeTruthy()
    expect(await screen.findByText('Your watchlist is empty')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Add to watchlist' })).toBeTruthy()
  })

  it('saves keyboard reordering and cancels unsaved touch-button changes', async () => {
    const { Wrapper, request } = setup([item('2222', 0), item('1180', 1)])
    const view = render(<Watchlist />, { wrapper: Wrapper })
    const handle = await screen.findByRole('button', { name: 'Reorder stock: 2222' })
    fireEvent.keyDown(handle, { key: 'ArrowDown' })
    fireEvent.click(screen.getByRole('button', { name: 'Done' }))
    expect(await screen.findByText('Watchlist order saved.')).toBeTruthy()
    expect(request.mock.calls.find(([path]) => path === '/v1/watchlists/reorder')?.[1]?.body).toBe(
      JSON.stringify({ symbols: ['1180', '2222'] }),
    )
    fireEvent.click(screen.getByRole('button', { name: 'Reorder stock: 1180' }))
    fireEvent.click(screen.getByRole('button', { name: 'Move down: 1180' }))
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(
      [...view.container.querySelectorAll('.watchlist-stock-name strong')].map(
        (node) => node.textContent,
      ),
    ).toEqual(['1180', '2222'])
    expect(request.mock.calls.filter(([path]) => path === '/v1/watchlists/reorder')).toHaveLength(1)
  })

  it('keeps a stock when removal fails and does not show a success toast', async () => {
    const { Wrapper } = setup([item('2222', 0)], true)
    render(<Watchlist />, { wrapper: Wrapper })
    fireEvent.click(await screen.findByLabelText('Manage stock: 2222'))
    fireEvent.click(screen.getByRole('button', { name: 'Remove' }))
    expect(await screen.findByRole('alert')).toBeTruthy()
    expect(screen.getByRole('link', { name: /2222/ })).toBeTruthy()
    expect(screen.queryByText('Stock removed from your watchlist.')).toBeNull()
  })

  it.each(['duplicate', 'limit', 'identityUnavailable'] as const)(
    'rejects %s without sending an add request',
    async (code) => {
      const { Wrapper, request, client } = setup()
      const items =
        code === 'duplicate'
          ? [item('2222', 0)]
          : code === 'limit'
            ? Array.from({ length: 30 }, (_, index) => item(String(1000 + index), index))
            : []
      client.setQueryData(watchlistQueryKeys.list(), { watchlistId: 'watch-test', items })
      const { result } = renderHook(useWatchlistActions, { wrapper: Wrapper })
      act(() =>
        result.current.add.mutate({
          symbol: code === 'identityUnavailable' ? 'AAPL' : '2222',
          market: code === 'identityUnavailable' ? Market.US : Market.Saudi,
        }),
      )
      await waitFor(() => expect(result.current.add.isError).toBe(true))
      expect(result.current.add.error).toMatchObject({ code })
      expect(request.mock.calls.some(([path]) => path === '/v1/watchlists/symbols')).toBe(false)
    },
  )
})
