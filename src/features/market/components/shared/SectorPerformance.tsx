import { AppIcon } from '@/components/shared/AppIcon'
import { EmptyState } from '@/components/shared/EmptyState'
import { ResourceState } from '@/components/shared/ResourceState'
import { useLanguage } from '@/locales/LanguageContext'
import type { MarketListRow } from '@/features/market/types/market.types'
import { sectorPerformance } from '@/features/market/utils/dashboard.utils'
import { getLocale } from '@/features/market/utils/format.utils'

export function SectorPerformance({
  rows,
  loading = false,
  error = false,
  onRetry,
}: {
  rows: MarketListRow[]
  loading?: boolean
  error?: boolean
  onRetry: () => void
}) {
  const { t, language } = useLanguage()
  const sectors = sectorPerformance(rows)
  const max = Math.max(...sectors.map(({ changePercent }) => Math.abs(changePercent)), 1)
  const percent = new Intl.NumberFormat(getLocale(language), {
    maximumFractionDigits: 2,
    signDisplay: 'exceptZero',
  })
  return (
    <section className="dashboard-panel" aria-labelledby="sector-title">
      <h2 className="panel-title" id="sector-title">
        <AppIcon name="chart" />
        {t('stocks.sectorPerformance')}
      </h2>
      <p className="overview-source">{t('stocks.sectorDescription')}</p>
      <ResourceState
        loading={loading}
        error={error}
        hasData={sectors.length > 0}
        loadingMessage={t('stocks.marketLoading')}
        errorMessage={t('stocks.sectorDataError')}
        onRetry={onRetry}
        className="news-message"
      />
      {!sectors.length && !loading && !error ? (
        <EmptyState className="news-message" title={t('stocks.metricUnavailable')} />
      ) : (
        <ul className="sector-list">
          {sectors.map(({ name, nameAr, changePercent, stockCount }) => (
            <li key={name}>
              <div>
                <span>
                  {language === 'ar' ? (nameAr ?? name) : name}
                  <small>
                    {stockCount} {t('stocks.stocksCount')}
                  </small>
                </span>
                <bdi className={changePercent >= 0 ? 'mover-positive' : 'mover-negative'}>
                  {percent.format(changePercent)}%
                </bdi>
              </div>
              <div className="sector-track">
                <span
                  className={changePercent >= 0 ? 'breadth-positive' : 'breadth-negative'}
                  style={{ width: `${(Math.abs(changePercent) / max) * 100}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
