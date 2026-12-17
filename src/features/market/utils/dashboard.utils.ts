import type { MarketListRow } from '../types/market.types'
import type { SectorObservation, SectorPerformance } from '../types/dashboard.types'

export function marketBreadth(rows: MarketListRow[]) {
  const known = rows.filter(({ changePercent }) => changePercent !== undefined)
  return {
    advancing: known.filter(({ changePercent = 0 }) => changePercent > 0).length,
    declining: known.filter(({ changePercent = 0 }) => changePercent < 0).length,
    unchanged: known.filter(({ changePercent }) => changePercent === 0).length,
    unavailable: rows.length - known.length,
  }
}

export function rankMarketRows(rows: MarketListRow[], metric: 'volume' | 'value', limit = 5) {
  return rows
    .filter((row) => row[metric] !== undefined && Number.isFinite(row[metric]) && row[metric]! > 0)
    .sort((a, b) => b[metric]! - a[metric]!)
    .slice(0, limit)
}

export function sectorPerformance(rows: SectorObservation[]): SectorPerformance[] {
  const groups = new Map<string, { nameAr?: string; sum: number; count: number }>()
  for (const { sector, sectorAr, changePercent } of rows) {
    if (!sector || changePercent === undefined) continue
    const group = groups.get(sector) ?? { nameAr: sectorAr, sum: 0, count: 0 }
    group.sum += changePercent
    group.count += 1
    groups.set(sector, group)
  }
  return [...groups]
    .map(([name, { nameAr, sum, count }]) => ({
      name,
      nameAr,
      changePercent: sum / count,
      stockCount: count,
    }))
    .sort((a, b) => b.changePercent - a.changePercent)
}
