import { useQueries } from '@tanstack/react-query'
import { Link } from 'react-router'
import { routePaths } from '@/constants/routes'
import { AppIcon } from '@/components/shared/AppIcon'
import { ResourceState } from '@/components/shared/ResourceState'
import { StockAvatar } from '@/components/shared/StockAvatar'
import { useLanguage } from '@/locales/LanguageContext'
import { useAuth } from '@/features/auth/AuthContext'
import { MARKET_QUERY_STALE_MS, marketQueryKeys } from '@/features/market/constants/query.constants'
import { loadStockHistory } from '@/features/market/services/stock-details.service'
import { ChartPeriod } from '@/features/market/types/chart.types'
import type { Market, MarketListRow } from '@/features/market/types/market.types'
import { getLocale, marketCurrencyFormatter } from '@/features/market/utils/format.utils'
import { StockSparkline } from '@/features/market/components/shared/StockSparkline'

const PREVIEW_LIMIT = 8

export function StockDiscovery({ market, rows }: { market: Market; rows: MarketListRow[] }) {
  const { t, language } = useLanguage()
  const { authorizedRequest } = useAuth()
  const displayed = rows.slice(0, PREVIEW_LIMIT)
  const histories = useQueries({
    queries: displayed.map(({ symbol }) => ({
      queryKey: marketQueryKeys.history(market, symbol, ChartPeriod.Month),
      queryFn: ({ signal }: { signal: AbortSignal }) =>
        loadStockHistory(authorizedRequest, market, symbol, ChartPeriod.Month, signal),
      staleTime: MARKET_QUERY_STALE_MS.history,
    })),
  })
  const currency = marketCurrencyFormatter(language, market)
  const percent = new Intl.NumberFormat(getLocale(language), {
    maximumFractionDigits: 2,
    signDisplay: 'exceptZero',
  })
  if (!displayed.length) return null
  return (
    <section aria-labelledby="discovery-title">
      <header className="overview-section-header">
        <div>
          <h2 id="discovery-title">
            <AppIcon name="trend" />
            {t('stocks.discoverStocks')}
          </h2>
          <p>{t('stocks.discoveryDescription')}</p>
        </div>
      </header>
      <div className="discovery-grid">
        {displayed.map(({ symbol, name, price, changePercent, status }, index) => {
          const { data: points, isPending, isError, refetch } = histories[index]
          return (
            <article className="discovery-card" key={symbol}>
              <Link className="stock-identity" to={routePaths.stockDetails(market, symbol)}>
                <StockAvatar market={market} symbol={symbol} name={name} />
                <span className="stock-link">
                  <strong>{name}</strong>
                  <span>{symbol}</span>
                </span>
                <AppIcon name="arrow" size={16} />
              </Link>
              <div className="discovery-price">
                <strong>
                  <bdi>{price === undefined ? '—' : currency.format(price)}</bdi>
                </strong>
                {changePercent !== undefined && (
                  <bdi className={changePercent >= 0 ? 'mover-positive' : 'mover-negative'}>
                    {percent.format(changePercent)}%
                  </bdi>
                )}
              </div>
              <ResourceState
                loading={isPending}
                error={isError}
                hasData={points !== undefined}
                loadingMessage={t('stocks.details.historyLoading')}
                errorMessage={t('stocks.details.historyUnavailable')}
                onRetry={() => void refetch()}
                className="sparkline-state"
              />
              {points?.length ? (
                <StockSparkline
                  points={points}
                  label={`${name}: ${t('stocks.details.priceHistory')}`}
                />
              ) : null}
              <p className="overview-source">
                {t('stocks.chart.periodMonth')} · {status}
              </p>
            </article>
          )
        })}
      </div>
    </section>
  )
}
