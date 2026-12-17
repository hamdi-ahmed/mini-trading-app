import type { AppTableColumn } from '../../../components/shared/AppTable'
import type { LanguageContextValue } from '../../../locales/LanguageContext'
import type { StockTrade } from '../types/stock-details.types'

export function tradeTableColumns(
  t: LanguageContextValue['t'],
  number: Intl.NumberFormat,
  time: Intl.DateTimeFormat,
): AppTableColumn<StockTrade>[] {
  return [
    {
      key: 'time',
      label: t('stocks.details.time'),
      render: ({ executedAt }) => (
        <time dateTime={executedAt}>{time.format(new Date(executedAt))}</time>
      ),
    },
    {
      key: 'price',
      label: t('stocks.price'),
      render: ({ price }) => <bdi>{number.format(price)}</bdi>,
    },
    {
      key: 'quantity',
      label: t('stocks.details.quantity'),
      render: ({ quantity }) => <bdi>{number.format(quantity)}</bdi>,
    },
  ]
}
