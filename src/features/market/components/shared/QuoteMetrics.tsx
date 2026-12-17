import { useLanguage } from '@/locales/LanguageContext'
import { QUOTE_METRICS } from '@/features/market/constants/stockDetails.constants'
import type { QuoteMetrics as QuoteMetricsValues } from '@/features/market/types/stock-details.types'
import { getLocale } from '@/features/market/utils/format.utils'

export function QuoteMetrics({
  currency,
  values,
  variant = 'all',
}: {
  currency: 'SAR' | 'USD'
  values: QuoteMetricsValues
  variant?: 'all' | 'summary' | 'snapshot'
}) {
  const { t, language } = useLanguage()
  const number = new Intl.NumberFormat(getLocale(language), { maximumFractionDigits: 2 })
  return (
    <dl className={`detail-metrics stock-details-metrics stock-details-metrics--${variant}`}>
      {QUOTE_METRICS.filter(({ key }) =>
        variant === 'summary'
          ? key !== 'bid' && key !== 'ask'
          : variant === 'snapshot'
            ? key === 'bid' || key === 'ask'
            : true,
      ).map(({ key, label, currency: isCurrency }) => {
        const value = values[key]
        return (
          <div key={key}>
            <dt>{t(label)}</dt>
            <dd>
              <bdi>
                {value === undefined
                  ? '—'
                  : `${isCurrency ? `${currency} ` : ''}${number.format(value)}`}
              </bdi>
            </dd>
          </div>
        )
      })}
    </dl>
  )
}
