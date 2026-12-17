import type { Language } from '../locales/types'
import type { ChartPeriod } from '../features/market/types/chart.types'
import type { Market } from '../features/market/types/market.types'
import type { NewsMarket } from '../features/market/types/news.types'

export const watchlistQueryKeys = {
  all: ['watchlist'] as const,
  list: () => ['watchlist', 'list'] as const,
  quotes: () => ['watchlist', 'quotes'] as const,
  capabilities: () => ['watchlist', 'capabilities'] as const,
}

export const marketQueryKeys = {
  saudiStocks: () => ['market', 'saudi-stocks'] as const,
  instruments: (symbol?: string) => ['market', 'instruments', symbol ?? 'list'] as const,
  snapshots: (ids: string[]) => ['market', 'snapshots', ...ids] as const,
  chart: (market: Market, period: ChartPeriod) => ['market', 'chart', market, period] as const,
  news: (market: NewsMarket, language: Language) => ['market', 'news', market, language] as const,
  article: (id: string, language: Language) => ['market', 'article', id, language] as const,
  company: (market: Market, symbol: string) => ['market', 'company', market, symbol] as const,
  history: (market: Market, symbol: string, period: ChartPeriod) =>
    ['market', 'history', market, symbol, period] as const,
  trades: (market: Market, symbol: string) => ['market', 'trades', market, symbol] as const,
}

export const catalogQueryKeys = {
  funds: () => ['market-catalog', 'funds'] as const,
  fund: (symbol: string) => ['market-catalog', 'fund', symbol] as const,
  fundHistory: (symbol: string) => ['market-catalog', 'fund-history', symbol] as const,
  bots: (language: Language) => ['market-catalog', 'bots', language] as const,
  bot: (id: string, language: Language) => ['market-catalog', 'bot', id, language] as const,
}
