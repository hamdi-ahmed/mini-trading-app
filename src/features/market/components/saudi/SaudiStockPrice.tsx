import { useLanguage } from '@/locales/LanguageContext'
import { Market } from '../../types/market.types'
import type { CompanyDetails } from '../../types/stock-details.types'
import { getLocale, marketCurrencyFormatter } from '../../utils/format.utils'
import { saudiSourceKey } from '../../utils/stockDetails.utils'
import { StockQuote } from '../shared/StockQuote'

export function SaudiStockPrice({ symbol, company }: { symbol: string; company?: CompanyDetails }) {
  const { t, language } = useLanguage()
  const formatter = marketCurrencyFormatter(language, Market.Saudi)
  const {
    name,
    nameAr,
    exchange,
    sector,
    sectorAr,
    isMock,
    isDelayed,
    priceAsOf,
    price,
    changePercent,
    dayOpen,
    dayLow,
    dayHigh,
    volume,
    bid,
    ask,
  } = company ?? {}
  return (
    <StockQuote
      market={Market.Saudi}
      symbol={symbol}
      name={(language === 'ar' ? (nameAr ?? name) : name) ?? symbol}
      exchange={`${exchange ?? t('stocks.saudiMarket')}${company ? ` · ${t(isMock ? 'marketFeed.illustrative' : isDelayed ? 'marketFeed.delayed' : 'marketFeed.snapshot')}` : ''}`}
      sector={language === 'ar' ? (sectorAr ?? sector) : sector}
      price={price === undefined ? undefined : formatter.format(price)}
      change={changePercent}
      currency="SAR"
      source={t(company ? saudiSourceKey(company) : 'shared.noData')}
      values={{ open: dayOpen, low: dayLow, high: dayHigh, volume, bid, ask }}
    >
      {priceAsOf && (
        <p className="overview-source">
          {t('marketFeed.priceAsOf')}{' '}
          <time dateTime={priceAsOf}>
            {new Intl.DateTimeFormat(getLocale(language), {
              dateStyle: 'medium',
              timeStyle: 'short',
            }).format(new Date(priceAsOf))}
          </time>
        </p>
      )}
    </StockQuote>
  )
}
