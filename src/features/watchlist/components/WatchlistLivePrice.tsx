import { AppButton } from '@/components/shared/AppButton'
import { useLanguage } from '@/locales/LanguageContext'
import { useMarketStocks } from '@/features/market/hooks/useMarketStocks'
import { Market } from '@/features/market/types/market.types'
import { statusLabels } from '@/features/market/constants/feed-status'
import { getLocale, marketCurrencyFormatter } from '@/features/market/utils/format.utils'
import { iexDailyValue, quoteStatus } from '@/features/market/utils/market.utils'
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
  const volume = iexDailyValue(quote, quote?.volume)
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
            ? t('watchlist.reAddStock')
            : t(statusLabels[status])}
        {quote?.price && (
          <time dateTime={quote.price.asOf}>
            {t('marketFeed.priceAsOf')}{' '}
            {new Intl.DateTimeFormat(getLocale(language), {
              dateStyle: 'short',
              timeStyle: 'short',
            }).format(new Date(quote.price.asOf))}
          </time>
        )}
      </small>
      {volume !== undefined && (
        <small>
          {t('watchlist.volume')}{' '}
          <bdi>
            {new Intl.NumberFormat(getLocale(language), { notation: 'compact' }).format(volume)}
          </bdi>
        </small>
      )}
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
