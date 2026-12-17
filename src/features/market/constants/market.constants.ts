import type { TranslationKey } from '../../../locales/translations'
import { ChartPeriod } from '../types/chart.types'
import { Market } from '../types/market.types'

export const SAUDI_SYMBOLS = ['2222', '1180', '1120', '2010', '7010']
export const US_SYMBOLS = ['AAPL', 'MSFT', 'NVDA', 'AMZN', 'TSLA']
export const PRICE_STALE_MS = 60_000
export const SNAPSHOT_INTERVAL_MS = 30_000

export const CHART_PERIOD_OPTIONS: ReadonlyArray<{ value: ChartPeriod; label: TranslationKey }> = [
  { value: ChartPeriod.Day, label: 'chartPeriodDay' },
  { value: ChartPeriod.Week, label: 'chartPeriodWeek' },
  { value: ChartPeriod.Month, label: 'chartPeriodMonth' },
  { value: ChartPeriod.ThreeMonths, label: 'chartPeriodThreeMonths' },
  { value: ChartPeriod.Year, label: 'chartPeriodYear' },
]

export const CHART_INTERVALS: Record<ChartPeriod, string> = {
  [ChartPeriod.Day]: '5m',
  [ChartPeriod.Week]: '1h',
  [ChartPeriod.Month]: '1d',
  [ChartPeriod.ThreeMonths]: '1d',
  [ChartPeriod.Year]: '1d',
}

export const MARKET_CURRENCIES: Record<Market, 'SAR' | 'USD'> = {
  [Market.Saudi]: 'SAR',
  [Market.US]: 'USD',
}

export const MARKET_TABS: ReadonlyArray<{ market: Market; label: TranslationKey }> = [
  { market: Market.Saudi, label: 'saudiMarket' },
  { market: Market.US, label: 'internationalMarket' },
]
export const UPCOMING_MARKET_TABS: readonly TranslationKey[] = ['mutualFunds', 'tradingBots']
