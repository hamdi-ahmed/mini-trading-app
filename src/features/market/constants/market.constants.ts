import type { TranslationKey } from '../../../locales/types'
import { ChartPeriod } from '../types/chart.types'
import { Market } from '../types/market.types'
import { MarketSection } from '../types/dashboard.types'
import type { AppIconName } from '../../../components/shared/AppIcon'

export const SAUDI_SYMBOLS = [
  '2222',
  '1180',
  '1120',
  '2010',
  '7010',
  '1211',
  '2082',
  '1150',
  '1010',
  '2020',
  '7203',
  '1060',
  '4013',
  '2280',
  '7020',
  '1050',
  '5110',
  '8210',
  '1080',
  '1140',
  '7202',
  '4030',
  '4004',
  '4164',
  '4002',
  '2290',
  '2310',
  '1111',
  '1020',
  '1030',
  '2050',
  '4190',
  '4001',
  '4003',
  '4005',
  '4007',
  '7030',
  '2380',
  '2350',
  '2250',
  '2060',
  '2030',
  '8010',
  '4200',
  '1830',
  '4261',
  '4262',
  '6004',
  '4300',
  '7200',
]
export const US_SYMBOLS = [
  'AAPL',
  'MSFT',
  'NVDA',
  'AMZN',
  'TSLA',
  'JPM',
  'META',
  'GOOGL',
  'AMD',
  'NFLX',
  'V',
  'MA',
  'WMT',
  'COST',
  'XOM',
  'UNH',
  'PG',
  'JNJ',
  'HD',
  'KO',
  'BAC',
  'ORCL',
  'CSCO',
  'ADBE',
  'CRM',
]
export const PRICE_STALE_MS = 60_000
export const SNAPSHOT_INTERVAL_MS = 30_000

export const CHART_PERIOD_OPTIONS: ReadonlyArray<{ value: ChartPeriod; label: TranslationKey }> = [
  { value: ChartPeriod.Day, label: 'stocks.chart.periodDay' },
  { value: ChartPeriod.Week, label: 'stocks.chart.periodWeek' },
  { value: ChartPeriod.Month, label: 'stocks.chart.periodMonth' },
  { value: ChartPeriod.ThreeMonths, label: 'stocks.chart.periodThreeMonths' },
  { value: ChartPeriod.SixMonths, label: 'stocks.chart.periodSixMonths' },
  { value: ChartPeriod.Year, label: 'stocks.chart.periodYear' },
  { value: ChartPeriod.ThreeYears, label: 'stocks.chart.periodThreeYears' },
  { value: ChartPeriod.YearToDate, label: 'stocks.chart.periodYearToDate' },
]

export const CHART_INTERVALS: Record<ChartPeriod, string> = {
  [ChartPeriod.Day]: '5m',
  [ChartPeriod.Week]: '1h',
  [ChartPeriod.Month]: '1d',
  [ChartPeriod.ThreeMonths]: '1d',
  [ChartPeriod.SixMonths]: '1d',
  [ChartPeriod.Year]: '1d',
  [ChartPeriod.ThreeYears]: '1d',
  [ChartPeriod.YearToDate]: '1d',
}

export const MARKET_CURRENCIES: Record<Market, 'SAR' | 'USD'> = {
  [Market.Saudi]: 'SAR',
  [Market.US]: 'USD',
}

export const MARKET_TABS: ReadonlyArray<{
  market: MarketSection
  label: TranslationKey
  icon: AppIconName
}> = [
  { market: MarketSection.Saudi, label: 'stocks.saudiMarket', icon: 'chart' },
  { market: MarketSection.US, label: 'stocks.internationalMarket', icon: 'company' },
  { market: MarketSection.Funds, label: 'stocks.mutualFunds', icon: 'fund' },
  { market: MarketSection.Bots, label: 'stocks.tradingBots', icon: 'bot' },
]
