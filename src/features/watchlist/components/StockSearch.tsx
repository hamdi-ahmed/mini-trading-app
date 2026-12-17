import { useRef, useState } from 'react'
import { AppDialog } from '@/components/shared/AppDialog'
import { AppButton } from '@/components/shared/AppButton'
import { StockAvatar } from '@/components/shared/StockAvatar'
import { ResourceState } from '@/components/shared/ResourceState'
import { EmptyState } from '@/components/shared/EmptyState'
import { useLanguage } from '@/locales/LanguageContext'
import { useMarketRows } from '@/features/market/hooks/useMarketRows'
import { Market } from '@/features/market/types/market.types'
import { marketCurrencyFormatter } from '@/features/market/utils/format.utils'
import type { WatchlistSelection } from '../types/watchlist.types'

function StockSearchResults({
  market,
  query,
  selected,
  pending,
  onSelect,
}: {
  market: Market
  query: string
  selected: Set<string>
  pending: boolean
  onSelect: (selection: WatchlistSelection) => void
}) {
  const { t, language } = useLanguage()
  const { rows, instruments, loading, error, refreshError, snapshotError, retry } =
    useMarketRows(market)
  const matches = rows.filter(({ symbol, name }) =>
    `${symbol} ${name}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()),
  )
  const formatter = marketCurrencyFormatter(language, market)
  return (
    <>
      <p className="watchlist-hint">{t('watchlist.curatedSearch')}</p>
      <ResourceState
        loading={loading}
        error={Boolean(error) || refreshError || snapshotError}
        hasData={rows.length > 0}
        loadingMessage={t('watchlist.loading')}
        errorMessage={t('watchlist.quotesError')}
        onRetry={retry}
        className="watchlist-message"
      />
      {!loading && !error && !matches.length && <EmptyState title={t('watchlist.noResults')} />}
      <div className="stock-search-results">
        {matches.map(({ symbol, name, price, changePercent, status }) => (
          <AppButton
            key={symbol}
            type="button"
            className="stock-search-row"
            disabled={pending || selected.has(symbol)}
            onClick={() =>
              onSelect({
                symbol,
                market,
                instrument: instruments.find((item) => item.symbol === symbol),
              })
            }
          >
            <StockAvatar symbol={symbol} market={market} name={name} />
            <span className="watchlist-stock-name">
              <strong>{name}</strong>
              <small>
                <bdi>{symbol}</bdi> · {selected.has(symbol) ? t('watchlist.saved') : status}
              </small>
            </span>
            <span className="watchlist-price">
              <strong>
                <bdi> {price === undefined ? t('shared.noData') : formatter.format(price)}</bdi>
              </strong>
              {changePercent !== undefined && (
                <small className={changePercent >= 0 ? 'mover-positive' : 'mover-negative'}>
                  <bdi>{changePercent.toFixed(2)}%</bdi>
                </small>
              )}
            </span>
          </AppButton>
        ))}
      </div>
    </>
  )
}

export function StockSearch({
  initialSelection,
  selected,
  pending,
  error,
  onSelect,
  onClose,
}: {
  initialSelection?: WatchlistSelection
  selected: Set<string>
  pending: boolean
  error?: string
  onSelect: (selection: WatchlistSelection) => void
  onClose: () => void
}) {
  const { t } = useLanguage()
  const [market, setMarket] = useState<Market>(initialSelection?.market ?? Market.Saudi)
  const [query, setQuery] = useState(initialSelection?.symbol ?? '')
  const inputRef = useRef<HTMLInputElement>(null)
  return (
    <AppDialog title={t('watchlist.addStock')} onClose={onClose} initialFocusRef={inputRef}>
      <div className="stock-search">
        <label className="watchlist-search-label" htmlFor="watchlist-search">
          {t('watchlist.search')}
        </label>
        <input
          ref={inputRef}
          id="watchlist-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t('watchlist.searchPlaceholder')}
        />
        <div className="market-tabs" role="group" aria-label={t('watchlist.markets')}>
          {[Market.Saudi, Market.US].map((value) => (
            <AppButton
              type="button"
              key={value}
              aria-pressed={market === value}
              onClick={() => {
                setMarket(value)
                setQuery('')
              }}
            >
              {t(value === Market.Saudi ? 'stocks.saudiMarket' : 'stocks.internationalMarket')}
            </AppButton>
          ))}
        </div>
        {error && (
          <p className="watchlist-message watchlist-message--error" role="alert">
            {error}
          </p>
        )}
        <StockSearchResults
          key={market}
          market={market}
          query={query}
          selected={selected}
          pending={pending}
          onSelect={onSelect}
        />
      </div>
    </AppDialog>
  )
}
