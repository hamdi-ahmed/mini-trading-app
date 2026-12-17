import { AppButton } from '@/components/shared/AppButton'
import { useLanguage } from '@/locales/LanguageContext'
import { CHART_PERIOD_OPTIONS } from '@/features/market/constants/market.constants'
import type { ChartPeriod } from '@/features/market/types/chart.types'

export function ChartPeriodSelector({
  period,
  onChange,
}: {
  period: ChartPeriod
  onChange: (period: ChartPeriod) => void
}) {
  const { t } = useLanguage()
  return (
    <div className="chart-periods" role="group" aria-label={t('stocks.chart.range')}>
      {CHART_PERIOD_OPTIONS.map(({ value, label }) => (
        <AppButton
          aria-pressed={period === value}
          key={value}
          onClick={() => onChange(value)}
          type="button"
        >
          {t(label)}
        </AppButton>
      ))}
    </div>
  )
}
