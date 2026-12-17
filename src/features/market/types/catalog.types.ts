import type { ChartPeriod, ChartPoint } from './chart.types'
import type { Market } from './market.types'

export type MarketCatalogKind = 'funds' | 'bots'
export type CatalogMarket = Market
export type FundRange = '1W' | '1M' | '3M' | '6M' | '1Y' | 'YTD' | 'Max'
export type BotChartPeriod = ChartPeriod

export interface FundAssetAllocation {
  key: string
  min: number
  max: number
}

export interface FundDocument {
  key: string
  href: string
}

export interface FundZakatEntry {
  year: number
  amountPerYear: number
}

export interface MutualFund {
  symbol: string
  name: string
  provider?: string
  market: 'MF'
  currency: 'SAR'
  sector?: string
  industry?: string
  nav: number
  previousNav: number
  change: number
  changePercent: number
  navAsOf: string
  isMock: boolean
}

export interface MutualFundProfile {
  category?: string
  riskLevel?: string
  dividendFrequency?: string
  evaluationFrequency?: string
  minimumSubscription?: number
  minimumAdditionalSubscription?: number
  minimumRedemption?: number
  minimumLevelFundAmount?: number
  subscriptionFeePercent?: number
  redemptionFeePercent?: number
  inceptionDate?: string
  inceptionPrice?: number
  lastPricingDate?: string
  changeSinceInceptionPercent?: number
  assetAllocation?: FundAssetAllocation[]
  documents?: FundDocument[]
  zakatNote?: string
  zakatHistory?: FundZakatEntry[]
}

export interface MutualFundDetails extends MutualFund {
  profile?: MutualFundProfile
}

export interface FundHistory {
  symbol: string
  currency: 'SAR'
  isMock: boolean
  points: ChartPoint[]
}

export interface TradingBot {
  id: string
  name: string
  strategy: string
  market: CatalogMarket
  status: string
  capital: number
  pnl: number
  winRate: number
  trades: number
  symbols: string[]
  isMock: boolean
}

export interface TradingBotDetails extends TradingBot {
  runtimeHours: number
  last24hTrades: number
  priceRange: { min: number; max: number }
  networks: number
  gridProfit: number
  fees: number
  chartPoints: Partial<Record<BotChartPeriod, ChartPoint[]>>
  activity?: BotActivity[]
}

export interface BotActivity {
  id: string
  botId: string
  type: string
  symbol: string
  price?: number
  minutesAgo: number
}

export interface CatalogHistoryPoint {
  date: string
  nav: number
}
