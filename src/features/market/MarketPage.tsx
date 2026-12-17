import { useSearchParams } from 'react-router'
import { useLanguage } from '../../locales/LanguageContext'
import { MarketChart } from './components/MarketChart'
import { MarketMovers } from './components/MarketMovers'
import { MarketNews } from './components/MarketNews'
import { MarketStockList } from './components/MarketStockList'
import { MarketTabs } from './components/MarketTabs'
import { MarketTicker } from './components/MarketTicker'
import { useMarketOverview } from './hooks/useMarketOverview'
import { useMarketRows } from './hooks/useMarketRows'
import { Market } from './types/market.types'
import { resourceStatus } from './utils/resource.utils'

function MarketContent({ market }: { market: Market }) {
  const { loading, error, refreshError, snapshotError, connection, retry, rows } = useMarketRows(market)
  const { chart, news, period, setPeriod } = useMarketOverview(market)

  return (
    <div className="market-content">
      <MarketTicker market={market} rows={rows} />
      <MarketChart market={market} status={resourceStatus(chart)} error={chart.isError} points={chart.data ?? []} period={period}
        onPeriodChange={setPeriod} onRetry={() => void chart.refetch()} />
      {!loading && !error && <MarketMovers market={market} rows={rows} />}
      <MarketStockList market={market} rows={rows} loading={loading} error={error} refreshError={refreshError}
        snapshotError={snapshotError} connection={connection} onRetry={retry} />
      <MarketNews articles={news.data ?? []} status={resourceStatus(news)} error={news.isError} onRetry={() => void news.refetch()} />
    </div>
  )
}

export function MarketPage() {
  const { t } = useLanguage()
  const [params, setParams] = useSearchParams()
  const market: Market = params.get('market') === Market.US ? Market.US : Market.Saudi
  const selectMarket = (next: Market) => {
    const updated = new URLSearchParams(params)
    updated.set('market', next)
    setParams(updated)
  }

  return (
    <div className="page-content">
      <header><p className="eyebrow">{t('marketOverview')}</p><h1 className="page-title">{t('exploreMarkets')}</h1><p className="page-description">{t('marketDescription')}</p></header>
      <MarketTabs market={market} onChange={selectMarket} />
      <MarketContent key={market} market={market} />
    </div>
  )
}
