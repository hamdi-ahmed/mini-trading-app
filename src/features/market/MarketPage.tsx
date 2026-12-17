import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { useLanguage } from '../../locales/LanguageContext'
import type { TranslationKey } from '../../locales/translations'
import { useMarketStocks } from './hooks/useMarketStocks'
import type { Market } from './types/market.types'
import { quoteStatus } from './utils/market.utils'

const statusLabels: Record<ReturnType<typeof quoteStatus>, TranslationKey> = {
  live: 'feedLive', snapshot: 'feedSnapshot', stale: 'feedStale', closed: 'feedClosed',
  extended: 'feedExtended', reconnecting: 'feedReconnecting', unavailable: 'feedUnavailable',
  unsupported: 'feedUnsupported', loading: 'feedWaiting',
}

function StockList({ market }: { market: Market }) {
  const { t, language } = useLanguage()
  const [filter, setFilter] = useState('')
  const state = useMarketStocks(market)
  const normalized = filter.trim().toLocaleLowerCase()
  const rows = market === 'SA'
    ? state.saudiStocks.map((stock) => ({ symbol: stock.symbol, name: language === 'ar' ? stock.nameAr : stock.name,
      price: stock.price, status: stock.isMock ? t('feedIllustrative') : t('feedSnapshot') }))
    : state.instruments.map((instrument) => {
      const quote = state.quotes[instrument.id]
      const status = quoteStatus(quote, state.modes[instrument.id] ?? 'snapshot', state.connection, state.now)
      return { symbol: instrument.symbol, name: instrument.name, price: quote?.price?.value, status: t(statusLabels[status]) }
    })
  const visible = rows.filter((stock) => `${stock.symbol} ${stock.name}`.toLocaleLowerCase().includes(normalized))
  const formatter = new Intl.NumberFormat(language === 'ar' ? 'ar-SA' : 'en-US', {
    style: 'currency', currency: market === 'SA' ? 'SAR' : 'USD', maximumFractionDigits: 2,
  })

  return (
    <section aria-labelledby="stock-list-title" className="stock-panel">
      <div className="stock-panel-header">
        <div><h2 id="stock-list-title">{t('stockList')}</h2><p>{market === 'SA' ? t('saudiSource') : t('iexSource')}</p></div>
        <input aria-label={t('filterStocks')} className="stock-filter" onChange={(event) => setFilter(event.target.value)} placeholder={t('searchStocks')} type="search" value={filter} />
      </div>
      {state.loading && <p className="market-message" role="status">{t('marketLoading')}</p>}
      {state.error && <div className="market-message" role="alert">
        <p>{state.error === 'entitlement' ? t('liveRequirements') : t('marketUnavailable')}</p>
        {market === 'US' && state.error !== 'entitlement' && <p>{t('liveRequirements')}</p>}
        <button className="text-link" onClick={state.retry} type="button">{t('retry')}</button>
      </div>}
      {!state.loading && !state.error && market === 'US' && state.snapshotError && <p className="market-warning" role="status">{t('snapshotError')}</p>}
      {!state.loading && !state.error && market === 'US' && state.connection === 'unavailable' && <div className="market-warning" role="alert">{t('streamUnavailable')} <button className="text-link" onClick={state.retry} type="button">{t('retry')}</button></div>}
      {!state.loading && !state.error && visible.length === 0 && <p className="market-message">{t('marketEmpty')}</p>}
      {!state.loading && !state.error && visible.length > 0 && (
        <div className="stock-table-container">
          <table className="stock-table">
            <thead><tr><th scope="col">{t('stockName')}</th><th scope="col">{t('price')}</th><th scope="col">{t('priceStatus')}</th></tr></thead>
            <tbody>{visible.map((stock) => (
              <tr key={stock.symbol}>
                <td><Link className="stock-link" to={`/stocks/${market}/${encodeURIComponent(stock.symbol)}`}><strong>{stock.symbol}</strong><span>{stock.name}</span></Link></td>
                <td><bdi>{stock.price === undefined ? '—' : formatter.format(stock.price)}</bdi></td>
                <td><span className="stock-status">{stock.status}</span></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </section>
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
        <button aria-pressed={market === 'SA'} onClick={() => selectMarket('SA')} type="button">{t('saudiMarket')}</button>
        <button aria-pressed={market === 'US'} onClick={() => selectMarket('US')} type="button">{t('internationalMarket')}</button>
        <button disabled title={t('comingSoon')} type="button">{t('mutualFunds')}</button>
        <button disabled title={t('comingSoon')} type="button">{t('tradingBots')}</button>
      </div>
      <StockList key={market} market={market} />
    </div>
  )
}
