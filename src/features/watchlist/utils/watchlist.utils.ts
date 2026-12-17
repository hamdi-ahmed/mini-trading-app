import { isRecord, isTimestamp } from '@/lib/validation'
import { Market } from '@/features/market/types/market.types'
import { parseInstruments } from '@/features/market/utils/market.utils'
import type { Watchlist, WatchlistItem, WatchlistQuote } from '../types/watchlist.types'

export const normalizeWatchlistSymbol = (symbol: string) => symbol.trim().toUpperCase()

export function parseWatchlistItem(value: unknown): WatchlistItem {
  if (
    !isRecord(value) ||
    typeof value.symbol !== 'string' ||
    !/^(\d{4}|[A-Z][A-Z0-9.-]{0,14})$/.test(value.symbol) ||
    !isTimestamp(value.addedAt) ||
    typeof value.order !== 'number' ||
    !Number.isSafeInteger(value.order) ||
    value.order < 0 ||
    (value.market !== undefined && value.market !== Market.Saudi && value.market !== Market.US)
  )
    throw new Error('Invalid watchlist item')

  const market = value.market ?? (/^\d{4}$/.test(value.symbol) ? Market.Saudi : undefined)
  const instrument =
    value.instrument === undefined ? undefined : parseInstruments([value.instrument])[0]
  if (
    (market === Market.Saudi && !/^\d{4}$/.test(value.symbol)) ||
    (market === Market.US && !/^[A-Z][A-Z0-9.-]{0,14}$/.test(value.symbol)) ||
    (instrument && (market !== Market.US || instrument.symbol !== value.symbol))
  )
    throw new Error('Invalid watchlist identity')
  return { symbol: value.symbol, market, instrument, addedAt: value.addedAt, order: value.order }
}

export function parseWatchlist(value: unknown): Watchlist {
  if (
    !isRecord(value) ||
    typeof value.watchlistId !== 'string' ||
    !value.watchlistId ||
    !Array.isArray(value.items)
  ) {
    throw new Error('Invalid watchlist response')
  }
  const items = value.items.map(parseWatchlistItem).sort((a, b) => a.order - b.order)
  if (new Set(items.map(({ symbol }) => symbol)).size !== items.length) {
    throw new Error('Duplicate watchlist identity')
  }
  return { watchlistId: value.watchlistId, items }
}

export function parseWatchlistQuotes(value: unknown): WatchlistQuote[] {
  if (!Array.isArray(value)) throw new Error('Invalid watchlist quotes')
  return value.map((quote: unknown) => {
    if (
      !isRecord(quote) ||
      typeof quote.symbol !== 'string' ||
      typeof quote.name !== 'string' ||
      typeof quote.nameAr !== 'string'
    ) {
      throw new Error('Invalid watchlist quote')
    }
    for (const key of ['lastPrice', 'changePercent', 'volume'] as const) {
      const number = quote[key]
      if (
        number != null &&
        (typeof number !== 'number' ||
          !Number.isFinite(number) ||
          (key !== 'changePercent' && number < 0))
      ) {
        throw new Error('Invalid watchlist quote value')
      }
    }
    if (quote.isMock !== undefined && typeof quote.isMock !== 'boolean')
      throw new Error('Invalid watchlist source')
    return {
      symbol: quote.symbol,
      name: quote.name,
      nameAr: quote.nameAr,
      price:
        typeof quote.lastPrice === 'number' && quote.lastPrice > 0 ? quote.lastPrice : undefined,
      changePercent: typeof quote.changePercent === 'number' ? quote.changePercent : undefined,
      volume: typeof quote.volume === 'number' ? quote.volume : undefined,
      isMock: quote.isMock,
    }
  })
}

export function moveWatchlistItem(items: WatchlistItem[], symbol: string, target: number) {
  const source = items.findIndex((item) => item.symbol === symbol)
  if (source < 0 || target < 0 || target >= items.length || source === target) return items
  const next = [...items]
  const [moved] = next.splice(source, 1)
  next.splice(target, 0, moved)
  return next
}
