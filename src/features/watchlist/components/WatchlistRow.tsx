import { Link } from 'react-router'
import type { DragEventHandler, KeyboardEventHandler } from 'react'
import { AppButton } from '@/components/shared/AppButton'
import { AppIcon } from '@/components/shared/AppIcon'
import { StockAvatar } from '@/components/shared/StockAvatar'
import { routePaths } from '@/constants/routes'
import { useLanguage } from '@/locales/LanguageContext'
import { Market } from '@/features/market/types/market.types'
import { getLocale, marketCurrencyFormatter } from '@/features/market/utils/format.utils'
import type { WatchlistItem, WatchlistQuote } from '../types/watchlist.types'
import { WatchlistLivePrice } from './WatchlistLivePrice'

export function WatchlistRow({
  item,
  quote,
  reordering,
  busy,
  first,
  last,
  onRemove,
  onReorder,
  onMove,
  onDragStart,
  onDragEnter,
  onDragEnd,
  onDrop,
}: {
  item: WatchlistItem
  quote?: WatchlistQuote
  reordering: boolean
  busy: boolean
  first: boolean
  last: boolean
  onRemove: () => void
  onReorder: () => void
  onMove: (direction: -1 | 1) => void
  onDragStart: DragEventHandler<HTMLButtonElement>
  onDragEnter: DragEventHandler<HTMLLIElement>
  onDragEnd: DragEventHandler<HTMLButtonElement>
  onDrop: DragEventHandler<HTMLLIElement>
}) {
  const { t, language } = useLanguage()
  const { symbol, market, instrument, addedAt } = item
  const name =
    market === Market.US
      ? (instrument?.name ?? symbol)
      : language === 'ar'
        ? quote?.nameAr || quote?.name || symbol
        : quote?.name || symbol
  const identity = (
    <span className="watchlist-stock-name">
      <strong>
        <bdi>{symbol}</bdi>
      </strong>
      <span>{name}</span>
      <small>
        {t('watchlist.addedOn')}{' '}
        {new Intl.DateTimeFormat(getLocale(language), { dateStyle: 'short' }).format(
          new Date(addedAt),
        )}
      </small>
    </span>
  )
  const onKeyDown: KeyboardEventHandler<HTMLButtonElement> = (event) => {
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault()
      if (!busy) onMove(event.key === 'ArrowUp' ? -1 : 1)
    }
  }
  return (
    <li
      className="watchlist-row"
      onDragEnter={onDragEnter}
      onDragOver={(event) => event.preventDefault()}
      onDrop={onDrop}
    >
      <AppButton
        type="button"
        className="watchlist-drag"
        disabled={busy}
        draggable={!busy}
        aria-label={`${t('watchlist.reorder')}: ${symbol}`}
        title={t('watchlist.reorderHelp')}
        onClick={onReorder}
        onKeyDown={onKeyDown}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
      >
        <AppIcon name="grip" size={16} />
      </AppButton>
      <StockAvatar symbol={symbol} market={market} name={name} />
      {market && (market !== Market.US || instrument) ? (
        <Link className="watchlist-stock-link" to={routePaths.stockDetails(market, symbol)}>
          {identity}
        </Link>
      ) : (
        <span className="watchlist-stock-link">{identity}</span>
      )}
      {market === Market.US && instrument ? (
        <WatchlistLivePrice item={item} />
      ) : (
        <span className="watchlist-price">
          <strong>
            <bdi>
              {market === Market.Saudi && quote?.price !== undefined
                ? marketCurrencyFormatter(language, market).format(quote.price)
                : t('shared.noData')}
            </bdi>
          </strong>
          {market === Market.Saudi &&
            quote?.price !== undefined &&
            quote.changePercent !== undefined && (
              <small className={quote.changePercent >= 0 ? 'mover-positive' : 'mover-negative'}>
                <bdi>{quote.changePercent.toFixed(2)}%</bdi>
              </small>
            )}
          <small>
            {market !== Market.Saudi
              ? t('watchlist.identityUnavailable')
              : !quote?.price || quote.isMock === undefined
                ? t('shared.noData')
                : t(quote.isMock ? 'marketFeed.illustrative' : 'marketFeed.snapshot')}
          </small>
          {market === Market.Saudi && quote?.volume !== undefined && (
            <small>
              {t('watchlist.volume')}{' '}
              <bdi>
                {new Intl.NumberFormat(getLocale(language), { notation: 'compact' }).format(
                  quote.volume,
                )}
              </bdi>
            </small>
          )}
        </span>
      )}
      {reordering ? (
        <div className="watchlist-move-actions">
          <AppButton
            type="button"
            className="icon-button"
            disabled={busy || first}
            aria-label={`${t('watchlist.moveUp')}: ${symbol}`}
            onClick={() => onMove(-1)}
          >
            <AppIcon name="up" size={16} />
          </AppButton>
          <AppButton
            type="button"
            className="icon-button"
            disabled={busy || last}
            aria-label={`${t('watchlist.moveDown')}: ${symbol}`}
            onClick={() => onMove(1)}
          >
            <AppIcon name="down" size={16} />
          </AppButton>
        </div>
      ) : (
        <details
          className="watchlist-row-menu"
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false
          }}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              event.preventDefault()
              event.stopPropagation()
              event.currentTarget.open = false
              event.currentTarget.querySelector('summary')?.focus()
            }
          }}
        >
          <summary aria-label={`${t('watchlist.manage')}: ${symbol}`}>
            <AppIcon name="more" size={18} />
          </summary>
          <div>
            <AppButton type="button" disabled={busy} onClick={onRemove}>
              <AppIcon name="trash" size={16} />
              {t('watchlist.remove')}
            </AppButton>
          </div>
        </details>
      )}
    </li>
  )
}
