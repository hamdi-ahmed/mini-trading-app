import { Link } from 'react-router'
import type { AppTableColumn } from '../../../components/shared/AppTable'
import type { LanguageContextValue } from '../../../locales/LanguageContext'
import type { Market, MarketListRow } from '../types/market.types'

export function marketTableColumns(market: Market, t: LanguageContextValue['t'], formatter: Intl.NumberFormat): AppTableColumn<MarketListRow>[] {
  return [
    { key: 'name', label: t('stockName'), render: ({ symbol, name }) =>
      <Link className="stock-link" to={`/stocks/${market}/${encodeURIComponent(symbol)}`}><strong>{symbol}</strong><span>{name}</span></Link> },
    { key: 'price', label: t('price'), render: ({ price }) => <bdi>{price === undefined ? '—' : formatter.format(price)}</bdi> },
    { key: 'status', label: t('priceStatus'), render: ({ status }) => <span className="stock-status">{status}</span> },
  ]
}
