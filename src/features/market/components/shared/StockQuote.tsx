import type { ReactNode } from 'react'
import { AppButton } from '@/components/shared/AppButton'
import { AppIcon } from '@/components/shared/AppIcon'
import { StockAvatar } from '@/components/shared/StockAvatar'
import { useLanguage } from '@/locales/LanguageContext'
import type { Market } from '../../types/market.types'
import type { QuoteMetrics as QuoteMetricsValues } from '../../types/stock-details.types'
import { getLocale } from '../../utils/format.utils'
import { QuoteMetrics } from './QuoteMetrics'
import { WatchlistButton } from '@/features/watchlist/components/WatchlistButton'

export function StockQuote({
  market,
  symbol,
  name,
  exchange,
  sector,
  price,
  change,
  currency,
  source,
  status,
  values,
  children,
}: {
  market: Market
  symbol: string
  name: string
  exchange: string
  sector?: string
  price?: string
  change?: number
  currency: 'SAR' | 'USD'
  source: string
  status?: ReactNode
  values: QuoteMetricsValues
  children?: ReactNode
}) {
  const { t, language } = useLanguage()
  const percent = new Intl.NumberFormat(getLocale(language), {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })

  return (
    <>
      <section className="detail-card stock-details-hero">
        <div className="stock-details-hero__identity">
          <div className="stock-identity">
            <StockAvatar market={market} symbol={symbol} name={name} />
            <div>
              <p className="stock-details-hero__breadcrumb">
                {exchange}
                {sector ? ` / ${sector}` : ''}
              </p>
              <h1>{name}</h1>
              <p className="detail-subtitle">
                <bdi>{symbol}</bdi>
              </p>
              {status}
            </div>
          </div>
          <div className="stock-details-hero__actions">
            <WatchlistButton market={market} symbol={symbol} />
            <AppButton
              disabled
              title={t('stocks.details.browseOnly')}
              type="button"
              className="stock-details-action stock-details-action--buy"
            >
              <AppIcon name="trade" size={16} /> {t('stocks.details.buy')}
            </AppButton>
            <AppButton
              disabled
              title={t('stocks.details.browseOnly')}
              type="button"
              className="stock-details-action stock-details-action--sell"
            >
              <AppIcon name="trend" size={16} /> {t('stocks.details.sell')}
            </AppButton>
          </div>
        </div>
        <div className="stock-details-hero__quote">
          <div>
            <span className="stock-details-label">{t('stocks.details.lastPrice')}</span>
            <div className="detail-quote">
              <strong>
                <bdi>{price ?? '—'}</bdi>
              </strong>
              {change !== undefined && (
                <span className={change >= 0 ? 'mover-positive' : 'mover-negative'}>
                  <bdi>
                    {change > 0 ? '+' : ''}
                    {percent.format(change)}%
                  </bdi>
                </span>
              )}
            </div>
          </div>
          <QuoteMetrics currency={currency} values={values} variant="summary" />
        </div>
        <div className="stock-details-hero__source">
          <p className="overview-source">{source}</p>
          {children}
        </div>
      </section>
      <aside className="detail-card stock-details-snapshot" aria-labelledby="stock-snapshot-title">
        <h2 id="stock-snapshot-title">{t('stocks.details.marketSnapshot')}</h2>
        <p className="overview-source">{source}</p>
        <QuoteMetrics currency={currency} values={values} variant="snapshot" />
      </aside>
    </>
  )
}
