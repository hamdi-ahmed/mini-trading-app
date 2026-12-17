// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { LanguageProvider } from '@/locales/LanguageProvider'
import { MarketCatalog } from '@/features/market/components/layout/MarketCatalog'

const queryMocks = vi.hoisted(() => ({
  funds: vi.fn(),
  fundDetails: vi.fn(),
  fundHistory: vi.fn(),
  bots: vi.fn(),
  botDetails: vi.fn(),
  botListDetails: vi.fn((): unknown[] => []),
}))

vi.mock('@/features/market/hooks/useCatalogQueries', () => ({
  useFundsCatalog: queryMocks.funds,
  useFundCatalogDetails: queryMocks.fundDetails,
  useFundCatalogHistory: queryMocks.fundHistory,
  useBotsCatalog: queryMocks.bots,
  useBotsCatalogDetails: queryMocks.botListDetails,
  useBotCatalogDetails: queryMocks.botDetails,
}))

vi.mock('@/features/market/hooks/useMarketNews', () => ({
  useMarketNews: () => ({ data: [], isPending: false, isError: false, refetch: vi.fn() }),
}))

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

const query = <T,>(data: T) => ({
  data,
  isPending: false,
  isError: false,
  refetch: vi.fn(),
})

describe('MarketCatalog', () => {
  it('shows the first fund detail automatically below the horizontal selection strip', () => {
    queryMocks.funds.mockReturnValue(
      query([
        {
          symbol: 'AFQ1',
          name: 'Afaq Growth',
          provider: 'Afaq',
          market: 'MF',
          currency: 'SAR',
          nav: 12.5,
          previousNav: 12.25,
          change: 0.25,
          changePercent: 2.04,
          navAsOf: '2026-12-16T00:00:00.000Z',
          isMock: true,
        },
      ]),
    )
    queryMocks.bots.mockReturnValue(query([]))
    queryMocks.fundDetails.mockReturnValue(
      query({
        symbol: 'AFQ1',
        name: 'Afaq Growth',
        provider: 'Afaq',
        market: 'MF',
        currency: 'SAR',
        nav: 12.5,
        previousNav: 12.25,
        change: 0.25,
        changePercent: 2.04,
        navAsOf: '2026-12-16T00:00:00.000Z',
        isMock: true,
      }),
    )
    queryMocks.fundHistory.mockReturnValue(
      query({
        symbol: 'AFQ1',
        currency: 'SAR',
        isMock: true,
        points: [{ timestamp: '2026-12-16T00:00:00.000Z', close: 12.5 }],
      }),
    )

    render(
      <LanguageProvider>
        <MarketCatalog kind="funds" />
      </LanguageProvider>,
    )
    expect(screen.getByRole('heading', { name: 'Afaq Growth' })).toBeTruthy()
    expect(screen.getByRole('button', { name: /Afaq Growth/ }).getAttribute('aria-pressed')).toBe(
      'true',
    )
    expect(screen.getAllByText(/Illustrative fund NAV/)).toHaveLength(2)
    const chart = screen.getByRole('heading', { name: 'Historical NAV' })
    const overview = screen.getByRole('heading', { name: 'Fund overview' })
    expect(chart.compareDocumentPosition(overview) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('filters funds by search and switches the inline detail when a fund is selected', () => {
    const funds = [
      {
        symbol: 'AFQ1',
        name: 'Afaq Growth',
        provider: 'Afaq',
        market: 'MF' as const,
        currency: 'SAR' as const,
        nav: 12.5,
        previousNav: 12.25,
        change: 0.25,
        changePercent: 2.04,
        navAsOf: '2026-12-16T00:00:00.000Z',
        isMock: true,
      },
      {
        symbol: 'NMR2',
        name: 'Namaa Income',
        provider: 'Namaa',
        market: 'MF' as const,
        currency: 'SAR' as const,
        nav: 10.2,
        previousNav: 10,
        change: 0.2,
        changePercent: 2,
        navAsOf: '2026-12-16T00:00:00.000Z',
        isMock: false,
      },
    ]
    queryMocks.funds.mockReturnValue(query(funds))
    queryMocks.bots.mockReturnValue(query([]))
    queryMocks.fundDetails.mockImplementation((symbol: string) =>
      query(funds.find((fund) => fund.symbol === symbol)!),
    )
    queryMocks.fundHistory.mockImplementation((symbol: string) =>
      query({
        symbol,
        currency: 'SAR',
        isMock: true,
        points: [{ timestamp: '2026-12-16T00:00:00.000Z', close: 12.5 }],
      }),
    )

    render(
      <LanguageProvider>
        <MarketCatalog kind="funds" />
      </LanguageProvider>,
    )

    expect(screen.getByRole('heading', { name: 'Afaq Growth' })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Namaa Income/ }))
    expect(screen.getByRole('heading', { name: 'Namaa Income' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Mutual funds' })).toBeTruthy()
    expect(screen.getByRole('button', { name: /Namaa Income/ }).getAttribute('aria-pressed')).toBe(
      'true',
    )

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search funds' }), {
      target: { value: 'Afaq' },
    })
    expect(screen.queryByRole('button', { name: /Namaa Income/ })).toBeNull()
    expect(screen.getByRole('heading', { name: 'Afaq Growth' })).toBeTruthy()
  })

  it('renders bot summary currency totals separately by market', () => {
    const bots = [
      {
        id: 'sa-bot',
        name: 'Saudi bot',
        strategy: 'grid',
        market: 'SA' as const,
        status: 'running',
        capital: 10000,
        pnl: 150,
        winRate: 62,
        trades: 3,
        symbols: ['2222'],
        isMock: false,
      },
      {
        id: 'us-bot',
        name: 'US bot',
        strategy: 'grid',
        market: 'US' as const,
        status: 'paused',
        capital: 2000,
        pnl: 50,
        winRate: 55,
        trades: 4,
        symbols: ['AAPL'],
        isMock: false,
      },
    ]
    queryMocks.funds.mockReturnValue(query([]))
    queryMocks.bots.mockReturnValue(query(bots))
    queryMocks.botListDetails.mockReturnValue([
      {
        data: {
          ...bots[1],
          activity: [
            {
              id: 'us-activity',
              botId: 'us-bot',
              type: 'buy',
              symbol: 'AAPL',
              price: 180,
              minutesAgo: 3,
            },
          ],
        },
        isPending: false,
        isError: false,
      },
    ])

    render(
      <MemoryRouter>
        <LanguageProvider>
          <MarketCatalog kind="bots" />
        </LanguageProvider>
      </MemoryRouter>,
    )

    const summary = screen.getByRole('region', { name: 'Bot summary' })
    expect(summary.textContent).toContain('SAR')
    expect(summary.textContent).toContain('10,000.00')
    expect(summary.textContent).toContain('150.00')
    expect(summary.textContent).toContain('$2,000.00')
    expect(summary.textContent).toContain('$50.00')
    expect(summary.textContent).not.toContain('SAR 12,000')
    expect(summary.textContent).toContain('1 / 2')
    expect(summary.textContent).toContain('7')
    expect(screen.getByRole('heading', { name: 'Recent bot activity' })).toBeTruthy()
    expect(screen.getByText('Buy')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'AAPL' }).getAttribute('href')).toBe('/stocks/US/AAPL')
  })

  it('shows bot information without controls that start trading or place orders', () => {
    queryMocks.funds.mockReturnValue(query([]))
    queryMocks.bots.mockReturnValue(
      query([
        {
          id: 'bot-1',
          name: 'Range scout',
          strategy: 'grid',
          market: 'SA',
          status: 'paused',
          capital: 10000,
          pnl: 120,
          winRate: 62,
          trades: 34,
          symbols: ['2222'],
          isMock: false,
        },
      ]),
    )
    queryMocks.botDetails.mockReturnValue(
      query({
        id: 'bot-1',
        name: 'Range scout',
        strategy: 'grid',
        market: 'SA',
        status: 'paused',
        capital: 10000,
        pnl: 120,
        winRate: 62,
        trades: 34,
        symbols: ['2222'],
        isMock: false,
        runtimeHours: 120,
        last24hTrades: 2,
        priceRange: { min: 10, max: 20 },
        networks: 1,
        gridProfit: 120,
        fees: 4,
        chartPoints: { '1M': [{ timestamp: '2026-12-16T12:00:00.000Z', close: 101 }] },
        activity: [
          {
            id: 'activity-1',
            botId: 'bot-1',
            type: 'buy',
            symbol: '2222',
            price: 18.5,
            minutesAgo: 4,
          },
        ],
      }),
    )

    render(
      <MemoryRouter>
        <LanguageProvider>
          <MarketCatalog kind="bots" />
        </LanguageProvider>
      </MemoryRouter>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'View details: Range scout' }))

    expect(screen.getByText(/this page does not run bots or place trades/)).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Recent bot activity' })).toBeTruthy()
    expect(screen.getByText('Buy')).toBeTruthy()
    expect(
      screen
        .getAllByRole('link', { name: '2222' })
        .every((link) => link.getAttribute('href') === '/stocks/SA/2222'),
    ).toBe(true)
    expect((screen.getByRole('button', { name: /Start bot/ }) as HTMLButtonElement).disabled).toBe(
      true,
    )
  })

  it('keeps cached list content visible and exposes a retry after a refresh error', () => {
    const refetch = vi.fn()
    queryMocks.funds.mockReturnValue({ data: [], isPending: false, isError: true, refetch })
    queryMocks.bots.mockReturnValue(query([]))

    render(
      <LanguageProvider>
        <MarketCatalog kind="funds" />
      </LanguageProvider>,
    )
    expect(
      screen.getByText('The latest refresh failed. Previously loaded information is still shown.'),
    ).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(refetch).toHaveBeenCalledOnce()
  })
})
