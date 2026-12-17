import { AppButton } from '@/components/shared/AppButton'
import { StockAvatar } from '@/components/shared/StockAvatar'
import { useLanguage } from '@/locales/LanguageContext'
import { statusLabels } from '@/features/market/constants/feed-status'
import { useMarketStocks } from '@/features/market/hooks/useMarketStocks'
import { Market } from '@/features/market/types/market.types'
import { getLocale, marketCurrencyFormatter } from '@/features/market/utils/format.utils'
import { iexDailyValue, quoteStatus } from '@/features/market/utils/market.utils'
import { QuoteMetrics } from '@/features/market/components/shared/QuoteMetrics'

export function InternationalStockPrice({ symbol }: { symbol: string }) {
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
  } = useMarketStocks(Market.US, symbol)
  const instrument = instruments[0]
  const quote = instrument && quotes[instrument.id]
  const status = quoteStatus(
    quote,
    instrument ? (modes[instrument.id] ?? 'snapshot') : 'snapshot',
    connection,
    now,
  )
  const formatter = marketCurrencyFormatter(language, Market.US)
  const percent = new Intl.NumberFormat(getLocale(language), {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
  const previous = quote?.previousClose?.value
  const price = quote?.price?.value
  const change =
    price !== undefined && previous !== undefined
      ? ((price - previous) / previous) * 100
      : undefined
  return (
    <section className="detail-card detail-hero">
      <p className="overview-kicker">
        {instrument?.exchange ?? t('internationalMarket')} · Alpaca IEX
      </p>
      <div className="stock-identity">
        <StockAvatar market={Market.US} symbol={symbol} name={instrument?.name ?? symbol} />
        <h1>{instrument?.name ?? symbol}</h1>
      </div>
      <p className="detail-subtitle">
        <bdi>{symbol}</bdi>
      </p>
      {loading && <p role="status">{t('marketLoading')}</p>}
      {error && (
        <div role="alert">
          <p>{t(error === 'entitlement' ? 'liveRequirements' : 'marketUnavailable')}</p>
          <AppButton className="text-link" onClick={retry} type="button">
            {t('retry')}
          </AppButton>
        </div>
      )}
      {!loading && !error && (
        <>
          <div className="detail-quote">
            <strong>
              <bdi>{price === undefined ? '—' : formatter.format(price)}</bdi>
            </strong>
            {change !== undefined && (
              <span className={change >= 0 ? 'mover-positive' : 'mover-negative'}>
                <bdi>
                  {change > 0 ? '+' : ''}
                  {percent.format(change)}%
                </bdi>
              </span>
            )}
            <span className="stock-status">{t(statusLabels[status])}</span>
          </div>
          <p className="overview-source">{t('iexSource')}</p>
          {quote?.price && (
            <p className="overview-source">
              {t('priceAsOf')}:{' '}
              <time dateTime={quote.price.asOf}>
                {new Date(quote.price.asOf).toLocaleString(getLocale(language))}
              </time>
            </p>
          )}
          {snapshotError && (
            <p className="market-warning" role="status">
              {t('snapshotError')}{' '}
              <AppButton className="text-link" onClick={retry} type="button">
                {t('retry')}
              </AppButton>
            </p>
          )}
          {refreshError && (
            <p className="market-warning" role="alert">
              {t('marketRefreshError')}{' '}
              <AppButton className="text-link" onClick={retry} type="button">
                {t('retry')}
              </AppButton>
            </p>
          )}
          {connection === 'unavailable' && (
            <p className="market-warning" role="alert">
              {t('streamUnavailable')}{' '}
              <AppButton className="text-link" onClick={retry} type="button">
                {t('retry')}
              </AppButton>
            </p>
          )}
          <QuoteMetrics
            currency="USD"
            values={{
              open: iexDailyValue(quote, quote?.dayOpen),
              low: iexDailyValue(quote, quote?.dayLow),
              high: iexDailyValue(quote, quote?.dayHigh),
              volume: iexDailyValue(quote, quote?.volume),
              bid: quote?.bid?.value,
              ask: quote?.ask?.value,
            }}
          />
        </>
      )}
    </section>
  )
}
