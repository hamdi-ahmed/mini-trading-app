import { AppButton } from '../../../components/shared/AppButton'
import { EmptyState } from '../../../components/shared/EmptyState'
import { useLanguage } from '../../../locales/LanguageContext'
import type { ChartPeriod, ChartPoint } from '../services/overview.service'
import type { Market } from '../types/market.types'
import { PriceChart } from './PriceChart'

const periods: ChartPeriod[] = ['1D', '1W', '1M', '3M', '1Y']

interface MarketChartProps {
  market: Market
  status: 'loading' | 'ready' | 'error'
  points: ChartPoint[]
  period: ChartPeriod
  onPeriodChange: (period: ChartPeriod) => void
  onRetry: () => void
}

export function MarketChart({ market, status, points, period, onPeriodChange, onRetry }: MarketChartProps) {
  const { t, language } = useLanguage()
  const first = points[0]
  const last = points.at(-1)
  const number = new Intl.NumberFormat(language === 'ar' ? 'ar-SA' : 'en-US', { maximumFractionDigits: 2 })
  const date = new Intl.DateTimeFormat(language === 'ar' ? 'ar-SA' : 'en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  const title = market === 'SA' ? t('saudiIndex') : t('usIndex')

  return (
    <section className="overview-chart" aria-labelledby="market-chart-title">
      <header className="overview-chart-header">
        <div><p className="overview-kicker">{t('marketChart')}</p><h2 id="market-chart-title">{title}</h2></div>
        <div className="chart-periods" role="group" aria-label={t('chartRange')}>
          {periods.map((option) => <AppButton aria-pressed={period === option} key={option}
            onClick={() => onPeriodChange(option)} type="button">{option}</AppButton>)}
        </div>
      </header>
      <p className="overview-source">{market === 'SA' ? t('chartIllustrative') : t('chartIex')}</p>
      {status === 'loading' && <p className="overview-placeholder" role="status">{t('marketLoading')}</p>}
      {status === 'error' && <div className="overview-placeholder"><p role="alert">{t('chartUnavailable')}</p>
        <AppButton className="text-link" onClick={onRetry} type="button">{t('retry')}</AppButton></div>}
      {status === 'ready' && !last && <EmptyState className="overview-placeholder" title={t('chartEmpty')} />}
      {status === 'ready' && first && last && (
        <>
          <div className="chart-latest"><span>{t('indexLatest')}</span><strong><bdi>{number.format(last.close)}</bdi></strong></div>
          <PriceChart label={`${title}: ${t('chartFirst')} ${number.format(first.close)}, ${t('chartLast')} ${number.format(last.close)}`} points={points} />
          <div className="chart-dates"><time dateTime={first.timestamp}>{date.format(new Date(first.timestamp))}</time>
            <time dateTime={last.timestamp}>{date.format(new Date(last.timestamp))}</time></div>
        </>
      )}
    </section>
  )
}
