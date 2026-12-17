import { useState } from 'react'
import { AppButton } from '../../../components/shared/AppButton'
import { EmptyState } from '../../../components/shared/EmptyState'
import { ResourceState } from '../../../components/shared/ResourceState'
import { useLanguage } from '../../../locales/LanguageContext'
import { Market } from '../types/market.types'
import type { FeedConnection, MarketListRow } from '../types/market.types'
import { MarketStockTable } from './MarketStockTable'

interface MarketStockListProps {
  market: Market
  rows: MarketListRow[]
  loading: boolean
  error: 'unavailable' | 'entitlement' | null
  refreshError: boolean
  snapshotError: boolean
  connection: FeedConnection
  onRetry: () => void
}

export function MarketStockList({ market, rows, loading, error, refreshError, snapshotError, connection, onRetry }: MarketStockListProps) {
  const { t } = useLanguage()
  const [filter, setFilter] = useState('')
  const normalized = filter.trim().toLocaleLowerCase()
  const visible = rows.filter(({ symbol, name }) => `${symbol} ${name}`.toLocaleLowerCase().includes(normalized))
  const showResults = !loading && !error
  return <section aria-labelledby="stock-list-title" className="stock-panel">
    <div className="stock-panel-header">
      <div><h2 id="stock-list-title">{t('stockList')}</h2><p>{t(market === Market.Saudi ? 'saudiSource' : 'iexSource')}</p></div>
      <input aria-label={t('filterStocks')} className="stock-filter" onChange={(event) => setFilter(event.target.value)}
        placeholder={t('searchStocks')} type="search" value={filter} />
    </div>
    <ResourceState className="market-message" loading={loading} error={Boolean(error)} hasData={showResults}
      loadingMessage={t('marketLoading')} errorMessage={t(error === 'entitlement' ? 'liveRequirements' : 'marketUnavailable')} onRetry={onRetry} />
    {error === 'unavailable' && market === Market.US && <p className="market-message">{t('liveRequirements')}</p>}
    {refreshError && <div className="market-warning" role="alert">{t('marketRefreshError')}{' '}
      <AppButton className="text-link" onClick={onRetry} type="button">{t('retry')}</AppButton></div>}
    {showResults && market === Market.US && snapshotError && <p className="market-warning" role="status">{t('snapshotError')}</p>}
    {showResults && market === Market.US && connection === 'unavailable' && <div className="market-warning" role="alert">{t('streamUnavailable')}{' '}
      <AppButton className="text-link" onClick={onRetry} type="button">{t('retry')}</AppButton></div>}
    {showResults && (visible.length === 0 ? <EmptyState className="market-message" title={t('marketEmpty')} />
      : <MarketStockTable market={market} rows={visible} />)}
  </section>
}
