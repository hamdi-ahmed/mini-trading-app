import { ResourceState } from '@/components/shared/ResourceState'
import { useLanguage } from '@/locales/LanguageContext'
import { Market } from '@/features/market/types/market.types'
import type { QueryResource } from '@/features/market/types/resource.types'
import type { CompanyDetails } from '@/features/market/types/stock-details.types'
import { getLocale } from '@/features/market/utils/format.utils'
import { companyMetrics, saudiSourceKey } from '@/features/market/utils/stockDetails.utils'
import { ApiError } from '@/lib/api'

export function StockCompany({
  market,
  query,
}: {
  market: Market
  query: QueryResource<CompanyDetails>
}) {
  const { t, language } = useLanguage()
  const { data: details, isPending, isError, refetch, error } = query
  const rateLimited = market === Market.US && error instanceof ApiError && error.status === 429
  const number = new Intl.NumberFormat(getLocale(language), { maximumFractionDigits: 2 })
  const description =
    language === 'ar' ? (details?.descriptionAr ?? details?.description) : details?.description
  const source = market === Market.US ? 'stocks.details.fmp' : saudiSourceKey(details)

  return (
    <>
      <section className="detail-card stock-details-company">
        <h2>{t('stocks.details.company')}</h2>
        <p className="overview-source">{t(source)}</p>
        <ResourceState
          className="detail-text"
          loading={isPending}
          error={isError}
          hasData={Boolean(details)}
          loadingMessage={t('stocks.marketLoading')}
          errorMessage={t(
            rateLimited
              ? 'stocks.details.fundamentalsLimited'
              : 'stocks.details.companyUnavailable',
          )}
          retryAt={rateLimited ? error.retryAt : undefined}
          onRetry={() => void refetch()}
        />
        {details && (
          <>
            <p className="detail-text">{description ?? t('stocks.details.noDescription')}</p>
            {details.partial && (
              <p className="market-warning" role="status">
                {t('stocks.details.partialFundamentals')}
              </p>
            )}
          </>
        )}
      </section>
      <section className="detail-card stock-details-fundamentals">
        <h2>{t('stocks.details.keyMetrics')}</h2>
        <p className="overview-source">{t(source)}</p>
        {details && (
          <dl className="detail-metrics">
            {companyMetrics(details, language, number).map(({ label, value }) => (
              <div key={label}>
                <dt>{t(label)}</dt>
                <dd>
                  <bdi>{value ?? '—'}</bdi>
                </dd>
              </div>
            ))}
          </dl>
        )}
      </section>
    </>
  )
}
