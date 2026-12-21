import type { Instrument, Market } from '@/features/market/types/market.types'

export interface WatchlistItem {
  symbol: string
  market?: Market
  instrument?: Instrument
  addedAt: string
  order: number
}

export interface Watchlist {
  watchlistId: string
  items: WatchlistItem[]
}

export interface WatchlistSelection {
  symbol: string
  market: Market
  instrument?: Instrument
}

export interface WatchlistQuote {
  symbol: string
  name: string
  nameAr: string
  price?: number
  changePercent?: number
  volume?: number
  isMock?: boolean
}

export type WatchlistErrorCode =
  'duplicate' | 'limit' | 'identityUnavailable' | 'reselectStock' | 'changed'
