export const Market = { Saudi: 'SA', US: 'US' } as const
export type Market = (typeof Market)[keyof typeof Market]
export type FeedConnection = 'connecting' | 'connected' | 'reconnecting' | 'unavailable'
export type FeedMode = 'streaming' | 'snapshot' | 'unsupported'
export type MarketSession = 'open' | 'closed' | 'extended' | 'unknown'

export interface Instrument {
  id: string
  symbol: string
  name: string
  market: typeof Market.US
  currency: 'USD'
  exchange: string
  tradable: boolean
}

export interface Observation {
  value: number
  asOf: string
  sequence: number
}

export interface LiveQuote {
  instrumentId: string
  session: MarketSession
  receivedAt: string
  price?: Observation
  priceSource: 'snapshot' | 'stream'
  previousClose?: Observation
  bid?: Observation
  ask?: Observation
  dayOpen?: Observation
  dayHigh?: Observation
  dayLow?: Observation
  volume?: Observation
  tradedValue?: Observation
}

export interface SaudiStock {
  symbol: string
  name: string
  nameAr: string
  price: number
  isMock: boolean
  changePercent?: number
  volume?: number
  value?: number
  sector?: string
  sectorAr?: string
}

export interface MarketListRow {
  symbol: string
  name: string
  price?: number
  status: string
  changePercent?: number
  volume?: number
  value?: number
  sector?: string
  sectorAr?: string
}

export type AuthenticatedRequest = (path: string, init?: RequestInit) => Promise<unknown>
