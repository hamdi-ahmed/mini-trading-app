import { EmptyState } from '@/components/shared/EmptyState'
import { ResourceState } from '@/components/shared/ResourceState'
import { useLanguage } from '@/locales/LanguageContext'
import type { ChartPeriod, ChartPoint } from '@/features/market/types/chart.types'
import { Market } from '@/features/market/types/market.types'
import { ChartPeriodSelector } from '@/features/market/components/shared/ChartPeriodSelector'
import { PriceChart } from '@/features/market/components/shared/PriceChart'
import { getLocale } from '@/features/market/utils/format.utils'

interface MarketChartProps {
  market: Market
  status: 'loading' | 'ready' | 'error'
  error: boolean
  points: ChartPoint[]
  period: ChartPeriod
  onPeriodChange: (period: ChartPeriod) => void
  onRetry: () => void
}

export function MarketChart({
  market,
  status,
  error,
  points,
  period,
  onPeriodChange,
  onRetry,
}: MarketChartProps) {
  const { t, language } = useLanguage()
  const first = points[0]
  const last = points.at(-1)
  const number = new Intl.NumberFormat(getLocale(language), { maximumFractionDigits: 2 })
  const date = new Intl.DateTimeFormat(getLocale(language), {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
  const title = market === Market.Saudi ? t('saudiIndex') : t('usIndex')

  return (
    <section className="overview-chart" aria-labelledby="market-chart-title">
      <header className="overview-chart-header">
        <div>
          <p className="overview-kicker">{t('marketChart')}</p>
          <h2 id="market-chart-title">{title}</h2>
        </div>
        <ChartPeriodSelector period={period} onChange={onPeriodChange} />
      </header>
      <p className="overview-source">
        {market === Market.Saudi ? t('chartIllustrative') : t('chartIex')}
      </p>
      <ResourceState
        className="overview-placeholder"
        loading={status === 'loading'}
        error={error}
        hasData={status === 'ready'}
        loadingMessage={t('marketLoading')}
        errorMessage={t('chartUnavailable')}
        onRetry={onRetry}
      />
      {status === 'ready' && !last && (
        <EmptyState className="overview-placeholder" title={t('chartEmpty')} />
      )}
      {status === 'ready' && first && last && (
        <>
          <div className="chart-latest">
            <span>{t('indexLatest')}</span>
            <strong>
              <bdi>{number.format(last.close)}</bdi>
            </strong>
          </div>
          <PriceChart
            label={`${title}: ${t('chartFirst')} ${number.format(first.close)}, ${t('chartLast')} ${number.format(last.close)}`}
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
