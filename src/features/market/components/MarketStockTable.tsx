import { AppTable } from '../../../components/shared/AppTable'
import { useLanguage } from '../../../locales/LanguageContext'
import { marketTableColumns } from '../constants/marketTableColumns'
import type { Market, MarketListRow } from '../types/market.types'
import { marketCurrencyFormatter } from '../utils/format.utils'

export function MarketStockTable({ market, rows }: { market: Market; rows: MarketListRow[] }) {
  const { t, language } = useLanguage()
  const formatter = marketCurrencyFormatter(language, market)
  return <AppTable className="stock-table" containerClassName="stock-table-container"
    rows={rows} rowKey={({ symbol }) => symbol} columns={marketTableColumns(market, t, formatter)} />
}
