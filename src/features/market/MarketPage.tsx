import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { AppButton } from '../../components/shared/AppButton'
import { AppTable } from '../../components/shared/AppTable'
import { EmptyState } from '../../components/shared/EmptyState'
import { useLanguage } from '../../locales/LanguageContext'
import type { TranslationKey } from '../../locales/translations'
import { MarketChart } from './components/MarketChart'
import { MarketMovers } from './components/MarketMovers'
import { MarketNews } from './components/MarketNews'
import { useMarketOverview } from './hooks/useMarketOverview'
import { useMarketStocks } from './hooks/useMarketStocks'
import type { Market, MarketListRow } from './types/market.types'
import { quoteStatus } from './utils/market.utils'

const statusLabels: Record<ReturnType<typeof quoteStatus>, TranslationKey> = {
  live: 'feedLive', snapshot: 'feedSnapshot', stale: 'feedStale', closed: 'feedClosed',
  extended: 'feedExtended', reconnecting: 'feedReconnecting', unavailable: 'feedUnavailable',
  unsupported: 'feedUnsupported', loading: 'feedWaiting',
}

function MarketContent({ market }: { market: Market }) {
  const { t, language } = useLanguage()
  const [filter, setFilter] = useState('')
  const state = useMarketStocks(market)
  const overview = useMarketOverview(market)
  const normalized = filter.trim().toLocaleLowerCase()
  const rows: MarketListRow[] = market === 'SA'
    ? state.saudiStocks.map((stock) => ({ symbol: stock.symbol, name: language === 'ar' ? stock.nameAr : stock.name,
      price: stock.price, status: stock.isMock ? t('feedIllustrative') : t('feedSnapshot'), changePercent: stock.changePercent }))
    : state.instruments.map((instrument) => {
      const quote = state.quotes[instrument.id]
      const status = quoteStatus(quote, state.modes[instrument.id] ?? 'snapshot', state.connection, state.now)
      const price = quote?.price?.value
      const previousClose = quote?.previousClose?.value
      const change = price !== undefined && previousClose !== undefined
        ? (price - previousClose) / previousClose * 100 : undefined
      const changePercent = change !== undefined && Number.isFinite(change) ? change : undefined
      return { symbol: instrument.symbol, name: instrument.name, price, status: t(statusLabels[status]), changePercent }
    })
  const visible = rows.filter((stock) => `${stock.symbol} ${stock.name}`.toLocaleLowerCase().includes(normalized))
  const formatter = new Intl.NumberFormat(language === 'ar' ? 'ar-SA' : 'en-US', {
    style: 'currency', currency: market === 'SA' ? 'SAR' : 'USD', maximumFractionDigits: 2,
  })

  return (
    <div className="market-content">
      {rows.some((row) => row.price !== undefined) && <div aria-label={t('tickerLabel')} className="market-ticker">
        {rows.filter((row): row is MarketListRow & { price: number } => row.price !== undefined).map((row) => (
          <div className="ticker-item" key={row.symbol}><strong>{row.symbol}</strong>
            <bdi>{formatter.format(row.price)}</bdi><span>{row.status}</span></div>
        ))}
      </div>}
      <MarketChart market={market} status={overview.chart.status} points={overview.chart.data} period={overview.period}
        onPeriodChange={overview.setPeriod} onRetry={overview.retryChart} />
      {!state.loading && !state.error && <MarketMovers market={market} rows={rows} />}
      <section aria-labelledby="stock-list-title" className="stock-panel">
      <div className="stock-panel-header">
        <div><h2 id="stock-list-title">{t('stockList')}</h2><p>{market === 'SA' ? t('saudiSource') : t('iexSource')}</p></div>
        <input aria-label={t('filterStocks')} className="stock-filter" onChange={(event) => setFilter(event.target.value)} placeholder={t('searchStocks')} type="search" value={filter} />
      </div>
      {state.loading && <p className="market-message" role="status">{t('marketLoading')}</p>}
      {state.error && <div className="market-message" role="alert">
        <p>{state.error === 'entitlement' ? t('liveRequirements') : t('marketUnavailable')}</p>
        {market === 'US' && state.error !== 'entitlement' && <p>{t('liveRequirements')}</p>}
        <AppButton className="text-link" onClick={state.retry} type="button">{t('retry')}</AppButton>
      </div>}
      {!state.loading && !state.error && market === 'US' && state.snapshotError && <p className="market-warning" role="status">{t('snapshotError')}</p>}
      {!state.loading && !state.error && market === 'US' && state.connection === 'unavailable' && <div className="market-warning" role="alert">{t('streamUnavailable')} <AppButton className="text-link" onClick={state.retry} type="button">{t('retry')}</AppButton></div>}
      {!state.loading && !state.error && visible.length === 0 && <EmptyState className="market-message" title={t('marketEmpty')} />}
      {!state.loading && !state.error && visible.length > 0 && (
        <AppTable className="stock-table" containerClassName="stock-table-container" rows={visible} rowKey={(stock) => stock.symbol}
          columns={[
            { key: 'name', label: t('stockName'), render: (stock) => <Link className="stock-link" to={`/stocks/${market}/${encodeURIComponent(stock.symbol)}`}><strong>{stock.symbol}</strong><span>{stock.name}</span></Link> },
            { key: 'price', label: t('price'), render: (stock) => <bdi>{stock.price === undefined ? '—' : formatter.format(stock.price)}</bdi> },
            { key: 'status', label: t('priceStatus'), render: (stock) => <span className="stock-status">{stock.status}</span> },
          ]} />
      )}
      </section>
      <MarketNews articles={overview.news.data} status={overview.news.status} onRetry={overview.retryNews} />
    </div>
  )
}

export function MarketPage() {
  const { t } = useLanguage()
  const [params, setParams] = useSearchParams()
  const market: Market = params.get('market') === 'US' ? 'US' : 'SA'
  const selectMarket = (next: Market) => {
    const updated = new URLSearchParams(params)
    updated.set('market', next)
    setParams(updated)
  }

  return (
    <div className="page-content">
      <header><p className="eyebrow">{t('marketOverview')}</p><h1 className="page-title">{t('exploreMarkets')}</h1><p className="page-description">{t('marketDescription')}</p></header>
      <div aria-label={t('marketSections')} className="market-tabs" role="group">
        <AppButton aria-pressed={market === 'SA'} onClick={() => selectMarket('SA')} type="button">{t('saudiMarket')}</AppButton>
        <AppButton aria-pressed={market === 'US'} onClick={() => selectMarket('US')} type="button">{t('internationalMarket')}</AppButton>
        <AppButton disabled title={t('comingSoon')} type="button">{t('mutualFunds')}</AppButton>
        <AppButton disabled title={t('comingSoon')} type="button">{t('tradingBots')}</AppButton>
      </div>
      <MarketContent key={market} market={market} />
    </div>
  )
}
