import type { TranslationKey } from '../../../locales/types'
import type { QuoteMetric } from '../types/stock-details.types'

export const QUOTE_METRICS: ReadonlyArray<{
  key: QuoteMetric
  label: TranslationKey
  currency: boolean
}> = [
  { key: 'open', label: 'stocks.details.open', currency: true },
  { key: 'low', label: 'stocks.details.dayLow', currency: true },
  { key: 'high', label: 'stocks.details.dayHigh', currency: true },
  { key: 'volume', label: 'stocks.details.volume', currency: false },
  { key: 'bid', label: 'stocks.details.bid', currency: true },
  { key: 'ask', label: 'stocks.details.ask', currency: true },
]

export const TRADE_PREVIEW_COUNT = 6
