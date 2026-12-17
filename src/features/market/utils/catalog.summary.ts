import type { TradingBot } from '../types/catalog.types'

export interface CatalogBotMarketTotals {
  capital: number
  pnl: number
}

export interface CatalogBotTotals {
  byMarket: Record<'SA' | 'US', CatalogBotMarketTotals>
  activeBots: number
  totalBots: number
  trades: number
}

export function summarizeCatalogBots(bots: TradingBot[]): CatalogBotTotals {
  const totals: CatalogBotTotals = {
    byMarket: {
      SA: { capital: 0, pnl: 0 },
      US: { capital: 0, pnl: 0 },
    },
    activeBots: 0,
    totalBots: bots.length,
    trades: 0,
  }

  for (const bot of bots) {
    totals.byMarket[bot.market].capital += bot.capital
    totals.byMarket[bot.market].pnl += bot.pnl
    totals.trades += bot.trades
    if (bot.status === 'running') totals.activeBots += 1
  }

  return totals
}
