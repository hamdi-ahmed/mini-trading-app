import { StockAvatar } from '@/components/shared/StockAvatar'
import { useLanguage } from '@/locales/LanguageContext'
import { Market } from '../../types/market.types'
import type { CompanyDetails } from '../../types/stock-details.types'
import { getLocale, marketCurrencyFormatter } from '../../utils/format.utils'
import { QuoteMetrics } from '../shared/QuoteMetrics'

export function SaudiStockPrice({ symbol, company }: { symbol: string; company?: CompanyDetails }) {
  const { t, language } = useLanguage()
  const formatter = marketCurrencyFormatter(language, Market.Saudi)
  const percent = new Intl.NumberFormat(getLocale(language), {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
  if (!company) return null
  const {
    name,
    nameAr,
    exchange,
    sector,
    sectorAr,
    isMock,
    price,
    changePercent,
    dayOpen,
    dayLow,
    dayHigh,
    volume,
    bid,
    ask,
  } = company
  return (
    <section className="detail-card detail-hero">
      <p className="overview-kicker">
        {exchange ?? t('saudiMarket')} · {t(isMock ? 'feedIllustrative' : 'feedSnapshot')}
      </p>
      <div className="stock-identity">
        <StockAvatar market={Market.Saudi} symbol={symbol} name={name ?? symbol} />
        <h1>{(language === 'ar' ? (nameAr ?? name) : name) ?? symbol}</h1>
      </div>
      <p className="detail-subtitle">
        <bdi>{symbol}</bdi> · {language === 'ar' ? (sectorAr ?? sector) : sector}
      </p>
      <div className="detail-quote">
        <strong>
          <bdi>{price === undefined ? '—' : formatter.format(price)}</bdi>
        </strong>
        {changePercent !== undefined && (
          <span className={changePercent >= 0 ? 'mover-positive' : 'mover-negative'}>
            <bdi>
              {changePercent > 0 ? '+' : ''}
              {percent.format(changePercent)}%
            </bdi>
          </span>
        )}
      </div>
      <p className="overview-source">{t(isMock ? 'saudiSource' : 'feedSnapshot')}</p>
      <QuoteMetrics
        currency="SAR"
        values={{ open: dayOpen, low: dayLow, high: dayHigh, volume, bid, ask }}
      />
    </section>
  )
}
