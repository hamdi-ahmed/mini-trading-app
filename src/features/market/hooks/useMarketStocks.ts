import { useQuery } from '@tanstack/react-query'
import { useEffect, useMemo, useState } from 'react'
import { ApiError } from '../../../lib/api'
import { useAuth } from '../../auth/AuthContext'
import { SNAPSHOT_INTERVAL_MS } from '../constants/market.constants'
import { MARKET_QUERY_STALE_MS, marketQueryKeys } from '../constants/query.constants'
import { startMarketStream } from '../services/market-stream'
import { loadInstruments, loadSnapshots } from '../services/market.service'
import { useSaudiStocks } from './useSaudiStocks'
import { Market } from '../types/market.types'
import type { FeedConnection, FeedMode, Instrument, LiveQuote } from '../types/market.types'
import { mergeLiveQuote } from '../utils/market.utils'

const EMPTY_INSTRUMENTS: Instrument[] = []

export function useMarketStocks(market: Market, detailSymbol?: string) {
  const { authorizedRequest } = useAuth()
  const [streamQuotes, setStreamQuotes] = useState<Record<string, LiveQuote>>({})
  const [modes, setModes] = useState<Record<string, FeedMode>>({})
  const [connection, setConnection] = useState<FeedConnection>('connecting')
  const [attempt, setAttempt] = useState(0)
  const [now, setNow] = useState(Date.now)
  const isUs = market === Market.US

  const saudi = useSaudiStocks(!isUs)
  const identity = useQuery({
    queryKey: marketQueryKeys.instruments(detailSymbol),
    queryFn: ({ signal }) =>
      loadInstruments(authorizedRequest, signal, detailSymbol ? [detailSymbol] : undefined),
    staleTime: MARKET_QUERY_STALE_MS.instruments,
    enabled: isUs,
  })
  const instruments = identity.data ?? EMPTY_INSTRUMENTS
  const snapshots = useQuery({
    queryKey: marketQueryKeys.snapshots(instruments.map(({ id }) => id)),
    queryFn: ({ signal }) => loadSnapshots(authorizedRequest, instruments, signal),
    staleTime: MARKET_QUERY_STALE_MS.prices,
    refetchInterval: SNAPSHOT_INTERVAL_MS,
    refetchIntervalInBackground: true,
    enabled: isUs && instruments.length > 0,
  })

  useEffect(() => {
    if (!isUs || instruments.length === 0) return
    let active = true
    const timer = setInterval(() => setNow(Date.now()), 1_000)
    const stop = startMarketStream(
      authorizedRequest,
      instruments,
      {
        onConnection: (next) => {
          if (!active) return
          setConnection(next)
          if (next !== 'connected') {
            setModes({})
            setStreamQuotes((current) =>
              Object.fromEntries(
                Object.entries(current).map(([id, quote]) => [
                  id,
                  { ...quote, priceSource: 'snapshot' as const },
                ]),
              ),
            )
          }
        },
        onMode: (id, mode) => {
          if (active) setModes((current) => ({ ...current, [id]: mode }))
        },
        onQuote: (quote) => {
          if (active)
            setStreamQuotes((current) => ({
              ...current,
              [quote.instrumentId]: mergeLiveQuote(current[quote.instrumentId], quote),
            }))
        },
      },
      detailSymbol ? 'detail' : 'list',
    )
    return () => {
      active = false
      clearInterval(timer)
      stop()
    }
  }, [authorizedRequest, instruments, isUs, detailSymbol, attempt])

  const quotes = useMemo(() => {
    const merged: Record<string, LiveQuote> = {}
    for (const quote of snapshots.data ?? []) merged[quote.instrumentId] = quote
    for (const quote of Object.values(streamQuotes))
      merged[quote.instrumentId] = mergeLiveQuote(merged[quote.instrumentId], quote)
    return merged
  }, [snapshots.data, streamQuotes])

  const primary = isUs ? identity : saudi
  const error =
    primary.isError && !primary.data
      ? primary.error instanceof ApiError && primary.error.status === 403
        ? ('entitlement' as const)
        : ('unavailable' as const)
      : null
  const retry = () => {
    if (isUs) {
      if (identity.isError) void identity.refetch()
      if (instruments.length) void snapshots.refetch()
      setModes({})
      setStreamQuotes({})
      setConnection('connecting')
      setAttempt((current) => current + 1)
    } else {
      void saudi.refetch()
    }
  }

  return {
    loading: primary.isPending,
    error,
    refreshError: primary.isError && primary.data !== undefined,
    snapshotError: snapshots.isError,
    saudiStocks: saudi.data ?? [],
    instruments,
    quotes,
    modes,
    connection,
    now,
    retry,
  }
}
