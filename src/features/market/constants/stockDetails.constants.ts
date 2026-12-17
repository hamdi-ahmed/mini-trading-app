import type { TranslationKey } from '../../../locales/translations'
import type { QuoteMetric } from '../types/stock-details.types'

export const QUOTE_METRICS: ReadonlyArray<{
  key: QuoteMetric
  label: TranslationKey
  currency: boolean
}> = [
  { key: 'open', label: 'detailOpen', currency: true },
  { key: 'low', label: 'detailDayLow', currency: true },
  { key: 'high', label: 'detailDayHigh', currency: true },
  { key: 'volume', label: 'detailVolume', currency: false },
  { key: 'bid', label: 'detailBid', currency: true },
  { key: 'ask', label: 'detailAsk', currency: true },
]

export const TRADE_PREVIEW_COUNT = 6
