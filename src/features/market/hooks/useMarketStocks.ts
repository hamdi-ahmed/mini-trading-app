import { useEffect, useState } from 'react'
import { useAuth } from '../../auth/AuthContext'
import { ApiError } from '../../../lib/api'
import { SNAPSHOT_INTERVAL_MS } from '../constants/market.constants'
import { startMarketStream } from '../services/market-stream'
import { loadInstruments, loadSaudiStocks, loadSnapshots } from '../services/market.service'
import type { FeedConnection, FeedMode, Instrument, LiveQuote, Market, SaudiStock } from '../types/market.types'
import { mergeLiveQuote } from '../utils/market.utils'

interface MarketState {
  loading: boolean
  error: 'unavailable' | 'entitlement' | null
  snapshotError: boolean
  saudiStocks: SaudiStock[]
  instruments: Instrument[]
  quotes: Record<string, LiveQuote>
  modes: Record<string, FeedMode>
  connection: FeedConnection
}

const initialState = (): MarketState => ({
  loading: true, error: null, snapshotError: false, saudiStocks: [], instruments: [], quotes: {}, modes: {}, connection: 'connecting',
})

export function useMarketStocks(market: Market, detailSymbol?: string) {
  const { authorizedRequest } = useAuth()
  const [state, setState] = useState(initialState)
  const [attempt, setAttempt] = useState(0)
  const [now, setNow] = useState(Date.now)

  useEffect(() => {
    const controller = new AbortController()
    let stopStream: (() => void) | undefined
    let pollTimer: ReturnType<typeof setInterval> | undefined
    let clockTimer: ReturnType<typeof setInterval> | undefined
    const { signal } = controller

    const applyQuote = (quote: LiveQuote) => {
      if (signal.aborted) return
      setState((current) => ({ ...current, quotes: { ...current.quotes,
        [quote.instrumentId]: mergeLiveQuote(current.quotes[quote.instrumentId], quote) } }))
    }

    const start = async () => {
      try {
        if (market === 'SA') {
          const saudiStocks = await loadSaudiStocks(authorizedRequest, signal)
          if (!signal.aborted) setState((current) => ({ ...current, loading: false, saudiStocks }))
          return
        }
        const instruments = await loadInstruments(authorizedRequest, signal, detailSymbol ? [detailSymbol] : undefined)
        if (signal.aborted) return
        setState((current) => ({ ...current, loading: false, instruments }))
        const refreshSnapshots = async () => {
          try {
            const quotes = await loadSnapshots(authorizedRequest, instruments, signal)
            if (signal.aborted) return
            for (const quote of quotes) applyQuote(quote)
            setState((current) => ({ ...current, snapshotError: false }))
          } catch {
            if (!signal.aborted) setState((current) => ({ ...current, snapshotError: true }))
          }
        }
        void refreshSnapshots()
        pollTimer = setInterval(() => { void refreshSnapshots() }, SNAPSHOT_INTERVAL_MS)
        clockTimer = setInterval(() => setNow(Date.now()), 1_000)
        stopStream = startMarketStream(authorizedRequest, instruments, {
          onConnection: (connection) => {
            if (!signal.aborted) setState((current) => ({
              ...current, connection,
              modes: connection === 'connected' ? current.modes : {},
              quotes: connection === 'connected' ? current.quotes : Object.fromEntries(
                Object.entries(current.quotes).map(([id, quote]) => [id, { ...quote, priceSource: 'snapshot' as const }]),
              ),
            }))
          },
          onMode: (id, mode) => {
            if (!signal.aborted) setState((current) => ({ ...current, modes: { ...current.modes, [id]: mode } }))
          },
          onQuote: applyQuote,
        }, detailSymbol ? 'detail' : 'list')
      } catch (error) {
        if (!signal.aborted) setState((current) => ({
          ...current, loading: false, error: error instanceof ApiError && error.status === 403 ? 'entitlement' : 'unavailable',
        }))
      }
    }
    void start()
    return () => {
      controller.abort()
      stopStream?.()
      clearInterval(pollTimer)
      clearInterval(clockTimer)
    }
  }, [market, authorizedRequest, attempt, detailSymbol])

  const retry = () => {
    setState(initialState())
    setAttempt((current) => current + 1)
  }
  return { ...state, now, retry }
}
