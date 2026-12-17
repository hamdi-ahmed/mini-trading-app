import { AutoMarquee } from '@/components/shared/AutoMarquee'
import { useLanguage } from '@/locales/LanguageContext'
import type { Market, MarketListRow } from '@/features/market/types/market.types'
import { marketCurrencyFormatter } from '@/features/market/utils/format.utils'

export function MarketTicker({ market, rows }: { market: Market; rows: MarketListRow[] }) {
  const { t, language } = useLanguage()
  const formatter = marketCurrencyFormatter(language, market)
  const pricedRows = rows.filter(
    (row): row is MarketListRow & { price: number } => row.price !== undefined,
  )
  if (!pricedRows.length) return null
  return (
    <AutoMarquee label={t('stocks.tickerLabel')} className="market-ticker">
      {pricedRows.map(({ symbol, price, status }) => (
        <div className="ticker-item" key={symbol}>
          <strong>{symbol}</strong>
          <bdi>{formatter.format(price)}</bdi>
          <span>{status}</span>
        </div>
      ))}
    </AutoMarquee>
  )
}
