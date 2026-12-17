import type { TranslationKey } from '../../../locales/types'
import type { quoteStatus } from '../utils/market.utils'

export const statusLabels: Record<ReturnType<typeof quoteStatus>, TranslationKey> = {
  live: 'marketFeed.live',
  snapshot: 'marketFeed.snapshot',
  stale: 'marketFeed.stale',
  closed: 'marketFeed.closed',
  extended: 'marketFeed.extended',
  reconnecting: 'marketFeed.reconnecting',
  unavailable: 'marketFeed.unavailable',
  unsupported: 'marketFeed.unsupported',
  loading: 'marketFeed.waiting',
}
