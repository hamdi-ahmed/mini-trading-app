export { marketQueryKeys } from '../../../constants/queriesKeys'

export const MARKET_QUERY_STALE_MS = {
  prices: 5_000,
  saudiStocks: 30_000,
  history: 60_000,
  news: 60_000,
  instruments: 5 * 60_000,
  company: 5 * 60_000,
  trades: 30_000,
} as const
