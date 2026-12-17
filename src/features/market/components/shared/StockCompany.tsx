import { ResourceState } from '@/components/shared/ResourceState'
import { useLanguage } from '@/locales/LanguageContext'
import { Market } from '@/features/market/types/market.types'
import type { QueryResource } from '@/features/market/types/resource.types'
import type { CompanyDetails } from '@/features/market/types/stock-details.types'
import { getLocale } from '@/features/market/utils/format.utils'
import { companyMetrics } from '@/features/market/utils/stockDetails.utils'

export function StockCompany({
  market,
  query,
}: {
  market: Market
  query: QueryResource<CompanyDetails>
}) {
  const { t, language } = useLanguage()
  const { data: details, isPending, isError, refetch } = query
  const number = new Intl.NumberFormat(getLocale(language), { maximumFractionDigits: 2 })
  const description =
    language === 'ar' ? (details?.descriptionAr ?? details?.description) : details?.description
  const source =
    market === Market.US ? 'detailFmp' : details?.isMock === false ? 'feedSnapshot' : 'saudiSource'

  return (
    <section className="detail-card">
      <h2>{t('detailCompany')}</h2>
      <p className="overview-source">{t(source)}</p>
      <ResourceState
        className="detail-text"
        loading={isPending}
        error={isError}
        hasData={Boolean(details)}
        loadingMessage={t('marketLoading')}
        errorMessage={t('detailCompanyUnavailable')}
        onRetry={() => void refetch()}
      />
      {details && (
        <>
          <p className="detail-text">{description ?? t('detailNoDescription')}</p>
          {details.partial && (
            <p className="market-warning" role="status">
              {t('detailPartialFundamentals')}
            </p>
          )}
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
        </>
      )}
    </section>
  )
}
