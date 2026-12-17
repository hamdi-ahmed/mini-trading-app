import { AppButton } from '../../../components/shared/AppButton'
import { useLanguage } from '../../../locales/LanguageContext'
import { CHART_PERIOD_OPTIONS } from '../constants/market.constants'
import type { ChartPeriod } from '../types/chart.types'

export function ChartPeriodSelector({ period, onChange }: { period: ChartPeriod; onChange: (period: ChartPeriod) => void }) {
  const { t } = useLanguage()
  return <div className="chart-periods" role="group" aria-label={t('chartRange')}>
    {CHART_PERIOD_OPTIONS.map(({ value, label }) => <AppButton aria-pressed={period === value} key={value}
      onClick={() => onChange(value)} type="button">{t(label)}</AppButton>)}
  </div>
}
