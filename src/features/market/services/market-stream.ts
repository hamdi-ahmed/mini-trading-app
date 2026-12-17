import { ApiError } from '../../../lib/api'
import type {
  AuthenticatedRequest,
  FeedConnection,
  FeedMode,
  Instrument,
  LiveQuote,
} from '../types/market.types'
import { parseLiveQuote } from '../utils/market.utils'
import { createStreamTicket, marketStreamUrl } from './market.service'

interface StreamCallbacks {
  onConnection: (connection: FeedConnection) => void
  onMode: (id: string, mode: FeedMode) => void
  onQuote: (quote: LiveQuote) => void
}

export function startMarketStream(
  request: AuthenticatedRequest,
  instruments: Instrument[],
  callbacks: StreamCallbacks,
  priority: 'list' | 'detail' = 'list',
) {
  const controller = new AbortController()
  const ids = new Set(instruments.map((item) => item.id))
  let socket: WebSocket | undefined
  let timer: ReturnType<typeof setTimeout> | undefined
  let timeout: ReturnType<typeof setTimeout> | undefined
  let attempts = 0
  let stopped = false

  const closeSocket = () => {
    clearTimeout(timeout)
    if (!socket) return
    socket.onopen = null
    socket.onmessage = null
    socket.onerror = null
    socket.onclose = null
    socket.close()
    socket = undefined
  }

  const fail = (retryable: boolean) => {
    if (stopped) return
    closeSocket()
    callbacks.onConnection(retryable ? 'reconnecting' : 'unavailable')
    if (retryable) {
      const delay = Math.min(1_000 * 2 ** attempts++, 30_000)
      timer = setTimeout(() => {
        void connect()
      }, delay)
    }
  }

  async function connect() {
    callbacks.onConnection(attempts ? 'reconnecting' : 'connecting')
    try {
      const ticket = await createStreamTicket(request, controller.signal)
      if (stopped) return
      socket = new WebSocket(marketStreamUrl())
      let authenticated = false
      const pending = new Set(ids)
      timeout = setTimeout(() => fail(true), 10_000)
      socket.onopen = () => socket?.send(JSON.stringify({ type: 'authenticate', ticket }))
      socket.onmessage = ({ data }: MessageEvent<unknown>) => {
        try {
          if (typeof data !== 'string') throw new Error('Invalid stream encoding')
          const event: unknown = JSON.parse(data)
          if (!event || typeof event !== 'object' || !('type' in event))
            throw new Error('Invalid stream event')
          if (event.type === 'authenticated') {
            if (authenticated) throw new Error('Duplicate authentication')
            authenticated = true
            clearTimeout(timeout)
            callbacks.onConnection('connected')
            socket?.send(
              JSON.stringify({
                type: 'subscriptions',
                subscriptions: instruments.map((item) => ({ instrumentId: item.id, priority })),
              }),
            )
            timeout = setTimeout(() => fail(true), 10_000)
            return
          }
          if (
            event.type === 'error' &&
            'retryable' in event &&
            typeof event.retryable === 'boolean'
          ) {
            fail(event.retryable)
            return
          }
          if (!authenticated) throw new Error('Stream is not authenticated')
          if (
            event.type === 'subscription' &&
            'instrumentId' in event &&
            typeof event.instrumentId === 'string' &&
            ids.has(event.instrumentId) &&
            'mode' in event &&
            (event.mode === 'streaming' ||
              event.mode === 'snapshot' ||
              event.mode === 'unsupported')
          ) {
            callbacks.onMode(event.instrumentId, event.mode)
            pending.delete(event.instrumentId)
            if (!pending.size) {
              clearTimeout(timeout)
              attempts = 0
            }
            return
          }
          if (event.type === 'quote' && 'quote' in event) {
            const quote = parseLiveQuote(event.quote, 'stream')
            if (!ids.has(quote.instrumentId)) throw new Error('Unknown stream instrument')
            callbacks.onQuote(quote)
            return
          }
          throw new Error('Invalid stream event')
        } catch {
          fail(false)
        }
      }
      socket.onerror = () => fail(true)
      socket.onclose = (event) => fail(![1008, 4403].includes(event.code))
    } catch (error) {
      if (!stopped)
        fail(
          error instanceof ApiError &&
            (error.status === undefined || error.status === 429 || error.status >= 500),
        )
    }
  }

  void connect()
  return () => {
    stopped = true
    controller.abort()
    clearTimeout(timer)
    closeSocket()
  }
}
