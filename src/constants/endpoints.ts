import { MARKET_DATA_GATEWAY_PATH } from './AppEnvironments'

const segment = (value: string) => encodeURIComponent(value)
const gateway = MARKET_DATA_GATEWAY_PATH

export function marketGatewayPath() {
  if (!/^\/(?!\/)[a-zA-Z0-9/_-]+$/.test(gateway))
    throw new Error('Invalid market data gateway path')
  return gateway.replace(/\/$/, '')
}

export const ENDPOINTS = {
  auth: {
    login: '/v1/auth/login',
    refresh: '/v1/auth/refresh',
    logout: '/v1/auth/logout',
  },
  watchlist: {
    list: '/v1/watchlists',
    quotes: '/v1/watchlists/quotes',
    symbols: '/v1/watchlists/symbols',
    symbol: (symbol: string) => `/v1/watchlists/symbols/${segment(symbol)}`,
    reorder: '/v1/watchlists/reorder',
  },
  market: {
    quotes: '/v1/market/quotes/batch',
    chart: '/v1/market/charts',
    stock: (symbol: string) => `/v1/market/stocks/${segment(symbol)}`,
    history: (symbol: string) => `/v1/market/stocks/${segment(symbol)}/history`,
    trades: (symbol: string) => `/v1/market/stocks/${segment(symbol)}/trades`,
  },
  sahmk: {
    quote: (symbol: string) => `/v1/sahmk/quote/${segment(symbol)}`,
    company: (symbol: string) => `/v1/sahmk/company/${segment(symbol)}`,
  },
  feed: {
    capabilities: () => `${marketGatewayPath()}/capabilities`,
    instruments: () => `${marketGatewayPath()}/instruments/resolve`,
    snapshots: () => `${marketGatewayPath()}/snapshots`,
    tickets: () => `${marketGatewayPath()}/stream-sessions`,
    stream: () => `${marketGatewayPath()}/stream`,
    history: () => `${marketGatewayPath()}/history`,
    fundamentals: () => `${marketGatewayPath()}/fundamentals`,
    trades: () => `${marketGatewayPath()}/trades`,
  },
  news: {
    list: '/v1/news',
    details: (id: string) => `/v1/news/${segment(id)}`,
  },
  funds: {
    list: '/v1/market/mutual-funds',
    details: (symbol: string) => `/v1/market/mutual-funds/${segment(symbol)}`,
    history: (symbol: string) => `/v1/market/mutual-funds/${segment(symbol)}/history`,
  },
  bots: {
    list: '/v1/bots',
    details: (id: string) => `/v1/bots/${segment(id)}`,
  },
} as const
