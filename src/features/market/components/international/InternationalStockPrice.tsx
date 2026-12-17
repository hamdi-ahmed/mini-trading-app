import { AppButton } from '@/components/shared/AppButton'
import { useLanguage } from '@/locales/LanguageContext'
import { statusLabels } from '@/features/market/constants/feed-status'
import { useMarketStocks } from '@/features/market/hooks/useMarketStocks'
import { Market } from '@/features/market/types/market.types'
import { getLocale, marketCurrencyFormatter } from '@/features/market/utils/format.utils'
import { iexDailyValue, quoteStatus } from '@/features/market/utils/market.utils'
import { StockQuote } from '@/features/market/components/shared/StockQuote'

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
  const previous = quote?.previousClose?.value
  const price = quote?.price?.value
  const change =
    price !== undefined && previous !== undefined && previous !== 0
      ? ((price - previous) / previous) * 100
      : undefined
  return (
    <StockQuote
      market={Market.US}
      symbol={symbol}
      name={instrument?.name ?? symbol}
      exchange={`${instrument?.exchange ?? t('stocks.internationalMarket')} · Alpaca IEX`}
      price={price === undefined ? undefined : formatter.format(price)}
      change={change}
      currency="USD"
      source={t('marketFeed.iexSource')}
      status={
        !loading && !error ? (
          <span className="stock-status">{t(statusLabels[status])}</span>
        ) : undefined
      }
      values={{
        open: iexDailyValue(quote, quote?.dayOpen),
        low: iexDailyValue(quote, quote?.dayLow),
        high: iexDailyValue(quote, quote?.dayHigh),
        volume: iexDailyValue(quote, quote?.volume),
        bid: quote?.bid?.value,
        ask: quote?.ask?.value,
      }}
    >
      {loading && <p role="status">{t('stocks.marketLoading')}</p>}
      {error && (
        <div role="alert">
          <p>
            {t(
              error === 'entitlement' ? 'marketFeed.liveRequirements' : 'stocks.marketUnavailable',
            )}
          </p>
          <AppButton className="text-link" onClick={retry} type="button">
            {t('shared.retry')}
          </AppButton>
        </div>
      )}
      {!loading && !error && (
        <>
          {quote?.price && (
            <p className="overview-source">
              {t('marketFeed.priceAsOf')}:{' '}
              <time dateTime={quote.price.asOf}>
                {new Date(quote.price.asOf).toLocaleString(getLocale(language))}
              </time>
            </p>
          )}
          {snapshotError && (
            <p className="market-warning" role="status">
              {t('marketFeed.snapshotError')}{' '}
              <AppButton className="text-link" onClick={retry} type="button">
                {t('shared.retry')}
              </AppButton>
            </p>
          )}
          {refreshError && (
            <p className="market-warning" role="alert">
              {t('stocks.marketRefreshError')}{' '}
              <AppButton className="text-link" onClick={retry} type="button">
                {t('shared.retry')}
              </AppButton>
            </p>
          )}
          {connection === 'unavailable' && (
            <p className="market-warning" role="alert">
              {t('marketFeed.streamUnavailable')}{' '}
              <AppButton className="text-link" onClick={retry} type="button">
                {t('shared.retry')}
              </AppButton>
            </p>
          )}
        </>
      )}
    </StockQuote>
  )
}
