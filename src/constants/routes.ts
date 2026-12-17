import type { MarketSection } from '../features/market/types/dashboard.types'
import type { Market } from '../features/market/types/market.types'

export const routes = {
  market: '/',
  login: '/login',
  stockDetails: '/stocks/:market/:symbol',
  newsDetails: '/news/:id',
  watchlist: '/watchlist',
  notFound: '*',
} as const

export const routePaths = {
  market: (market?: MarketSection) =>
    market ? `${routes.market}?${new URLSearchParams({ market })}` : routes.market,
  stockDetails: (market: Market, symbol: string) =>
    generatePath(routes.stockDetails, { market, symbol }),
  newsDetails: (id: string) => generatePath(routes.newsDetails, { id }),
} as const
import { generatePath } from 'react-router'
