import { MarketActivity } from '../shared/MarketActivity'
import { MarketChart } from '../shared/MarketChart'
import { MarketHeatmap } from '../shared/MarketHeatmap'
import { MarketHero } from '../shared/MarketHero'
import { MarketMovers } from '../shared/MarketMovers'
import { MarketNews } from '../news/MarketNews'
import { MarketTicker } from '../shared/MarketTicker'
import { SectorPerformance } from '../shared/SectorPerformance'
import { StockDiscovery } from '../shared/StockDiscovery'
import { useMarketOverview } from '../../hooks/useMarketOverview'
import { useMarketRows } from '../../hooks/useMarketRows'
import type { Market } from '../../types/market.types'
import { resourceStatus } from '../../utils/resource.utils'
import { MarketDataState } from './MarketDataState'

export function MarketContent({ market }: { market: Market }) {
  const {
    loading,
    error,
    refreshError,
    snapshotError,
    connection,
    retry,
    rows,
    sectorError,
    sectorLoading,
    retrySectors,
  } = useMarketRows(market)
  const { chart, news, period, setPeriod } = useMarketOverview(market)
  const ready = !loading && !error

  return (
    <div className="market-content">
      <MarketDataState
        market={market}
        loading={loading}
        error={error}
        refreshError={refreshError}
        snapshotError={snapshotError}
        connection={connection}
        onRetry={retry}
      />
      {ready && <MarketHero rows={rows} />}
      <MarketTicker market={market} rows={rows} />
      <div className="market-analysis-grid">
        <MarketChart
          market={market}
          status={resourceStatus(chart)}
          error={chart.isError}
          points={chart.data ?? []}
          period={period}
          onPeriodChange={setPeriod}
          onRetry={() => void chart.refetch()}
        />
        <SectorPerformance
          rows={rows}
          loading={loading || sectorLoading}
          error={sectorError}
          onRetry={retrySectors}
        />
      </div>
      {ready && <MarketMovers market={market} rows={rows} />}
      {ready && <MarketActivity market={market} rows={rows} />}
      {ready && <MarketHeatmap market={market} rows={rows} />}
      {ready && <StockDiscovery market={market} rows={rows} />}
      <MarketNews
        articles={news.data ?? []}
        status={resourceStatus(news)}
        error={news.isError}
        onRetry={() => void news.refetch()}
      />
    </div>
  )
}
