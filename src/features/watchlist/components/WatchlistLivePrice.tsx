import { AppButton } from '@/components/shared/AppButton'
import { useLanguage } from '@/locales/LanguageContext'
import { useMarketStocks } from '@/features/market/hooks/useMarketStocks'
import { Market } from '@/features/market/types/market.types'
import { statusLabels } from '@/features/market/constants/feed-status'
import { marketCurrencyFormatter } from '@/features/market/utils/format.utils'
import { quoteStatus } from '@/features/market/utils/market.utils'
import type { WatchlistItem } from '../types/watchlist.types'

export function WatchlistLivePrice({ item }: { item: WatchlistItem }) {
  const { t, language } = useLanguage()
  const {
    instruments,
    quotes,
    modes,
    connection,
    now,
    loading,
    error,
    snapshotError,
    refreshError,
    retry,
  } = useMarketStocks(Market.US, item.symbol)
  const instrument = instruments.find(({ id }) => id === item.instrument?.id)
  const quote = instrument && quotes[instrument.id]
  const price = quote?.price?.value
  const previous = quote?.previousClose?.value
  const change =
    price !== undefined && previous !== undefined && previous > 0
      ? ((price - previous) / previous) * 100
      : undefined
  const status = quoteStatus(
    quote,
    instrument ? (modes[instrument.id] ?? 'snapshot') : 'snapshot',
    connection,
    now,
  )
  const failed = Boolean(error) || snapshotError || refreshError || connection === 'unavailable'
  return (
    <span className="watchlist-price">
      <strong>
        <bdi>
          {price === undefined
            ? t('shared.noData')
            : marketCurrencyFormatter(language, Market.US).format(price)}
        </bdi>
      </strong>
      {change !== undefined && (
        <small className={change >= 0 ? 'mover-positive' : 'mover-negative'}>
          <bdi>{change.toFixed(2)}%</bdi>
        </small>
      )}
      <small>
        {loading
          ? t('watchlist.loading')
          : !instrument
            ? t('watchlist.identityUnavailable')
            : t(statusLabels[status])}
      </small>
      {failed && (
        <span role="alert">
          {t('watchlist.quotesError')}{' '}
          <AppButton type="button" className="text-link" onClick={retry}>
            {t('shared.retry')}
          </AppButton>
        </span>
      )}
    </span>
  )
}
