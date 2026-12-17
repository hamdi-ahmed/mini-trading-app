import { AppTable } from '@/components/shared/AppTable'
import { EmptyState } from '@/components/shared/EmptyState'
import { ResourceState } from '@/components/shared/ResourceState'
import { useLanguage } from '@/locales/LanguageContext'
import { TRADE_PREVIEW_COUNT } from '@/features/market/constants/stockDetails.constants'
import { tradeTableColumns } from '@/features/market/constants/tradeTableColumns'
import { Market } from '@/features/market/types/market.types'
import type { QueryResource } from '@/features/market/types/resource.types'
import type { StockTrade } from '@/features/market/types/stock-details.types'
import { getLocale } from '@/features/market/utils/format.utils'

export function StockTrades({
  market,
  query,
}: {
  market: Market
  query: QueryResource<StockTrade[]>
}) {
  const { t, language } = useLanguage()
  const { data: trades, isPending, isError, refetch } = query
  const number = new Intl.NumberFormat(getLocale(language), { maximumFractionDigits: 2 })
  const time = new Intl.DateTimeFormat(getLocale(language), {
    dateStyle: 'short',
    timeStyle: 'medium',
  })
  return (
    <section className="detail-card stock-details-trades">
      <h2>{t('stocks.details.trades')}</h2>
      <p className="overview-source">
        {t(
          market === Market.Saudi
            ? 'stocks.details.tradesIllustrative'
            : 'stocks.details.tradesIex',
        )}
      </p>
      <ResourceState
        className="detail-text"
        loading={isPending}
        error={isError}
        hasData={trades !== undefined}
        loadingMessage={t('stocks.marketLoading')}
        errorMessage={t('stocks.details.tradesUnavailable')}
        onRetry={() => void refetch()}
      />
      {trades &&
        (trades.length === 0 ? (
          <EmptyState className="detail-text" title={t('stocks.details.tradesEmpty')} />
        ) : (
          <AppTable
            className="stock-table"
            containerClassName="stock-table-container"
            rows={trades.slice(0, TRADE_PREVIEW_COUNT)}
            rowKey={({ id }) => id}
            columns={tradeTableColumns(t, number, time)}
          />
        ))}
    </section>
  )
}
