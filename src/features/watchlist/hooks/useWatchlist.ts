import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '@/features/auth/AuthContext'
import { watchlistQueryKeys } from '@/constants/queriesKeys'
import { Market } from '@/features/market/types/market.types'
import { MAX_WATCHLIST_ITEMS, WATCHLIST_STALE_MS } from '../constants/watchlist.constants'
import {
  addWatchlistItem,
  loadWatchlistIdentitySupport,
  loadWatchlist,
  loadWatchlistQuotes,
  removeWatchlistItem,
  reorderWatchlist,
  WatchlistError,
} from '../services/watchlist.service'
import type { Watchlist, WatchlistSelection } from '../types/watchlist.types'
import { normalizeWatchlistSymbol } from '../utils/watchlist.utils'

export function useWatchlist() {
  const { authorizedRequest } = useAuth()
  return useQuery({
    queryKey: watchlistQueryKeys.list(),
    queryFn: () => loadWatchlist(authorizedRequest),
    staleTime: WATCHLIST_STALE_MS,
  })
}

export function useWatchlistQuotes(enabled: boolean) {
  const { authorizedRequest } = useAuth()
  return useQuery({
    queryKey: watchlistQueryKeys.quotes(),
    queryFn: () => loadWatchlistQuotes(authorizedRequest),
    enabled,
    staleTime: WATCHLIST_STALE_MS,
    refetchInterval: WATCHLIST_STALE_MS,
  })
}

export function useWatchlistActions() {
  const { authorizedRequest } = useAuth()
  const client = useQueryClient()
  const common = {
    mutationKey: watchlistQueryKeys.all,
    scope: { id: 'watchlist' },
    onMutate: () => client.cancelQueries({ queryKey: watchlistQueryKeys.list() }),
    onSettled: () =>
      Promise.all([
        client.invalidateQueries({ queryKey: watchlistQueryKeys.list() }),
        client.invalidateQueries({ queryKey: watchlistQueryKeys.quotes() }),
      ]),
  }
  const add = useMutation({
    ...common,
    mutationFn: async (selection: WatchlistSelection) => {
      const symbol = normalizeWatchlistSymbol(selection.symbol)
      const current = await client.ensureQueryData({
        queryKey: watchlistQueryKeys.list(),
        queryFn: () => loadWatchlist(authorizedRequest),
        staleTime: WATCHLIST_STALE_MS,
      })
      if (current.items.some((item) => item.symbol === symbol))
        throw new WatchlistError('duplicate')
      if (current.items.length >= MAX_WATCHLIST_ITEMS) throw new WatchlistError('limit')
      if (selection.market === Market.US) {
        if (
          !selection.instrument ||
          selection.instrument.market !== Market.US ||
          selection.instrument.symbol !== symbol ||
          !selection.instrument.id
        )
          throw new WatchlistError('reselectStock')
        const supported = await client.fetchQuery({
          queryKey: watchlistQueryKeys.capabilities(),
          queryFn: () => loadWatchlistIdentitySupport(authorizedRequest),
          staleTime: WATCHLIST_STALE_MS,
        })
        if (!supported) throw new WatchlistError('identityUnavailable')
      }
      return addWatchlistItem(authorizedRequest, { ...selection, symbol })
    },
    onSuccess: (item) =>
      client.setQueryData<Watchlist>(watchlistQueryKeys.list(), (current) =>
        current
          ? {
              ...current,
              items: [...current.items.filter(({ symbol }) => symbol !== item.symbol), item],
            }
          : current,
      ),
  })
  const remove = useMutation({
    ...common,
    mutationFn: (symbol: string) => removeWatchlistItem(authorizedRequest, symbol),
    onSuccess: (symbol) =>
      client.setQueryData<Watchlist>(watchlistQueryKeys.list(), (current) =>
        current
          ? { ...current, items: current.items.filter((item) => item.symbol !== symbol) }
          : current,
      ),
  })
  const reorder = useMutation({
    ...common,
    mutationFn: (symbols: string[]) => {
      const current = client.getQueryData<Watchlist>(watchlistQueryKeys.list())
      if (
        !current ||
        new Set(symbols).size !== symbols.length ||
        current.items.length !== symbols.length ||
        current.items.some(({ symbol }) => !symbols.includes(symbol))
      ) {
        throw new WatchlistError('changed')
      }
      return reorderWatchlist(authorizedRequest, symbols)
    },
    onSuccess: (symbols) =>
      client.setQueryData<Watchlist>(watchlistQueryKeys.list(), (current) =>
        current
          ? {
              ...current,
              items: current.items
                .map((item) => ({ ...item, order: symbols.indexOf(item.symbol) }))
                .sort((a, b) => a.order - b.order),
            }
          : current,
      ),
  })
  return { add, remove, reorder }
}
