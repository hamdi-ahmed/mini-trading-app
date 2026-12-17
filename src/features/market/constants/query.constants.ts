import type { Language } from '../../../locales/translations'
import type { ChartPeriod } from '../types/chart.types'
import type { Market } from '../types/market.types'

export const MARKET_QUERY_STALE_MS = {
  prices: 5_000,
  saudiStocks: 30_000,
  history: 60_000,
  news: 60_000,
  instruments: 5 * 60_000,
  company: 5 * 60_000,
  trades: 30_000,
} as const

export const marketQueryKeys = {
  saudiStocks: () => ['market', 'saudi-stocks'] as const,
  instruments: (symbol?: string) => ['market', 'instruments', symbol ?? 'list'] as const,
  snapshots: (ids: string[]) => ['market', 'snapshots', ...ids] as const,
  chart: (market: Market, period: ChartPeriod) => ['market', 'chart', market, period] as const,
  news: (market: Market, language: Language) => ['market', 'news', market, language] as const,
  article: (id: string, language: Language) => ['market', 'article', id, language] as const,
  company: (market: Market, symbol: string) => ['market', 'company', market, symbol] as const,
  history: (market: Market, symbol: string, period: ChartPeriod) => ['market', 'history', market, symbol, period] as const,
  trades: (market: Market, symbol: string) => ['market', 'trades', market, symbol] as const,
}
