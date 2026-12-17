import { useLanguage } from '@/locales/LanguageContext'
import { QUOTE_METRICS } from '@/features/market/constants/stockDetails.constants'
import type { QuoteMetrics as QuoteMetricsValues } from '@/features/market/types/stock-details.types'
import { getLocale } from '@/features/market/utils/format.utils'

export function QuoteMetrics({
  currency,
  values,
}: {
  currency: 'SAR' | 'USD'
  values: QuoteMetricsValues
}) {
  const { t, language } = useLanguage()
  const number = new Intl.NumberFormat(getLocale(language), { maximumFractionDigits: 2 })
  return (
    <dl className="detail-metrics">
      {QUOTE_METRICS.map(({ key, label, currency: isCurrency }) => {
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
