import { useState } from 'react'
import { useIsMutating } from '@tanstack/react-query'
import { Link } from 'react-router'
import { AppButton } from '@/components/shared/AppButton'
import { AppIcon } from '@/components/shared/AppIcon'
import { EmptyState } from '@/components/shared/EmptyState'
import { ResourceState } from '@/components/shared/ResourceState'
import { useToast } from '@/components/shared/ToastContext'
import type { WatchlistRequest } from '@/components/layout/SideMenuContext'
import { routes } from '@/constants/routes'
import { watchlistQueryKeys } from '@/constants/queriesKeys'
import { useLanguage } from '@/locales/LanguageContext'
import { Market } from '@/features/market/types/market.types'
import { MAX_WATCHLIST_ITEMS, WATCHLIST_ERROR_KEYS } from '../constants/watchlist.constants'
import { useWatchlist, useWatchlistActions, useWatchlistQuotes } from '../hooks/useWatchlist'
import { useWatchlistOrder } from '../hooks/useWatchlistOrder'
import { WatchlistError } from '../services/watchlist.service'
import { WatchlistRow } from './WatchlistRow'
import { StockSearch } from './StockSearch'

export function Watchlist({
  request,
  onClose,
}: {
  request?: WatchlistRequest
  onClose?: () => void
}) {
  const { t } = useLanguage()
  const showToast = useToast()
  const { data, isPending, isError, refetch } = useWatchlist()
  const { add, remove, reorder } = useWatchlistActions()
  const busy = useIsMutating({ mutationKey: watchlistQueryKeys.all }) > 0
  const [searchOpen, setSearchOpen] = useState(false)
  const [dismissedRequest, setDismissedRequest] = useState<number>()
  const [notice, setNotice] = useState('')
  const items = data?.items ?? []
  const quotes = useWatchlistQuotes(items.some(({ market }) => market === Market.Saudi))
  const order = useWatchlistOrder(items)
  const selected = new Set(items.map(({ symbol }) => symbol))
  const requested = request && request.id !== dismissedRequest
  const requestedSearch = Boolean(
    requested && !isPending && !isError && !selected.has(request.symbol),
  )
  const duplicateRequest = Boolean(requested && selected.has(request.symbol))
  const mutationError = add.error ?? remove.error ?? reorder.error
  const errorMessage =
    mutationError instanceof WatchlistError
      ? t(WATCHLIST_ERROR_KEYS[mutationError.code])
      : mutationError
        ? t('watchlist.actionError')
        : undefined
  const Heading = onClose ? 'h2' : 'h1'
  const closeSearch = () => {
    setSearchOpen(false)
    setDismissedRequest(request?.id)
    add.reset()
  }
  const resetFeedback = () => {
    add.reset()
    remove.reset()
    reorder.reset()
    setNotice('')
  }
  const saveOrder = () => {
    const symbols = order.displayedItems.map(({ symbol }) => symbol)
    if (symbols.every((symbol, index) => items[index]?.symbol === symbol)) {
      order.cancel()
      return
    }
    resetFeedback()
    reorder.mutate(symbols, {
      onSuccess: () => {
        order.cancel()
        setNotice(t('watchlist.orderSaved'))
      },
    })
  }
  return (
    <section
      className={`watchlist${onClose ? ' watchlist--panel' : ''}`}
      id={onClose ? 'watchlist-panel-content' : undefined}
    >
      <header className="watchlist-header">
        <div>
          <Heading>
            <AppIcon name="star" />
            {t(order.draft ? 'watchlist.reorderTitle' : 'watchlist.title')}
          </Heading>
          <p>{t(order.draft ? 'watchlist.reorderHelp' : 'watchlist.description')}</p>
        </div>
        <div className="watchlist-header-actions">
          {onClose && (
            <>
              <Link
                className="icon-button"
                to={routes.watchlist}
                onClick={onClose}
                aria-label={t('watchlist.openPage')}
              >
                <AppIcon name="expand" size={17} />
              </Link>
              <AppButton
                type="button"
                className="icon-button"
                onClick={onClose}
                aria-label={t('shared.close')}
              >
                <AppIcon name="close" size={18} />
              </AppButton>
            </>
          )}
        </div>
      </header>
      <div className="watchlist-toolbar">
        <span>
          {items.length}/{MAX_WATCHLIST_ITEMS}
        </span>
        {order.draft ? (
          <div>
            <AppButton
              type="button"
              variant="outline"
              size="sm"
              disabled={busy}
              onClick={order.cancel}
            >
              {t('watchlist.cancel')}
            </AppButton>
            <AppButton
              type="button"
              variant="default"
              size="sm"
              disabled={busy}
              onClick={saveOrder}
            >
              {t(reorder.isPending ? 'watchlist.saving' : 'watchlist.done')}
            </AppButton>
          </div>
        ) : (
          <AppButton
            type="button"
            variant="default"
            size="sm"
            disabled={busy || isPending || isError || items.length >= MAX_WATCHLIST_ITEMS}
            onClick={() => {
              resetFeedback()
              setSearchOpen(true)
            }}
          >
            <AppIcon name="plus" size={16} />
            {t('watchlist.addStock')}
          </AppButton>
        )}
      </div>
      <div className="watchlist-body">
        <ResourceState
          loading={isPending}
          error={isError}
          hasData={data !== undefined}
          loadingMessage={t('watchlist.loading')}
          errorMessage={t('watchlist.loadError')}
          onRetry={() => void refetch()}
          className="watchlist-message"
        />
        {items.length > 0 && (
          <ResourceState
            loading={quotes.isPending && quotes.fetchStatus !== 'idle'}
            error={quotes.isError}
            hasData={quotes.data !== undefined}
            loadingMessage={t('watchlist.quotesLoading')}
            errorMessage={t('watchlist.quotesError')}
            onRetry={() => void quotes.refetch()}
            className="watchlist-message"
          />
        )}
        {notice && (
          <p className="watchlist-message watchlist-message--success" role="status">
            {notice}
          </p>
        )}
        {duplicateRequest && (
          <p className="watchlist-message" role="status">
            {t('watchlist.duplicate')}
          </p>
        )}
        {errorMessage && (
          <p className="watchlist-message watchlist-message--error" role="alert">
            {errorMessage}
          </p>
        )}
        {!isPending && !isError && !items.length && (
          <EmptyState
            className="watchlist-empty"
            title={t('watchlist.empty')}
            description={t('watchlist.emptyDescription')}
            icon={
              <span className="card-icon">
                <AppIcon name="star" />
              </span>
            }
          />
        )}
        <ul className="watchlist-rows">
          {order.displayedItems.map((item, index) => (
            <WatchlistRow
              key={item.symbol}
              item={item}
              quote={quotes.data?.find(({ symbol }) => symbol === item.symbol)}
              reordering={order.draft !== null}
              busy={busy}
              first={index === 0}
              last={index === order.displayedItems.length - 1}
              onReorder={() => {
                if (!order.draft) order.start()
              }}
              onMove={(direction) => order.move(item.symbol, index + direction)}
              onDragStart={(event) => {
                if (busy) {
                  event.preventDefault()
                  return
                }
                event.dataTransfer.effectAllowed = 'move'
                event.dataTransfer.setData('text/plain', item.symbol)
                order.dragStart(item.symbol)
              }}
              onDragEnter={() => {
                if (!busy) order.dragEnter(item.symbol)
              }}
              onDragEnd={order.dragEnd}
              onDrop={(event) => {
                event.preventDefault()
                order.drop()
              }}
              onRemove={() => {
                resetFeedback()
                remove.mutate(item.symbol, { onSuccess: () => showToast(t('watchlist.removed')) })
              }}
            />
          ))}
        </ul>
      </div>
      {(searchOpen || requestedSearch) && (
        <StockSearch
          key={request?.id ?? 'search'}
          initialSelection={requested ? request : undefined}
          selected={selected}
          pending={busy}
          error={errorMessage}
          onClose={closeSearch}
          onSelect={(selection) => {
            resetFeedback()
            add.mutate(selection, {
              onSuccess: () => {
                closeSearch()
                showToast(t('watchlist.added'))
              },
            })
          }}
        />
      )}
    </section>
  )
}
