import type { TranslationKey } from '@/locales/types'
import type { WatchlistErrorCode } from '../types/watchlist.types'

export const MAX_WATCHLIST_ITEMS = 30
export const WATCHLIST_STALE_MS = 30_000
export const WATCHLIST_ERROR_KEYS: Record<WatchlistErrorCode, TranslationKey> = {
  duplicate: 'watchlist.duplicate',
  limit: 'watchlist.limit',
  identityUnavailable: 'watchlist.identityUnavailable',
  reselectStock: 'watchlist.reselectStock',
  changed: 'watchlist.changed',
}
