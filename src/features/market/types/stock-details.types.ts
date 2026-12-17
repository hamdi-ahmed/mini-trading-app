export interface CompanyDetails {
  name?: string
  nameAr?: string
  sector?: string
  sectorAr?: string
  industry?: string
  industryAr?: string
  description?: string
  descriptionAr?: string
  exchange?: string
  price?: number
  previousClose?: number
  changePercent?: number
  dayOpen?: number
  dayHigh?: number
  dayLow?: number
  volume?: number
  bid?: number
  ask?: number
  marketCap?: number
  marketCapCurrency?: string
  peRatio?: number
  eps?: number
  epsCurrency?: string
  averageVolume?: number
  isMock?: boolean
  isDelayed?: boolean
  priceAsOf?: string
  partial?: boolean
}

export interface StockTrade {
  id: string
  executedAt: string
  price: number
  quantity: number
}

export type QuoteMetric = 'open' | 'low' | 'high' | 'volume' | 'bid' | 'ask'
export type QuoteMetrics = Record<QuoteMetric, number | undefined>
