export const MarketSection = { Saudi: 'SA', US: 'US', Funds: 'funds', Bots: 'bots' } as const
export type MarketSection = (typeof MarketSection)[keyof typeof MarketSection]

export interface SectorPerformance {
  name: string
  nameAr?: string
  changePercent: number
  stockCount: number
}
import type { MarketListRow } from './market.types'

export type SectorObservation = Pick<MarketListRow, 'sector' | 'sectorAr' | 'changePercent'>
