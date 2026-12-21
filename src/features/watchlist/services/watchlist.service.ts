import { ENDPOINTS } from '@/constants/endpoints'
import { isRecord, isTimestamp } from '@/lib/validation'
import { Market, type AuthenticatedRequest } from '@/features/market/types/market.types'
import type { WatchlistErrorCode, WatchlistSelection } from '../types/watchlist.types'
import { parseWatchlist, parseWatchlistItem, parseWatchlistQuotes } from '../utils/watchlist.utils'

export class WatchlistError extends Error {
  readonly code: WatchlistErrorCode
  constructor(code: WatchlistErrorCode) {
    super(code)
    this.name = 'WatchlistError'
    this.code = code
  }
}

export async function loadWatchlist(request: AuthenticatedRequest, signal?: AbortSignal) {
  return parseWatchlist(await request(ENDPOINTS.watchlist.list, { signal }))
}

export async function loadWatchlistQuotes(request: AuthenticatedRequest, signal?: AbortSignal) {
  return parseWatchlistQuotes(await request(ENDPOINTS.watchlist.quotes, { signal }))
}

export async function loadWatchlistIdentitySupport(
  request: AuthenticatedRequest,
  signal?: AbortSignal,
) {
  const data = await request(ENDPOINTS.feed.capabilities(), { signal })
  if (!isRecord(data) || typeof data.savedItemIdentity !== 'boolean')
    throw new Error('Invalid gateway capabilities')
  if ('watchlistIdentity' in data) {
    if (typeof data.watchlistIdentity !== 'boolean')
      throw new Error('Invalid watchlist capabilities')
    return data.watchlistIdentity
  }
  return data.savedItemIdentity
}

export async function addWatchlistItem(
  request: AuthenticatedRequest,
  selection: WatchlistSelection,
) {
  const { symbol, market, instrument } = selection
  const item = parseWatchlistItem(
    await request(ENDPOINTS.watchlist.symbols, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        symbol,
        market,
        ...(instrument ? { instrumentId: instrument.id } : {}),
      }),
    }),
  )
  if (
    item.symbol !== symbol ||
    item.market !== market ||
    (market === Market.US && (!item.instrument || item.instrument.id !== instrument?.id))
  ) {
    throw new WatchlistError('reselectStock')
  }
  return item
}

export async function removeWatchlistItem(request: AuthenticatedRequest, symbol: string) {
  const result = await request(ENDPOINTS.watchlist.symbol(symbol), { method: 'DELETE' })
  if (!isRecord(result) || result.symbol !== symbol || !isTimestamp(result.removedAt)) {
    throw new Error('Invalid watchlist removal response')
  }
  return symbol
}

export async function reorderWatchlist(request: AuthenticatedRequest, symbols: string[]) {
  const result = await request(ENDPOINTS.watchlist.reorder, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ symbols }),
  })
  if (
    !isRecord(result) ||
    !isTimestamp(result.updatedAt) ||
    !Array.isArray(result.symbols) ||
    result.symbols.length !== symbols.length ||
    result.symbols.some((symbol, index) => symbol !== symbols[index])
  ) {
    throw new Error('Invalid watchlist order response')
  }
  return symbols
}
