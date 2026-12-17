import { AppTable } from '../../../components/shared/AppTable'
import { EmptyState } from '../../../components/shared/EmptyState'
import { ResourceState } from '../../../components/shared/ResourceState'
import { useLanguage } from '../../../locales/LanguageContext'
import { TRADE_PREVIEW_COUNT } from '../constants/stockDetails.constants'
import { tradeTableColumns } from '../constants/tradeTableColumns'
import { Market } from '../types/market.types'
import type { QueryResource } from '../types/resource.types'
import type { StockTrade } from '../types/stock-details.types'
import { getLocale } from '../utils/format.utils'

export function StockTrades({ market, query }: { market: Market; query: QueryResource<StockTrade[]> }) {
  const { t, language } = useLanguage()
  const { data: trades, isPending, isError, refetch } = query
  const number = new Intl.NumberFormat(getLocale(language), { maximumFractionDigits: 2 })
  const time = new Intl.DateTimeFormat(getLocale(language), { dateStyle: 'short', timeStyle: 'medium' })
  return <section className="detail-card"><h2>{t('detailTrades')}</h2>
    <p className="overview-source">{t(market === Market.Saudi ? 'detailTradesIllustrative' : 'detailTradesIex')}</p>
    <ResourceState className="detail-text" loading={isPending} error={isError} hasData={trades !== undefined}
      loadingMessage={t('marketLoading')} errorMessage={t('detailTradesUnavailable')} onRetry={() => void refetch()} />
    {trades && (trades.length === 0 ? <EmptyState className="detail-text" title={t('detailTradesEmpty')} /> :
      <AppTable className="stock-table" containerClassName="stock-table-container" rows={trades.slice(0, TRADE_PREVIEW_COUNT)}
        rowKey={({ id }) => id} columns={tradeTableColumns(t, number, time)} />)}
  </section>
}
