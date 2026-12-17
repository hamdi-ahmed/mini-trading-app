import type { TranslationKey } from '../../../locales/translations'
import type { quoteStatus } from '../utils/market.utils'

export const statusLabels: Record<ReturnType<typeof quoteStatus>, TranslationKey> = {
  live: 'feedLive',
  snapshot: 'feedSnapshot',
  stale: 'feedStale',
  closed: 'feedClosed',
  extended: 'feedExtended',
  reconnecting: 'feedReconnecting',
  unavailable: 'feedUnavailable',
  unsupported: 'feedUnsupported',
  loading: 'feedWaiting',
}
