import { EmptyState } from '@/components/shared/EmptyState'
import { ResourceState } from '@/components/shared/ResourceState'
import { useLanguage } from '@/locales/LanguageContext'
import type { ChartPeriod, ChartPoint } from '@/features/market/types/chart.types'
import { Market } from '@/features/market/types/market.types'
import type { QueryResource } from '@/features/market/types/resource.types'
import { getLocale } from '@/features/market/utils/format.utils'
import { ChartPeriodSelector } from '@/features/market/components/shared/ChartPeriodSelector'
import { PriceChart } from '@/features/market/components/shared/PriceChart'

export function StockHistory({
  market,
  symbol,
  period,
  onPeriodChange,
  query,
}: {
  market: Market
  symbol: string
  period: ChartPeriod
  onPeriodChange: (period: ChartPeriod) => void
  query: QueryResource<ChartPoint[]>
}) {
  const { t, language } = useLanguage()
  const { data: points, isPending, isError, refetch } = query
  const number = new Intl.NumberFormat(getLocale(language), { maximumFractionDigits: 2 })
  const date = new Intl.DateTimeFormat(getLocale(language), { dateStyle: 'medium' })
  const first = points?.[0]
  const last = points?.at(-1)
  return (
    <section className="detail-card" aria-labelledby="stock-chart-title">
      <header className="overview-chart-header">
        <div>
          <p className="overview-kicker">{t('marketChart')}</p>
          <h2 id="stock-chart-title">{t('detailPriceHistory')}</h2>
        </div>
        <ChartPeriodSelector period={period} onChange={onPeriodChange} />
      </header>
      <p className="overview-source">
        {t(market === Market.Saudi ? 'detailChartIllustrative' : 'detailChartIex')}
      </p>
      <ResourceState
        className="overview-placeholder"
        loading={isPending}
        error={isError}
        hasData={points !== undefined}
        loadingMessage={t('detailHistoryLoading')}
        errorMessage={t('detailHistoryUnavailable')}
        onRetry={() => void refetch()}
      />
      {points && !last && <EmptyState className="overview-placeholder" title={t('chartEmpty')} />}
      {points && first && last && (
        <>
          <PriceChart
            label={`${symbol}: ${t('chartFirst')} ${number.format(first.close)}, ${t('chartLast')} ${number.format(last.close)}`}
            points={points}
          />
          <div className="chart-dates">
            <time dateTime={first.timestamp}>{date.format(new Date(first.timestamp))}</time>
            <time dateTime={last.timestamp}>{date.format(new Date(last.timestamp))}</time>
          </div>
        </>
      )}
    </section>
  )
}
